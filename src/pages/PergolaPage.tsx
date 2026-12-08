import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, MessageCircle, Pause, Play } from "lucide-react";
import { getPlaceByRoute } from "../data/gardenPlaces";
import { useGarden } from "../context/GardenContext";
import { PlaceThreshold } from "../components/PlaceThreshold";
import { PlaceFooterNav, PlaceHeader } from "../components/PlaceNavigation";

const PODCAST_AUDIO_SRC = "/audio/pergola-podcast.mp3";

const PODCAST_TRANSCRIPT = [
  {
    speaker: "Introduzione · Sotto la Pergola (00:00 – 00:45)",
    text: "[Voce calma, vicina] Chiudi per un attimo gli occhi e immagina di oltrepassare il muro di pietra che separa il centro rumoroso di Atene dalla campagna. Qui fuori, sotto un pergolato di viti che filtrano la luce del tardo pomeriggio, il tempo cambia passo. Nessuno corre per arrivare prima degli altri, nessuno alza la voce per convincere una folla. Siamo nel Giardino fondato da Epicuro nel 306 avanti Cristo: un luogo semplice, con un orto, una fonte d'acqua fresca e alcune panche di legno dove sedersi a parlare.",
  },
  {
    speaker: "Un Giardino aperto a tutti (00:45 – 01:35)",
    text: "[Pausa breve] A differenza delle grandi accademie della città, sulla porta di questo giardino non c'è scritto «Vietato l'ingresso a chi non conosce la geometria». Qui entrano tutti: donne, uomini, stranieri di passaggio, persino schiavi che per qualche ora possono sedere alla stessa tavola da pari. Epicuro aveva capito una verità disarmante: la serenità non è un privilegio per pochi studiosi, ma un bisogno del corpo e dell'animo che riguarda ogni essere umano.",
  },
  {
    speaker: "Làthe biósas · Vivi nascosto (01:35 – 02:30)",
    text: "[Tono raccolto] Sotto questa pergola risuona spesso un invito che oggi ci suona quasi rivoluzionario: «Làthe biósas», vivi nascosto. Cosa significa davvero? Non è un invito a chiudersi in casa o a fuggire dal mondo per paura. È la scelta lucida di sottrarsi alla gara continua per il potere, per la visibilità, per l'applauso degli estranei. Quando inseguiamo il consenso pubblico, consegniamo le chiavi della nostra pace nelle mani di chi nemmeno ci conosce. Vivere nascosto vuol dire tornare alla scala umana: poche cose vere, giornate respirabili, attenzione a ciò che hai davanti.",
  },
  {
    speaker: "Philía · La forza silenziosa dell'amicizia (02:30 – 03:25)",
    text: "[Con calore] E cosa riempie questo spazio libero dall'ansia? L'amicizia. Epicuro scrive che di tutte le cose che la saggezza procura per la felicità dell'intera vita, la più grande è di gran lunga l'acquisto dell'amicizia. L'amico, nel Giardino, non nasce dal calcolo di ciò che può esserti utile domani: nasce dal sapere che, se cadi, c'è una mano pronta a tendersi senza chiedere nulla in cambio. È una piccola comunità di fiducia, dove si spezza il pane semplice e ci si ricorda a vicenda di non avere paura del futuro.",
  },
  {
    speaker: "Chiusura · Un posto vuoto accanto a noi (03:25 – 04:00)",
    text: "[Pausa lunga, sorriso nella voce] Quando esci da questa pergola e torni alle tue giornate — al lavoro, agli schermi, alle preoccupazioni di domani — prova a chiederti di cosa hai davvero bisogno stasera per stare bene. Forse basta un bicchiere d'acqua fresca, un po' di silenzio e un messaggio sincero a una persona cara. Il Giardino non è rimasto nell'antica Atene: ricomincia ogni volta che scegli la misura, e un posto sotto queste viti resta sempre libero per te.",
  },
];

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export const PergolaPage: React.FC = () => {
  const place = getPlaceByRoute("/amici")!;
  const {
    markVisited,
    hasSeenThreshold,
    markThresholdSeen,
    resetThresholdForReplay,
    thresholdReplayCounter,
    navigateWithCurtain,
  } = useGarden();

  const [showThreshold, setShowThreshold] = useState(() => !hasSeenThreshold(place.id));

  // Audio player state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [waveTick, setWaveTick] = useState(0);

  useEffect(() => {
    markVisited(place.route);
  }, [markVisited, place.route]);

  useEffect(() => {
    if (thresholdReplayCounter[place.id]) {
      setShowThreshold(true);
    }
  }, [thresholdReplayCounter, place.id]);

  // Gentle animated waveform while playing
  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setWaveTick((t) => t + 1);
    }, 120);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = Number(e.target.value);
    setCurrentTime(next);
    if (audioRef.current) {
      audioRef.current.currentTime = next;
    }
  };

  const waveformHeights = Array.from({ length: 28 }, (_, i) => {
    if (!isPlaying) {
      return 22 + Math.round(Math.abs(Math.sin(i * 0.55)) * 45);
    }
    return 18 + Math.round(Math.abs(Math.sin(i * 0.6 + waveTick * 0.45)) * 76);
  });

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

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-14 pb-20">
        {/* Citazioni e riflessioni su Philia & Lathe biosas */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <article className="bg-[#FFFDF8] border border-[#E3D8C4] rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="font-epigrafe text-xs tracking-widest uppercase text-[#8C6D3F] mb-3">
                Philía · L&apos;amicizia
              </p>
              <blockquote className="font-prosa italic text-2xl sm:text-3xl text-[#2C261F] leading-snug mb-4">
                «Di tutte le cose che la saggezza procura per la felicità dell&apos;intera vita, la più grande è di gran lunga l&apos;acquisto dell&apos;amicizia.»
              </blockquote>
              <p className="text-sm sm:text-base text-[#5A5043] leading-relaxed">
                Nel Giardino non sedevano soltanto cittadini ateniesi: erano accolti donne, stranieri e schiavi alla stessa mensa. L&apos;amico non serve a ottenere favori, ma a rendere abitabile il mondo attraverso la fiducia reciproca.
              </p>
            </div>
            <p className="mt-6 text-xs text-[#7B6E5D]">Massime Capitali, XXVII</p>
          </article>

          <article className="bg-[#FFFDF8] border border-[#E3D8C4] rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="font-epigrafe text-xs tracking-widest uppercase text-[#556B2F] mb-3">
                Làthe biósas · Vivi nascosto
              </p>
              <blockquote className="font-prosa italic text-2xl sm:text-3xl text-[#2C261F] leading-snug mb-4">
                «Vivi nascosto, al riparo dalle tempeste della gloria e dell&apos;invidia.»
              </blockquote>
              <p className="text-sm sm:text-base text-[#5A5043] leading-relaxed">
                Chi rincorre le corone pubbliche consegna la propria serenità nelle mani di estranei. Ritirarsi nella cerchia degli affetti non è viltà: è scegliere un terreno dove la giustizia nasce dal non nuocersi a vicenda.
              </p>
            </div>
            <p className="mt-6 text-xs text-[#7B6E5D]">Frammento 551 Usener</p>
          </article>
        </section>

        {/* Lettore Audio della Pergola */}
        <section className="bg-[#FFFDF8] border border-[#D8CBB4] rounded-2xl p-6 sm:p-8 shadow-[0_6px_26px_rgba(44,38,31,0.05)]">
          <audio
            ref={audioRef}
            src={PODCAST_AUDIO_SRC}
            preload="metadata"
            onLoadedMetadata={(e) => {
              const el = e.currentTarget;
              setDuration(el.duration || 0);
            }}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onEnded={() => setIsPlaying(false)}
          />

          <div className="pb-6 border-b border-[#EFE6D5]">
            <p className="font-epigrafe text-xs tracking-widest uppercase text-[#C59B42] mb-1">
              Ascolto sotto i tralci
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#2C261F]">
              Conversazione sotto la Pergola
            </h2>
          </div>

          {/* Player controls & animated waveform */}
          <div className="py-6 space-y-5">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-5">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? "Metti in pausa" : "Riproduci audio"}
                className="w-14 h-14 rounded-full bg-[#556B2F] hover:bg-[#445724] text-[#FFFDF8] flex items-center justify-center shrink-0 shadow-md transition-transform active:scale-95 cursor-pointer self-center sm:self-auto"
              >
                {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
              </button>

              {/* Animated waveform bars */}
              <div className="flex-1 flex flex-col gap-3">
                <div
                  aria-hidden="true"
                  className="h-12 flex items-end gap-1 sm:gap-1.5 px-2"
                >
                  {waveformHeights.map((hPct, idx) => {
                    const progressPct = duration > 0 ? (currentTime / duration) * 100 : 0;
                    const barPct = (idx / waveformHeights.length) * 100;
                    const played = barPct <= progressPct;
                    return (
                      <span
                        key={idx}
                        className="flex-1 rounded-full transition-all duration-150"
                        style={{
                          height: `${hPct}%`,
                          backgroundColor: played ? "#556B2F" : "#D8CBB4",
                        }}
                      />
                    );
                  })}
                </div>

                {/* Seek slider & time */}
                <div className="flex items-center gap-3">
                  <span className="text-xs text-[#5A5043] tabular-nums w-11">
                    {formatTime(currentTime)}
                  </span>
                  <input
                    type="range"
                    aria-label="Avanzamento audio"
                    min={0}
                    max={duration || 100}
                    step={0.1}
                    value={duration > 0 ? currentTime : 0}
                    disabled={!duration}
                    onChange={handleSeek}
                    className="flex-1 garden-slider disabled:opacity-50"
                  />
                  <span className="text-xs text-[#5A5043] tabular-nums w-11 text-right">
                    {formatTime(duration)}
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* Expandable transcript */}
          <div className="pt-4 border-t border-[#EFE6D5]">
            <button
              type="button"
              onClick={() => setTranscriptOpen((o) => !o)}
              aria-expanded={transcriptOpen}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#556B2F] hover:text-[#2C261F] transition-colors cursor-pointer py-1"
            >
              <span>
                {transcriptOpen ? "Nascondi copione e trascrizione" : "Leggi copione e trascrizione"}
              </span>
              {transcriptOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {transcriptOpen && (
              <div className="mt-4 space-y-4 bg-[#FAF5EB] border border-[#E3D8C4] rounded-xl p-5">
                {PODCAST_TRANSCRIPT.map((entry, idx) => (
                  <div key={idx}>
                    <p className="font-epigrafe text-xs tracking-wider uppercase text-[#8C6D3F] mb-1">
                      {entry.speaker}
                    </p>
                    <p className="text-sm sm:text-base text-[#2C261F] leading-relaxed">
                      {entry.text}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Direct invitation to talk with Epicuro */}
        <section className="bg-[#EFE6D5] border border-[#D8CBB4] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-epigrafe text-xs tracking-widest uppercase text-[#556B2F] mb-1">
              Un posto libero accanto a noi
            </p>
            <h3 className="text-2xl sm:text-3xl font-semibold text-[#2C261F]">
              Vuoi confidare un pensiero a Epicuro?
            </h3>
            <p className="mt-1.5 text-sm sm:text-base text-[#5A5043] max-w-xl">
              Siediti sotto la pergola e inizia un dialogo aperto in prima persona sulle tue giornate.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigateWithCurtain("/dialoghi")}
            className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-[#2C261F] hover:bg-[#556B2F] text-[#FFFDF8] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[48px]"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Parla con Epicuro</span>
          </button>
        </section>
      </main>

      <PlaceFooterNav currentPlaceId={place.id} />
    </div>
  );
};
