import React, { useEffect, useState } from "react";
import { Check, Plus, RotateCcw, Trash2 } from "lucide-react";
import { getPlaceByRoute } from "../data/gardenPlaces";
import { useGarden } from "../context/GardenContext";
import { PlaceThreshold } from "../components/PlaceThreshold";
import { PlaceFooterNav, PlaceHeader } from "../components/PlaceNavigation";

type DesireCategory = "natural_necessary" | "natural_unnecessary" | "vain";

interface DesireItem {
  id: string;
  label: string;
  category: DesireCategory;
  note: string;
  quietDelta: number;
  turmoilDelta: number;
}

const DESIRE_ITEMS: DesireItem[] = [
  {
    id: "pane",
    label: "Pane semplice e fichi",
    category: "natural_necessary",
    note: "Toglie la fame senza dipendere dalla fortuna.",
    quietDelta: 22,
    turmoilDelta: 0,
  },
  {
    id: "acqua",
    label: "Acqua fresca di fonte",
    category: "natural_necessary",
    note: "Sazia la sete e lascia il corpo leggero.",
    quietDelta: 20,
    turmoilDelta: 0,
  },
  {
    id: "riparo",
    label: "Un riparo caldo dal vento",
    category: "natural_necessary",
    note: "Protegge la vita con misura essenziale.",
    quietDelta: 18,
    turmoilDelta: 0,
  },
  {
    id: "amicizia",
    label: "Una parola sincera tra amici",
    category: "natural_necessary",
    note: "Il bene più grande che la saggezza prepara.",
    quietDelta: 26,
    turmoilDelta: 0,
  },
  {
    id: "sonno",
    label: "Sonno senza affanni",
    category: "natural_necessary",
    note: "Restituisce forza al respiro.",
    quietDelta: 18,
    turmoilDelta: 0,
  },
  {
    id: "banchetto",
    label: "Banchetto raffinato",
    category: "natural_unnecessary",
    note: "Piacevole se capita, ma non indispensabile.",
    quietDelta: 8,
    turmoilDelta: 8,
  },
  {
    id: "vino",
    label: "Vino pregiato d'annata",
    category: "natural_unnecessary",
    note: "Da gustare con misura senza diventarne schiavi.",
    quietDelta: 7,
    turmoilDelta: 9,
  },
  {
    id: "vesti",
    label: "Vesti di lino finissimo",
    category: "natural_unnecessary",
    note: "Varia il piacere, non placa un bisogno vitale.",
    quietDelta: 6,
    turmoilDelta: 10,
  },
  {
    id: "potere",
    label: "Cariche e potere pubblico",
    category: "vain",
    note: "Espone all'invidia e alla paura di cadere.",
    quietDelta: -10,
    turmoilDelta: 30,
  },
  {
    id: "oro",
    label: "Accumulo infinito d'oro",
    category: "vain",
    note: "Più si accumula, più cresce l'ansia di perdere.",
    quietDelta: -12,
    turmoilDelta: 32,
  },
  {
    id: "fama",
    label: "Applauso e gloria eterna",
    category: "vain",
    note: "Consegna la tua pace al giudizio altrui.",
    quietDelta: -8,
    turmoilDelta: 28,
  },
  {
    id: "confronto",
    label: "Gareggiare per apparire",
    category: "vain",
    note: "Svuota il presente e moltiplica il turbamento.",
    quietDelta: -10,
    turmoilDelta: 26,
  },
];

const TETRAFARMACO_REMEDIES = [
  {
    number: "01",
    title: "Gli dèi non sono da temere",
    summary: "Nessuna punizione o capriccio celeste governa il mondo.",
    detail:
      "Per Epicuro il divino è beato e perfetto: non prova ira né desiderio di vendetta, e non interviene negli affanni umani. Liberarci dal timore superstizioso ci restituisce cielo limpido.",
  },
  {
    number: "02",
    title: "La morte non è nulla per noi",
    summary: "Quando ci siamo noi lei non c'è; quando c'è lei, noi non ci siamo più.",
    detail:
      "Ogni bene e ogni male risiedono nella sensazione. Ma la morte è privazione di sensazione: non può ferirci mentre viviamo e non ci tocca quando non siamo più.",
  },
  {
    number: "03",
    title: "Il bene autentico è facile da procurare",
    summary: "Ciò che basta a vivere sereni è sempre a portata di mano.",
    detail:
      "La natura non chiede palazzi né banchetti: pane, acqua, un tetto semplice e la compagnia degli amici bastano a colmare il cuore di quiete.",
  },
  {
    number: "04",
    title: "Il male o è breve o è sopportabile",
    summary: "Il dolore acuto passa presto; quello lungo lascia spazio alla serenità.",
    detail:
      "Il dolore fisico intenso dura poco tempo; quello più lieve e prolungato convive con la memoria dei giorni felici e con la vicinanza di chi ci vuole bene.",
  },
];

export const OrtoPage: React.FC = () => {
  const place = getPlaceByRoute("/paure")!;
  const {
    markVisited,
    hasSeenThreshold,
    markThresholdSeen,
    resetThresholdForReplay,
    thresholdReplayCounter,
  } = useGarden();

  const [showThreshold, setShowThreshold] = useState(() => !hasSeenThreshold(place.id));
  const [basketIds, setBasketIds] = useState<string[]>(["pane", "amicizia"]);
  const [activeRemedy, setActiveRemedy] = useState(0);

  useEffect(() => {
    markVisited(place.route);
  }, [markVisited, place.route]);

  useEffect(() => {
    if (thresholdReplayCounter[place.id]) {
      setShowThreshold(true);
    }
  }, [thresholdReplayCounter, place.id]);

  const toggleItem = (id: string) => {
    setBasketIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectedItems = DESIRE_ITEMS.filter((item) => basketIds.includes(item.id));
  const rawQuiet = selectedItems.reduce((sum, i) => sum + i.quietDelta, 0);
  const rawTurmoil = selectedItems.reduce((sum, i) => sum + i.turmoilDelta, 0);
  const balanceScore = Math.max(0, Math.min(100, 45 + rawQuiet - rawTurmoil));

  const balanceLabel =
    selectedItems.length === 0
      ? "Cesto vuoto: scegli cosa portare con te"
      : balanceScore >= 75
      ? "Quiete limpida (Atarassia)"
      : balanceScore >= 45
      ? "Equilibrio misurato"
      : "Animo turbato dal superfluo";

  const categories: { key: DesireCategory; title: string; desc: string }[] = [
    {
      key: "natural_necessary",
      title: "1. Naturali e necessari",
      desc: "Eliminano il dolore e bastano alla felicità.",
    },
    {
      key: "natural_unnecessary",
      title: "2. Naturali ma non necessari",
      desc: "Variano il piacere, ma vanno gustati senza dipendenza.",
    },
    {
      key: "vain",
      title: "3. Vani e artificiali",
      desc: "Nascono dall'opinione e non conoscono sazietà.",
    },
  ];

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

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-16 pb-20">
        {/* Selettore dei desideri */}
        <section className="space-y-8">
          <div className="max-w-3xl">
            <span className="font-epigrafe text-xs tracking-widest uppercase text-[#C66B49]">
              Il calcolo dei piaceri
            </span>
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#2C261F] mt-1">
              Componi il tuo cesto nell&apos;orto
            </h2>
            <p className="mt-2 text-base text-[#5A5043] leading-relaxed">
              Non ogni piacere è da scegliere, né ogni rinuncia è triste. Seleziona i desideri che vuoi mettere nel tuo cesto quotidiano e osserva come reagisce la quiete interiore.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {categories.map((cat) => {
              const items = DESIRE_ITEMS.filter((i) => i.category === cat.key);
              return (
                <div
                  key={cat.key}
                  className="bg-[#FFFDF8] border border-[#E3D8C4] rounded-2xl p-5 flex flex-col justify-between"
                >
                  <div>
                    <h3 className="text-xl font-semibold text-[#2C261F]">{cat.title}</h3>
                    <p className="text-xs text-[#6B5F4F] mt-1 mb-4">{cat.desc}</p>

                    <div className="space-y-2.5">
                      {items.map((item) => {
                        const active = basketIds.includes(item.id);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => toggleItem(item.id)}
                            className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                              active
                                ? cat.key === "vain"
                                  ? "bg-[#C66B49]/10 border-[#C66B49] text-[#2C261F]"
                                  : "bg-[#556B2F]/10 border-[#556B2F] text-[#2C261F]"
                                : "bg-[#FAF5EB]/70 border-[#E3D8C4] hover:border-[#C59B42] text-[#2C261F]"
                            }`}
                          >
                            <div>
                              <span className="block text-sm font-medium">{item.label}</span>
                              <span className="block text-xs text-[#5A5043] mt-0.5">
                                {item.note}
                              </span>
                            </div>
                            <span
                              className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                                active
                                  ? cat.key === "vain"
                                    ? "bg-[#C66B49] text-[#FFFDF8]"
                                    : "bg-[#556B2F] text-[#FFFDF8]"
                                  : "bg-[#EFE6D5] text-[#5A5043]"
                              }`}
                            >
                              {active ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Cesto personale & Barra equilibrio della quiete */}
          <div className="bg-[#FFFDF8] border border-[#D8CBB4] rounded-2xl p-6 sm:p-8 shadow-[0_4px_20px_rgba(44,38,31,0.04)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
              <div>
                <p className="font-epigrafe text-xs tracking-widest uppercase text-[#5A5043]">
                  Il tuo cesto · {selectedItems.length} scelte
                </p>
                <h3 className="text-2xl font-semibold text-[#2C261F] mt-1">
                  Equilibrio della Quiete: {balanceLabel}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setBasketIds([])}
                className="self-start sm:self-center inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#EFE6D5] hover:bg-[#E2D4BC] text-[#2C261F] text-xs font-medium transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Svuota il cesto</span>
              </button>
            </div>

            {/* Balance meter */}
            <div className="mb-6">
              <div className="flex justify-between text-xs font-medium text-[#5A5043] mb-2">
                <span>Turbamento</span>
                <span className="tabular-nums text-[#2C261F] font-semibold">
                  Indice di quiete: {balanceScore}/100
                </span>
                <span>Atarassia</span>
              </div>
              <div className="h-3.5 rounded-full bg-[#EFE6D5] overflow-hidden border border-[#DDD0B8]">
                <div
                  className="h-full transition-all duration-300 rounded-full"
                  style={{
                    width: `${balanceScore}%`,
                    backgroundColor:
                      balanceScore >= 75
                        ? "#556B2F"
                        : balanceScore >= 45
                        ? "#C59B42"
                        : "#C66B49",
                  }}
                />
              </div>
            </div>

            {selectedItems.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {selectedItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#FAF5EB] border border-[#DDD0B8] hover:border-[#C66B49] text-xs font-medium text-[#2C261F] transition-colors cursor-pointer"
                  >
                    <span>{item.label}</span>
                    <Trash2 className="w-3 h-3 text-[#7B6E5D]" />
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#6B5F4F] italic">
                Il cesto è vuoto. Prova ad aggiungere qualche bisogno semplice oppure un desiderio vano per vedere l&apos;effetto sulla quiete.
              </p>
            )}
          </div>
        </section>

        {/* Il Tetrafarmaco interattivo */}
        <section className="space-y-6 pt-4 border-t border-[#E3D8C4]">
          <div className="max-w-3xl">
            <span className="font-epigrafe text-xs tracking-widest uppercase text-[#C66B49]">
              Le quattro medicine dell&apos;animo
            </span>
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#2C261F] mt-1">
              Il Tetrafarmaco
            </h2>
            <p className="mt-2 text-base text-[#5A5043] leading-relaxed">
              Quattro brevi sentenze da tenere a mente come un rimedio tascabile contro le paure che avvelenano le giornate.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {TETRAFARMACO_REMEDIES.map((rem, idx) => {
              const selected = activeRemedy === idx;
              return (
                <button
                  key={rem.number}
                  type="button"
                  onClick={() => setActiveRemedy(idx)}
                  className={`text-left p-5 rounded-xl border transition-all cursor-pointer ${
                    selected
                      ? "bg-[#2C261F] text-[#FFFDF8] border-[#2C261F] shadow-md"
                      : "bg-[#FFFDF8] text-[#2C261F] border-[#E3D8C4] hover:border-[#C59B42]"
                  }`}
                >
                  <span
                    className={`font-epigrafe text-xs tracking-widest block mb-2 ${
                      selected ? "text-[#C59B42]" : "text-[#8C6D3F]"
                    }`}
                  >
                    Rimedio {rem.number}
                  </span>
                  <span className="font-prosa text-xl font-semibold leading-snug block">
                    {rem.title}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="bg-[#FFFDF8] border border-[#E3D8C4] rounded-2xl p-6 sm:p-8">
            <p className="font-epigrafe text-xs tracking-widest uppercase text-[#C66B49] mb-2">
              Rimedio {TETRAFARMACO_REMEDIES[activeRemedy].number}
            </p>
            <h3 className="text-2xl sm:text-3xl font-semibold text-[#2C261F]">
              {TETRAFARMACO_REMEDIES[activeRemedy].title}
            </h3>
            <p className="font-prosa italic text-xl text-[#556B2F] mt-2 mb-4">
              «{TETRAFARMACO_REMEDIES[activeRemedy].summary}»
            </p>
            <p className="text-base text-[#5A5043] leading-relaxed max-w-3xl">
              {TETRAFARMACO_REMEDIES[activeRemedy].detail}
            </p>
          </div>
        </section>
      </main>

      <PlaceFooterNav currentPlaceId={place.id} />
    </div>
  );
};
