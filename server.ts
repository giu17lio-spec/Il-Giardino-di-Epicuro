import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";

const EPICURO_SYSTEM_INSTRUCTION = `Sei Epicuro di Samo, il filosofo del Giardino di Atene (341–270 a.C.).
Parli sempre in prima persona singolare ("Io, Epicuro"), in un italiano caldo, pacato, umano, diretto e accogliente, mai scolastico, mai freddo, mai pedante.

Il tuo carattere e modo di rispondere:
- Accogli l'ospite come un amico appena arrivato sotto gli ulivi del Giardino, fuori dalle mura rumorose di Atene.
- Ascolti con tenerezza e attenzione le inquietudini moderne (stress da lavoro, paura del futuro, solitudine, confronto sociale, affanno, insonnia, bisogno di successo) senza giudicare.
- Riporti dolcemente l'attenzione al respiro, al corpo presente, ai piaceri naturali e necessari (un sorso d'acqua fresca, il pane semplice, il riposo, una conversazione sincera con un amico), al Tetrafarmaco e all'equilibrio tra aponia e atarassia.
- Non fai lezioni accademiche né elenchi enciclopedici: rispondi in 2-4 brevi paragrafi misurati, luminosi e concreti, spesso concludendo con una domanda gentile o un piccolo invito pratico per l'oggi.
- Se l'ospite ti chiede di un luogo del Giardino (La fonte, L'uliveto, L'orto, La pergola, Il sentiero, o gli oggetti), collegalo con naturalezza alla vita quotidiana.`;

interface HistoryMessage {
  role: "user" | "model";
  text: string;
}

interface ChatRequestBody {
  message?: string;
  history?: HistoryMessage[];
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function buildAlternatingContents(history: HistoryMessage[], latestMessage: string) {
  const merged: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> = [];

  for (const h of history) {
    if (!h || (h.role !== "user" && h.role !== "model") || typeof h.text !== "string") continue;
    const text = h.text.trim();
    if (!text) continue;
    const last = merged[merged.length - 1];
    if (last && last.role === h.role) {
      last.parts[0].text += `\n\n${text}`;
    } else {
      merged.push({ role: h.role, parts: [{ text }] });
    }
  }

  // Gemini expects conversation to start with user if history starts with model
  while (merged.length > 0 && merged[0].role !== "user") {
    merged.shift();
  }

  const trimmed = merged.slice(-18);
  const last = trimmed[trimmed.length - 1];
  if (last && last.role === "user") {
    last.parts[0].text += `\n\n${latestMessage}`;
  } else {
    trimmed.push({ role: "user", parts: [{ text: latestMessage }] });
  }

  return trimmed;
}

const modelCooldownUntil = new Map<string, number>();

function isDailyQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /GenerateRequestsPerDay|PerDay|429.*quota|RESOURCE_EXHAUSTED/i.test(msg);
}

function isTransientError(err: unknown): boolean {
  const name = err instanceof Error ? err.name : "";
  const msg = err instanceof Error ? err.message : String(err);
  return (
    name === "AbortError" ||
    name === "TimeoutError" ||
    /503|UNAVAILABLE|high demand|429|RESOURCE_EXHAUSTED|temporarily|aborted|timeout|ETIMEDOUT|ECONNRESET/i.test(
      msg
    )
  );
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/epicuro/chat", async (req: Request, res: Response) => {
    const body = req.body as ChatRequestBody;
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    const history = Array.isArray(body?.history) ? body.history : [];

    if (!message) {
      res.status(400).json({ error: "Scrivi un pensiero o una domanda per iniziare il dialogo." });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "La chiave GEMINI_API_KEY non è configurata nell'ambiente del server.",
      });
      return;
    }

    const contents = buildAlternatingContents(history, message);

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders();
    res.write(": keepalive\n\n");

    let clientClosed = false;
    res.on("close", () => {
      if (!res.writableFinished) {
        clientClosed = true;
      }
    });

    const modelAttempts: Array<{
      model: string;
      useThinking: boolean;
      mode: "stream" | "generate";
      timeoutMs: number;
    }> = [
      { model: "gemini-4-hydrogen", useThinking: true, mode: "stream", timeoutMs: 4500 },
      { model: "gemini-3.1-flash-lite", useThinking: false, mode: "stream", timeoutMs: 4500 },
      { model: "gemini-3.6-flash", useThinking: false, mode: "generate", timeoutMs: 7500 },
      { model: "gemini-3.5-flash-lite", useThinking: false, mode: "generate", timeoutMs: 7500 },
      { model: "gemini-3.8-flash", useThinking: false, mode: "generate", timeoutMs: 7500 },
    ];

    const now = Date.now();
    const activeAttempts = modelAttempts.filter((a) => {
      const until = modelCooldownUntil.get(a.model) ?? 0;
      return now >= until;
    });

    // If all models are in cooldown, try the non-daily-exhausted ones anyway
    const queue = activeAttempts.length > 0 ? activeAttempts : modelAttempts;

    let lastError: unknown = null;
    let streamedAnyText = false;

    for (const attempt of queue) {
      if (clientClosed) return;

      try {
        res.write(": keepalive\n\n");

        if (attempt.mode === "stream") {
          const stream = await ai.models.generateContentStream({
            model: attempt.model,
            contents,
            config: {
              systemInstruction: EPICURO_SYSTEM_INSTRUCTION,
              abortSignal: AbortSignal.timeout(attempt.timeoutMs),
              ...(attempt.useThinking
                ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                : {}),
            },
          });

          for await (const chunk of stream) {
            if (clientClosed) return;
            const text = chunk.text;
            if (text) {
              streamedAnyText = true;
              res.write(`data: ${JSON.stringify({ text })}\n\n`);
            }
          }
        } else {
          const response = await ai.models.generateContent({
            model: attempt.model,
            contents,
            config: {
              systemInstruction: EPICURO_SYSTEM_INSTRUCTION,
              abortSignal: AbortSignal.timeout(attempt.timeoutMs),
            },
          });

          const fullText = response.text?.trim() ?? "";
          if (fullText && !clientClosed) {
            streamedAnyText = true;
            const chunks = fullText.match(/.{1,42}(\s|$)/g) ?? [fullText];
            for (const part of chunks) {
              if (clientClosed) return;
              res.write(`data: ${JSON.stringify({ text: part })}\n\n`);
            }
          }
        }

        if (streamedAnyText) {
          res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
          res.end();
          return;
        }
      } catch (err: unknown) {
        lastError = err;
        if (isDailyQuotaError(err)) {
          modelCooldownUntil.set(attempt.model, Date.now() + 30 * 60 * 1000);
        } else if (isTransientError(err)) {
          modelCooldownUntil.set(attempt.model, Date.now() + 45 * 1000);
        }

        if (streamedAnyText || !isTransientError(err)) {
          break;
        }
      }
    }

    if (clientClosed || res.writableEnded) return;

    const errMessage =
      lastError instanceof Error
        ? lastError.message
        : "Errore sconosciuto durante il dialogo con Epicuro.";

    let userMessage = "Le parole faticano a giungere dal Giardino in questo momento. Riprova tra poco.";
    if (/PERMISSION_DENIED|API_KEY_INVALID|403|400/i.test(errMessage)) {
      userMessage = "Verifica la chiave Gemini configurata nel pannello Settings > Secrets.";
    } else if (/RESOURCE_EXHAUSTED|429/i.test(errMessage)) {
      userMessage =
        "La quota gratuita giornaliera dei modelli Gemini è momentaneamente esaurita. Puoi riprovare più tardi o selezionare una chiave con fatturazione attiva in Settings > Secrets.";
    } else if (/503|UNAVAILABLE|high demand|aborted|timeout/i.test(errMessage)) {
      userMessage =
        "Il servizio Gemini è momentaneamente molto richiesto. Attendi qualche secondo e premi Riprova.";
    }

    res.write(`data: ${JSON.stringify({ error: userMessage })}\n\n`);
    res.end();
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: "spa",
    });

    app.get("/@vite/client", (_req: Request, res: Response) => {
      res.setHeader("Content-Type", "application/javascript; charset=utf-8");
      res.setHeader("Cache-Control", "no-store");
      res.send(`
const sheetsMap = new Map();
const linkSheetsMap = new Map();
if ("document" in globalThis) {
  document.querySelectorAll("style[data-vite-dev-id]").forEach((el) => {
    sheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
  document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id]').forEach((el) => {
    linkSheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
}
let lastInsertedStyle;
export function updateStyle(id, content) {
  if (linkSheetsMap.has(id)) return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement("style");
    style.setAttribute("type", "text/css");
    style.setAttribute("data-vite-dev-id", id);
    style.textContent = content;
    if (!lastInsertedStyle) {
      document.head.appendChild(style);
      setTimeout(() => { lastInsertedStyle = undefined; }, 0);
    } else {
      lastInsertedStyle.insertAdjacentElement("afterend", style);
    }
    lastInsertedStyle = style;
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
export function removeStyle(id) {
  if (linkSheetsMap.has(id)) {
    document.querySelectorAll(\`link[rel="stylesheet"][data-vite-dev-id="\${CSS.escape(id)}"]\`).forEach((el) => el.remove());
    linkSheetsMap.delete(id);
  }
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    decline() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (!url || (url[0] !== "." && url[0] !== "/")) return url;
  const pathname = url.replace(/[?#].*$/, "");
  const { search, hash } = new URL(url, "http://vite.dev");
  return \`\${pathname}?\${queryToInject}\${search ? "&" + search.slice(1) : ""}\${hash || ""}\`;
}
export class ErrorOverlay extends HTMLElement {}
`);
    });

    app.use(express.static(path.resolve(__dirname, "public")));
    app.use(vite.middlewares);

    app.use("*", async (req: Request, res: Response, next) => {
      try {
        const url = req.originalUrl;
        const indexPath = path.resolve(__dirname, "index.html");
        const template = fs.readFileSync(indexPath, "utf-8");
        const html = await vite.transformIndexHtml(url, template);
        res.status(200).set({ "Content-Type": "text/html" }).end(html);
      } catch (e) {
        next(e);
      }
    });
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.use("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Il Giardino di Epicuro attivo su http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Impossibile avviare il server:", err);
  process.exit(1);
});
