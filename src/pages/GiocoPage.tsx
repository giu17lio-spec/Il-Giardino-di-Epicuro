import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { getPlaceByRoute } from "../data/gardenPlaces";
import { useGarden } from "../context/GardenContext";
import { PlaceThreshold } from "../components/PlaceThreshold";
import { PlaceFooterNav, PlaceHeader } from "../components/PlaceNavigation";

type GamePhase = "TITLE_MENU" | "PLAYING" | "FINISHED";

interface FallingToken {
  id: number;
  kind: "good" | "vain";
  subtype: "pane" | "acqua" | "fico" | "parola" | "moneta" | "corona" | "tromba";
  label: string;
  x: number;
  y: number;
  vy: number;
  radius: number;
  points: number;
  atarassiaDelta: number;
}

interface FloatingFeedback {
  id: number;
  x: number;
  y: number;
  text: string;
  positive: boolean;
  life: number;
}

const GAME_DURATION = 72; // seconds
const BEST_SCORE_KEY = "giardino_epicuro_sentiero_record_v1";

const GOOD_TOKENS: Array<{
  subtype: FallingToken["subtype"];
  label: string;
  points: number;
  atarassiaDelta: number;
}> = [
  { subtype: "pane", label: "Pane", points: 12, atarassiaDelta: 8 },
  { subtype: "acqua", label: "Acqua", points: 10, atarassiaDelta: 9 },
  { subtype: "fico", label: "Fico", points: 14, atarassiaDelta: 7 },
  { subtype: "parola", label: "Parola amica", points: 18, atarassiaDelta: 12 },
];

const VAIN_TOKENS: Array<{
  subtype: FallingToken["subtype"];
  label: string;
  points: number;
  atarassiaDelta: number;
}> = [
  { subtype: "moneta", label: "Monete d'oro", points: -8, atarassiaDelta: -15 },
  { subtype: "corona", label: "Corona d'alloro", points: -10, atarassiaDelta: -18 },
  { subtype: "tromba", label: "Tromba della fama", points: -12, atarassiaDelta: -20 },
];

export const GiocoPage: React.FC = () => {
  const place = getPlaceByRoute("/gioco")!;
  const {
    markVisited,
    hasSeenThreshold,
    markThresholdSeen,
    resetThresholdForReplay,
    thresholdReplayCounter,
  } = useGarden();

  const [showThreshold, setShowThreshold] = useState(() => !hasSeenThreshold(place.id));
  const [phase, setPhase] = useState<GamePhase>("TITLE_MENU");
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [atarassia, setAtarassia] = useState(80);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(BEST_SCORE_KEY) || 0);
    } catch {
      return 0;
    }
  });
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [endReason, setEndReason] = useState<"time" | "turmoil">("time");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const keysRef = useRef<{ left: boolean; right: boolean }>({ left: false, right: false });
  const playerXRef = useRef(0.5); // normalized 0..1
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  useEffect(() => {
    markVisited(place.route);
  }, [markVisited, place.route]);

  useEffect(() => {
    if (thresholdReplayCounter[place.id]) {
      setShowThreshold(true);
    }
  }, [thresholdReplayCounter, place.id]);

  const playTone = useCallback((positive: boolean) => {
    if (!soundRef.current) return;
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current && Ctx) {
        audioCtxRef.current = new Ctx();
      }
      const ctx = audioCtxRef.current;
      if (!ctx) return;
      if (ctx.state === "suspended") {
        void ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = positive ? "sine" : "triangle";
      const now = ctx.currentTime;
      osc.frequency.setValueAtTime(positive ? 523.25 : 196, now);
      osc.frequency.exponentialRampToValueAtTime(positive ? 659.25 : 146.83, now + 0.14);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    } catch {
      // ignore Web Audio restrictions
    }
  }, []);

  // Keyboard listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keysRef.current.left = true;
      }
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keysRef.current.right = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keysRef.current.left = false;
      }
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keysRef.current.right = false;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  const startGame = () => {
    playerXRef.current = 0.5;
    setTimeLeft(GAME_DURATION);
    setAtarassia(80);
    setScore(0);
    setEndReason("time");
    setPhase("PLAYING");
  };

  // Main 2D Canvas Game Loop
  useEffect(() => {
    if (phase !== "PLAYING") return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let elapsedTotal = 0;
    let spawnAccumulator = 0;
    let nextId = 1;

    let liveScore = 0;
    let liveAtarassia = 80;
    let tokens: FallingToken[] = [];
    let feedbacks: FloatingFeedback[] = [];
    let shakeFrames = 0;

    const finishGame = (finalScore: number, reason: "time" | "turmoil") => {
      setScore(finalScore);
      setEndReason(reason);
      setPhase("FINISHED");
      setBestScore((prev) => {
        const next = Math.max(prev, finalScore);
        try {
          localStorage.setItem(BEST_SCORE_KEY, String(next));
        } catch {
          // ignore
        }
        return next;
      });
    };

    const drawTokenGraphic = (t: FallingToken) => {
      ctx.save();
      ctx.translate(t.x, t.y);

      if (t.kind === "good") {
        // Soft sunlit aura
        ctx.fillStyle = "rgba(85, 107, 47, 0.14)";
        ctx.beginPath();
        ctx.arc(0, 0, t.radius + 5, 0, Math.PI * 2);
        ctx.fill();

        if (t.subtype === "pane") {
          ctx.fillStyle = "#D49B54";
          ctx.strokeStyle = "#6E4B30";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(0, 2, 16, 10, 0, Math.PI, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-6, -2);
          ctx.lineTo(-2, -6);
          ctx.moveTo(2, -2);
          ctx.lineTo(6, -6);
          ctx.stroke();
        } else if (t.subtype === "acqua") {
          ctx.fillStyle = "#4B89AC";
          ctx.strokeStyle = "#FFFDF8";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, -14);
          ctx.quadraticCurveTo(12, 0, 10, 8);
          ctx.arc(0, 6, 10, 0, Math.PI, false);
          ctx.quadraticCurveTo(-12, 0, 0, -14);
          ctx.fill();
          ctx.stroke();
        } else if (t.subtype === "fico") {
          ctx.fillStyle = "#7D4E6D";
          ctx.strokeStyle = "#4A2E41";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, -13);
          ctx.bezierCurveTo(11, -6, 12, 11, 0, 12);
          ctx.bezierCurveTo(-12, 11, -11, -6, 0, -13);
          ctx.fill();
          ctx.stroke();
        } else {
          // parola amica (heart/olive leaf speech emblem)
          ctx.fillStyle = "#556B2F";
          ctx.strokeStyle = "#FFFDF8";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#FFFDF8";
          ctx.font = "italic 600 12px Cormorant Garamond, serif";
          ctx.textAlign = "center";
          ctx.fillText("φιλία", 0, 4);
        }
      } else {
        // Vain desires (warning terracotta/gold halo)
        ctx.fillStyle = "rgba(198, 107, 73, 0.16)";
        ctx.beginPath();
        ctx.arc(0, 0, t.radius + 5, 0, Math.PI * 2);
        ctx.fill();

        if (t.subtype === "moneta") {
          ctx.fillStyle = "#E6B83A";
          ctx.strokeStyle = "#8C6A22";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(0, 0, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#8C6A22";
          ctx.font = "700 11px Cinzel, serif";
          ctx.textAlign = "center";
          ctx.fillText("Ω", 0, 4);
        } else if (t.subtype === "corona") {
          ctx.strokeStyle = "#C59B42";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, 11, 0.4, Math.PI * 2 - 0.4);
          ctx.stroke();
          ctx.fillStyle = "#C66B49";
          ctx.beginPath();
          ctx.arc(-8, -7, 3, 0, Math.PI * 2);
          ctx.arc(8, -7, 3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // tromba della fama
          ctx.fillStyle = "#C66B49";
          ctx.strokeStyle = "#6E331E";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(-12, 3);
          ctx.lineTo(10, -9);
          ctx.lineTo(10, 9);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }

      // Label under token
      ctx.fillStyle = "#2C261F";
      ctx.font = "500 11px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(t.label, 0, t.radius + 14);
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsedTotal += dt;

      const remaining = Math.max(0, Math.ceil(GAME_DURATION - elapsedTotal));
      setTimeLeft(remaining);

      if (elapsedTotal >= GAME_DURATION) {
        finishGame(liveScore, "time");
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(320, rect.width);
      const h = Math.max(380, rect.height);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      // Move walker
      const moveSpeed = 0.72; // normalized width per second
      if (keysRef.current.left) playerXRef.current -= moveSpeed * dt;
      if (keysRef.current.right) playerXRef.current += moveSpeed * dt;
      playerXRef.current = Math.max(0.07, Math.min(0.93, playerXRef.current));

      const px = playerXRef.current * w;
      const py = h - 48;

      // Spawn tokens
      const spawnInterval = Math.max(0.45, 0.92 - (elapsedTotal / GAME_DURATION) * 0.35);
      spawnAccumulator += dt;
      if (spawnAccumulator >= spawnInterval) {
        spawnAccumulator = 0;
        const isGood = Math.random() < 0.62;
        const spec = isGood
          ? GOOD_TOKENS[Math.floor(Math.random() * GOOD_TOKENS.length)]
          : VAIN_TOKENS[Math.floor(Math.random() * VAIN_TOKENS.length)];
        tokens.push({
          id: nextId++,
          kind: isGood ? "good" : "vain",
          subtype: spec.subtype,
          label: spec.label,
          x: 34 + Math.random() * (w - 68),
          y: -24,
          vy: 135 + Math.random() * 75 + (elapsedTotal / GAME_DURATION) * 55,
          radius: 17,
          points: spec.points,
          atarassiaDelta: spec.atarassiaDelta,
        });
      }

      // Render backdrop (sunlit Attic path)
      ctx.save();
      ctx.scale(dpr, dpr);

      if (shakeFrames > 0) {
        ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 4);
        shakeFrames -= 1;
      }

      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, "#FAF5EB");
      skyGrad.addColorStop(0.7, "#F2E7D1");
      skyGrad.addColorStop(1, "#E4D3B2");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Perspective golden stone trail in center
      ctx.fillStyle = "rgba(225, 206, 173, 0.55)";
      ctx.beginPath();
      ctx.moveTo(w * 0.38, 0);
      ctx.lineTo(w * 0.62, 0);
      ctx.lineTo(w * 0.88, h);
      ctx.lineTo(w * 0.12, h);
      ctx.closePath();
      ctx.fill();

      // Update & check collisions
      const remainingTokens: FallingToken[] = [];
      for (const t of tokens) {
        t.y += t.vy * dt;

        const dx = t.x - px;
        const dy = t.y - py;
        const dist = Math.hypot(dx, dy);

        if (dist < t.radius + 24) {
          const isPositive = t.kind === "good";
          liveScore = Math.max(0, liveScore + t.points);
          liveAtarassia = Math.max(0, Math.min(100, liveAtarassia + t.atarassiaDelta));
          setScore(liveScore);
          setAtarassia(liveAtarassia);
          playTone(isPositive);

          if (!isPositive) {
            shakeFrames = 8;
          }

          feedbacks.push({
            id: nextId++,
            x: px,
            y: py - 32,
            text: isPositive ? `+${t.points} ${t.label}` : `Turbamento!`,
            positive: isPositive,
            life: 40,
          });

          if (liveAtarassia <= 0) {
            ctx.restore();
            finishGame(liveScore, "turmoil");
            return;
          }
          continue;
        }

        if (t.y < h + 30) {
          remainingTokens.push(t);
          drawTokenGraphic(t);
        }
      }
      tokens = remainingTokens;

      // Draw Walker (Camminatore del Giardino)
      ctx.save();
      ctx.translate(px, py);
      // Soft ground shadow
      ctx.fillStyle = "rgba(44, 38, 31, 0.16)";
      ctx.beginPath();
      ctx.ellipse(0, 22, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tunic / basket silhouette
      ctx.fillStyle = "#556B2F";
      ctx.beginPath();
      ctx.arc(0, 4, 18, Math.PI, 0, false);
      ctx.lineTo(20, 18);
      ctx.lineTo(-20, 18);
      ctx.closePath();
      ctx.fill();

      // Head
      ctx.fillStyle = "#EFE6D5";
      ctx.strokeStyle = "#2C261F";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, -14, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Woven basket held out
      ctx.fillStyle = "#C59B42";
      ctx.strokeStyle = "#6E4B30";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-16, 4, 32, 12, 5);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Draw floating feedback labels
      feedbacks = feedbacks.filter((fb) => fb.life > 0);
      for (const fb of feedbacks) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, fb.life / 24);
        ctx.fillStyle = fb.positive ? "#556B2F" : "#C66B49";
        ctx.font = "600 13px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(fb.text, fb.x, fb.y);
        fb.y -= 0.7;
        fb.life -= 1;
        ctx.restore();
      }

      ctx.restore();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [phase, playTone]);

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== "PLAYING" || e.buttons === 0 && e.pointerType === "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const norm = (e.clientX - rect.left) / rect.width;
    playerXRef.current = Math.max(0.07, Math.min(0.93, norm));
  };

  const endReflection =
    endReason === "turmoil"
      ? "I desideri vani hanno scosso il passo prima della fine del sentiero. Rallenta: la gioia non chiede corse né trofei."
      : score >= 140
      ? "Hai camminato con sguardo limpido: pane, acqua e amicizia hanno colmato il tuo cesto senza lasciare posto all'ansia."
      : score >= 70
      ? "Un buon equilibrio lungo il sentiero. Anche qualche bagliore superfluo ci distrae, ma basta tornare alle cose semplici."
      : "Un cammino raccolto e cauto: prova a farti guidare dai piaceri essenziali lasciando sfilare ciò che luccica.";

  return (
    <div className="min-h-screen bg-[#FAF5EB]">
      {showThreshold && (
        <PlaceThreshold
          place={place}
          onEnter={() => {
            markThresholdSeen(place.id);
            setShowThreshold(false);
          }}
        />
      )}

      <PlaceHeader
        place={place}
        onReplayThreshold={() => {
          resetThresholdForReplay(place.id);
          setShowThreshold(true);
        }}
      />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 pb-20">
        {/* HUD Bar */}
        <div className="bg-[#FFFDF8] border border-[#D8CBB4] rounded-2xl p-4 sm:p-5 mb-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div className="flex flex-wrap items-center gap-6">
            <div>
              <span className="block text-[11px] font-epigrafe uppercase tracking-wider text-[#6B5F4F]">
                Tempo
              </span>
              <span className="text-xl sm:text-2xl font-semibold text-[#2C261F] tabular-nums">
                {timeLeft}s
              </span>
            </div>

            <div className="min-w-[140px]">
              <div className="flex justify-between text-[11px] font-epigrafe uppercase tracking-wider text-[#6B5F4F] mb-1">
                <span>Atarassia</span>
                <span className="tabular-nums text-[#2C261F]">{atarassia}%</span>
              </div>
              <div className="h-2.5 w-36 sm:w-44 bg-[#EFE6D5] rounded-full overflow-hidden border border-[#DDD0B8]">
                <div
                  className="h-full transition-all duration-150 rounded-full"
                  style={{
                    width: `${atarassia}%`,
                    backgroundColor:
                      atarassia >= 60 ? "#556B2F" : atarassia >= 30 ? "#C59B42" : "#C66B49",
                  }}
                />
              </div>
            </div>

            <div>
              <span className="block text-[11px] font-epigrafe uppercase tracking-wider text-[#6B5F4F]">
                Punteggio
              </span>
              <span className="text-xl sm:text-2xl font-semibold text-[#556B2F] tabular-nums">
                {score}
              </span>
            </div>

            <div>
              <span className="block text-[11px] font-epigrafe uppercase tracking-wider text-[#6B5F4F]">
                Record
              </span>
              <span className="text-xl sm:text-2xl font-semibold text-[#8C6D3F] tabular-nums">
                {bestScore}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            aria-label={soundEnabled ? "Disattiva suoni" : "Attiva suoni"}
            className="p-2.5 rounded-lg bg-[#FAF5EB] hover:bg-[#EFE6D5] border border-[#DDD0B8] text-[#2C261F] transition-colors cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
        </div>

        {/* Game Canvas Stage */}
        <div className="relative rounded-2xl overflow-hidden border border-[#D8CBB4] bg-[#FFFDF8] shadow-[0_10px_34px_rgba(44,38,31,0.08)]">
          <canvas
            ref={canvasRef}
            onPointerDown={handleCanvasPointerMove}
            onPointerMove={handleCanvasPointerMove}
            className="w-full h-[400px] sm:h-[440px] block touch-none"
          />

          {/* TITLE MENU OVERLAY */}
          {phase === "TITLE_MENU" && (
            <div className="absolute inset-0 bg-[#FAF5EB]/94 flex flex-col items-center justify-center p-6 text-center">
              <p className="font-epigrafe text-xs tracking-[0.22em] uppercase text-[#556B2F] mb-2">
                Cammino di 72 secondi
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[#2C261F] mb-3">
                La misura lungo il sentiero
              </h2>
              <p className="text-sm sm:text-base text-[#5A5043] max-w-lg leading-relaxed mb-6">
                Raccogli i piaceri naturali e necessari (pane, acqua, fichi, parola amica) ed evita ciò che genera turbamento (monete d&apos;oro, corone d&apos;alloro, trombe della fama).
              </p>
              <p className="text-xs text-[#6B5F4F] mb-6">
                Muoviti con i tasti Freccia / A-D, trascinando sul sentiero o con i pulsanti sotto lo schermo.
              </p>
              <button
                type="button"
                onClick={startGame}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#556B2F] hover:bg-[#445724] text-[#FFFDF8] font-medium text-base shadow-md transition-colors cursor-pointer min-h-[48px]"
              >
                <Play className="w-4 h-4" />
                <span>Inizia il cammino</span>
              </button>
            </div>
          )}

          {/* FINISHED OVERLAY */}
          {phase === "FINISHED" && (
            <div className="absolute inset-0 bg-[#FAF5EB]/95 flex flex-col items-center justify-center p-6 text-center">
              <p className="font-epigrafe text-xs tracking-[0.22em] uppercase text-[#8C6D3F] mb-2">
                {endReason === "turmoil" ? "Sosta forzata" : "Arrivo al tramonto"}
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[#2C261F] mb-2">
                Punteggio finale: <span className="tabular-nums text-[#556B2F]">{score}</span>
              </h2>
              <p className="text-xs text-[#6B5F4F] tabular-nums mb-5">
                Atarassia residua: {atarassia}% · Record personale: {bestScore}
              </p>
              <p className="font-prosa italic text-xl text-[#2C261F] max-w-lg leading-relaxed mb-7">
                «{endReflection}»
              </p>
              <button
                type="button"
                onClick={startGame}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#556B2F] hover:bg-[#445724] text-[#FFFDF8] font-medium text-base shadow-md transition-colors cursor-pointer min-h-[48px]"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Cammina ancora</span>
              </button>
            </div>
          )}
        </div>

        {/* Dedicated On-Screen Touch Controls for Smartphone/Tablet */}
        <div className="mt-5 flex items-center justify-center gap-6 select-none">
          <button
            type="button"
            aria-label="Sposta a sinistra"
            onPointerDown={() => {
              keysRef.current.left = true;
            }}
            onPointerUp={() => {
              keysRef.current.left = false;
            }}
            onPointerLeave={() => {
              keysRef.current.left = false;
            }}
            onPointerCancel={() => {
              keysRef.current.left = false;
            }}
            className="flex-1 max-w-[180px] h-14 rounded-xl bg-[#FFFDF8] active:bg-[#EFE6D5] border border-[#D8CBB4] flex items-center justify-center gap-2 text-sm font-medium text-[#2C261F] shadow-sm cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5 text-[#556B2F]" />
            <span>Sinistra</span>
          </button>

          <button
            type="button"
            aria-label="Sposta a destra"
            onPointerDown={() => {
              keysRef.current.right = true;
            }}
            onPointerUp={() => {
              keysRef.current.right = false;
            }}
            onPointerLeave={() => {
              keysRef.current.right = false;
            }}
            onPointerCancel={() => {
              keysRef.current.right = false;
            }}
            className="flex-1 max-w-[180px] h-14 rounded-xl bg-[#FFFDF8] active:bg-[#EFE6D5] border border-[#D8CBB4] flex items-center justify-center gap-2 text-sm font-medium text-[#2C261F] shadow-sm cursor-pointer"
          >
            <span>Destra</span>
            <ChevronRight className="w-5 h-5 text-[#556B2F]" />
          </button>
        </div>
      </main>

      <PlaceFooterNav currentPlaceId={place.id} />
    </div>
  );
};
