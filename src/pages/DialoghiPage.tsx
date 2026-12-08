import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, MessageSquarePlus, Sparkles, Trash2 } from "lucide-react";
import { useGarden } from "../context/GardenContext";
import {
  DIALOGUE_CATEGORIES,
  DialogueCategoryId,
  EPICURO_PRESETS,
  EpicuroPresetItem,
  getPresetById,
} from "../data/epicuroDialogues";

interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  presetId?: string;
}

interface DialogueThread {
  id: string;
  title: string;
  updatedAt: number;
  messages: ChatMessage[];
}

const THREADS_STORAGE_KEY = "giardino_epicuro_dialoghi_v2";

function createThreadId(): string {
  return `d-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function loadThreads(): DialogueThread[] {
  try {
    const raw = localStorage.getItem(THREADS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as DialogueThread[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveThreads(threads: DialogueThread[]) {
  try {
    localStorage.setItem(THREADS_STORAGE_KEY, JSON.stringify(threads));
  } catch {
    // ignore storage quota errors
  }
}

export const DialoghiPage: React.FC = () => {
  const { threadId } = useParams<{ threadId?: string }>();
  const navigate = useNavigate();
  const { navigateWithCurtain, setGateOpen } = useGarden();

  const [threads, setThreads] = useState<DialogueThread[]>(() => {
    const existing = loadThreads();
    if (existing.length > 0) return existing;
    const initial: DialogueThread = {
      id: createThreadId(),
      title: "Primo incontro nel Giardino",
      updatedAt: Date.now(),
      messages: [],
    };
    saveThreads([initial]);
    return [initial];
  });

  const [selectedCategory, setSelectedCategory] = useState<"all" | DialogueCategoryId>("all");
  const [isResponding, setIsResponding] = useState(false);
  const [showAllQuestions, setShowAllQuestions] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);

  const activeThread =
    threads.find((t) => t.id === threadId) || threads[0] || null;

  useEffect(() => {
    if (!threadId && activeThread) {
      navigate(`/dialoghi/${activeThread.id}`, { replace: true });
    } else if (threadId && !threads.some((t) => t.id === threadId) && threads[0]) {
      navigate(`/dialoghi/${threads[0].id}`, { replace: true });
    }
  }, [threadId, activeThread, threads, navigate]);

  useEffect(() => {
    saveThreads(threads);
  }, [threads]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeThread?.messages.length, isResponding]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const askedPresetIds = useMemo(() => {
    const set = new Set<string>();
    for (const m of activeThread?.messages ?? []) {
      if (m.presetId) set.add(m.presetId);
    }
    return set;
  }, [activeThread?.messages]);

  const followUpPresets = useMemo(() => {
    const messages = activeThread?.messages ?? [];
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      const pid = messages[i]?.presetId;
      if (pid) {
        const lastPreset = getPresetById(pid);
        if (lastPreset) {
          const candidates = lastPreset.followUpIds
            .map((id) => getPresetById(id))
            .filter((p): p is EpicuroPresetItem => Boolean(p && !askedPresetIds.has(p.id)));
          if (candidates.length > 0) return candidates;
        }
        break;
      }
    }
    return EPICURO_PRESETS.filter((p) => !askedPresetIds.has(p.id)).slice(0, 3);
  }, [activeThread?.messages, askedPresetIds]);

  const visibleCatalogPresets = useMemo(() => {
    if (selectedCategory === "all") return EPICURO_PRESETS;
    return EPICURO_PRESETS.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  const handleNewThread = () => {
    if (isResponding) return;
    const fresh: DialogueThread = {
      id: createThreadId(),
      title: "Nuovo colloquio",
      updatedAt: Date.now(),
      messages: [],
    };
    setThreads((prev) => [fresh, ...prev]);
    setShowAllQuestions(false);
    navigate(`/dialoghi/${fresh.id}`);
  };

  const handleDeleteThread = (idToDelete: string) => {
    if (isResponding) return;
    setThreads((prev) => {
      const remaining = prev.filter((t) => t.id !== idToDelete);
      if (remaining.length === 0) {
        const fresh: DialogueThread = {
          id: createThreadId(),
          title: "Primo incontro nel Giardino",
          updatedAt: Date.now(),
          messages: [],
        };
        navigate(`/dialoghi/${fresh.id}`, { replace: true });
        return [fresh];
      }
      if (activeThread?.id === idToDelete) {
        navigate(`/dialoghi/${remaining[0].id}`, { replace: true });
      }
      return remaining;
    });
  };

  const askPresetQuestion = (preset: EpicuroPresetItem) => {
    if (!activeThread || isResponding) return;
    const targetThreadId = activeThread.id;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: preset.question,
      presetId: preset.id,
    };

    const modelMsgId = `m-${Date.now() + 1}`;
    const placeholderMsg: ChatMessage = {
      id: modelMsgId,
      role: "model",
      text: "",
      presetId: preset.id,
    };

    setIsResponding(true);
    setShowAllQuestions(false);

    setThreads((prev) =>
      prev.map((t) => {
        if (t.id !== targetThreadId) return t;
        const isFirst = t.messages.length === 0;
        return {
          ...t,
          title: isFirst
            ? preset.question.length > 36
              ? `${preset.question.slice(0, 36)}…`
              : preset.question
            : t.title,
          updatedAt: Date.now(),
          messages: [...t.messages, userMsg, placeholderMsg],
        };
      })
    );

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    timerRef.current = window.setTimeout(() => {
      setThreads((prev) =>
        prev.map((t) =>
          t.id === targetThreadId
            ? {
                ...t,
                updatedAt: Date.now(),
                messages: t.messages.map((m) =>
                  m.id === modelMsgId ? { ...m, text: preset.answer } : m
                ),
              }
            : t
        )
      );
      setIsResponding(false);
    }, 420);
  };

  const hasMessages = (activeThread?.messages.length ?? 0) > 0;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FAF5EB] flex flex-col">
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 flex-1 flex flex-col lg:flex-row gap-6">
        {/* Sidebar of preserved dialogues */}
        <aside className="lg:w-72 shrink-0 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setGateOpen(true);
                navigateWithCurtain("/");
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A5043] hover:text-[#2C261F] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Torna al Giardino</span>
            </button>

            <button
              type="button"
              onClick={handleNewThread}
              disabled={isResponding}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#556B2F] hover:bg-[#445724] text-[#FFFDF8] text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              <MessageSquarePlus className="w-3.5 h-3.5" />
              <span>Nuovo colloquio</span>
            </button>
          </div>

          <div className="bg-[#FFFDF8] border border-[#E3D8C4] rounded-2xl p-3 space-y-1.5 max-h-[200px] lg:max-h-[calc(100vh-14rem)] overflow-y-auto">
            <p className="px-2 pt-1 pb-1.5 font-epigrafe text-[11px] tracking-widest uppercase text-[#8C6D3F]">
              Colloqui custoditi ({threads.length})
            </p>
            {threads.map((t) => {
              const active = activeThread?.id === t.id;
              return (
                <div
                  key={t.id}
                  className={`group flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                    active
                      ? "bg-[#EFE6D5] text-[#2C261F] font-medium"
                      : "text-[#5A5043] hover:bg-[#FAF5EB]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => navigate(`/dialoghi/${t.id}`)}
                    className="flex-1 text-left truncate cursor-pointer"
                  >
                    {t.title}
                  </button>
                  <button
                    type="button"
                    aria-label={`Elimina colloquio ${t.title}`}
                    onClick={() => handleDeleteThread(t.id)}
                    disabled={isResponding}
                    className="p-1 text-[#8C7F6E] hover:text-[#C66B49] opacity-80 hover:opacity-100 transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>

          <p className="text-[11px] text-[#7B6E5D] px-1 leading-relaxed">
            Scegli una delle domande raccolte nel Giardino: ogni risposta di Epicuro resta salvata qui sul tuo dispositivo.
          </p>
        </aside>

        {/* Main Dialogue Panel */}
        <section className="flex-1 bg-[#FFFDF8] border border-[#D8CBB4] rounded-2xl flex flex-col overflow-hidden shadow-[0_6px_26px_rgba(44,38,31,0.05)] min-h-[560px]">
          {/* Header */}
          <div className="px-6 py-4 border-b border-[#EFE6D5] flex items-center justify-between gap-4 bg-[#FFFDF8]">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-full bg-[#EFE6D5] border border-[#C59B42]/70 flex items-center justify-center shrink-0">
                <svg
                  viewBox="0 0 48 48"
                  className="w-8 h-8 text-[#2C261F]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path
                    d="M21 11 C15 11 12 16 13 22 C13 24 14 25 14 27 L14 31 C14 35 18 39 23 39 C27 39 29 36 30 33"
                    fill="#C59B42"
                    fillOpacity="0.16"
                  />
                  <path d="M21 11 C26 11 30 14 31 18 C32 20 34 22 33 24 C32 25 31 25 31 26 C32 27 31 28 30 29 C31 31 29 35 25 38 C21 40 16 37 15 32" />
                  <path d="M18 14 C15 15 13 18 13 22 C13 25 14 28 16 30" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-semibold text-[#2C261F] leading-tight">
                  Sotto gli ulivi con Epicuro
                </h1>
                <p className="text-xs text-[#6B5F4F]">
                  Scegli una domanda da porre al filosofo del Giardino
                </p>
              </div>
            </div>

            {hasMessages && (
              <button
                type="button"
                onClick={() => setShowAllQuestions((v) => !v)}
                className="px-3.5 py-2 rounded-lg border border-[#DDD0B8] bg-[#FAF5EB] hover:bg-[#EFE6D5] text-xs font-medium text-[#2C261F] transition-colors cursor-pointer shrink-0"
              >
                {showAllQuestions ? "Nascondi elenco" : "Tutte le domande"}
              </button>
            )}
          </div>

          {/* Messages area */}
          <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-6 space-y-5 bg-[#FAF5EB]/45">
            {!hasMessages && (
              <div className="max-w-3xl mx-auto py-3 space-y-6">
                <div className="text-center space-y-2">
                  <p className="font-prosa italic text-2xl text-[#2C261F] leading-relaxed">
                    «Siediti qui accanto, ospite. Su quale pensiero vuoi soffermarti oggi?»
                  </p>
                  <p className="text-xs sm:text-sm text-[#6B5F4F]">
                    Seleziona un tema oppure scegli direttamente una domanda qui sotto.
                  </p>
                </div>

                {/* Category Filter Tabs */}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("all")}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      selectedCategory === "all"
                        ? "bg-[#2C261F] text-[#FFFDF8] border-[#2C261F]"
                        : "bg-[#FFFDF8] text-[#5A5043] border-[#DDD0B8] hover:border-[#C59B42]"
                    }`}
                  >
                    Tutte ({EPICURO_PRESETS.length})
                  </button>
                  {DIALOGUE_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                        selectedCategory === cat.id
                          ? "bg-[#556B2F] text-[#FFFDF8] border-[#556B2F]"
                          : "bg-[#FFFDF8] text-[#5A5043] border-[#DDD0B8] hover:border-[#C59B42]"
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {/* Preset Question Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {visibleCatalogPresets.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      disabled={isResponding}
                      onClick={() => askPresetQuestion(preset)}
                      className="text-left p-4 rounded-xl bg-[#FFFDF8] hover:bg-[#EFE6D5] border border-[#DDD0B8] hover:border-[#C59B42] transition-all duration-150 cursor-pointer group flex flex-col justify-between gap-2"
                    >
                      <span className="font-epigrafe text-[10px] tracking-widest uppercase text-[#8C6D3F]">
                        {preset.categoryLabel}
                      </span>
                      <span className="text-sm sm:text-[15px] text-[#2C261F] font-medium leading-snug group-hover:text-[#556B2F] transition-colors">
                        {preset.question}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeThread?.messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[88%] sm:max-w-[78%] rounded-2xl px-5 py-4 text-sm sm:text-base leading-relaxed whitespace-pre-wrap ${
                      isUser
                        ? "bg-[#556B2F] text-[#FFFDF8]"
                        : "bg-[#FFFDF8] text-[#2C261F] border border-[#E3D8C4] shadow-xs"
                    }`}
                  >
                    {!isUser && (
                      <span className="block font-epigrafe text-[10px] tracking-widest uppercase text-[#8C6D3F] mb-1.5">
                        Epicuro
                      </span>
                    )}
                    {msg.text || (
                      <span className="italic text-[#7B6E5D]">
                        Raccogliendo il pensiero…
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            <div ref={messagesEndRef} />
          </div>

          {/* Bottom Question Picker Bar (when conversation has started) */}
          {hasMessages && (
            <div className="p-4 sm:p-5 border-t border-[#EFE6D5] bg-[#FFFDF8] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 font-epigrafe text-[11px] tracking-widest uppercase text-[#8C6D3F]">
                  <Sparkles className="w-3.5 h-3.5 text-[#C59B42]" />
                  <span>
                    {showAllQuestions
                      ? "Scegli qualsiasi domanda dal Giardino"
                      : followUpPresets.length > 0
                        ? "Prosegui il dialogo scegliendo una domanda"
                        : "Hai esplorato queste domande — puoi aprire un nuovo colloquio"}
                  </span>
                </p>
                {showAllQuestions && (
                  <button
                    type="button"
                    onClick={() => setShowAllQuestions(false)}
                    className="text-xs text-[#556B2F] hover:underline cursor-pointer"
                  >
                    Mostra suggerite
                  </button>
                )}
              </div>

              {showAllQuestions ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedCategory("all")}
                      className={`px-3 py-1 rounded-full text-[11px] font-medium border cursor-pointer ${
                        selectedCategory === "all"
                          ? "bg-[#2C261F] text-[#FFFDF8] border-[#2C261F]"
                          : "bg-[#FAF5EB] text-[#5A5043] border-[#DDD0B8]"
                      }`}
                    >
                      Tutte
                    </button>
                    {DIALOGUE_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`px-3 py-1 rounded-full text-[11px] font-medium border cursor-pointer ${
                          selectedCategory === cat.id
                            ? "bg-[#556B2F] text-[#FFFDF8] border-[#556B2F]"
                            : "bg-[#FAF5EB] text-[#5A5043] border-[#DDD0B8]"
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                    {visibleCatalogPresets.map((preset) => {
                      const alreadyAsked = askedPresetIds.has(preset.id);
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          disabled={isResponding}
                          onClick={() => askPresetQuestion(preset)}
                          className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors cursor-pointer ${
                            alreadyAsked
                              ? "bg-[#EFE6D5]/55 border-[#E3D8C4] text-[#7B6E5D]"
                              : "bg-[#FAF5EB] hover:bg-[#EFE6D5] border-[#DDD0B8] hover:border-[#C59B42] text-[#2C261F]"
                          }`}
                        >
                          {preset.question}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {followUpPresets.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      disabled={isResponding}
                      onClick={() => askPresetQuestion(preset)}
                      className="text-left px-4 py-3 rounded-xl bg-[#FAF5EB] hover:bg-[#EFE6D5] border border-[#DDD0B8] hover:border-[#C59B42] text-xs sm:text-sm text-[#2C261F] font-medium leading-snug transition-colors cursor-pointer"
                    >
                      {preset.question}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
