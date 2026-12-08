import React, { useEffect, useState } from "react";
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  Eye,
  Layers,
  LayoutGrid,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { getPlaceByRoute } from "../data/gardenPlaces";
import { BOOKLET_PLATES, BookletPlate } from "../data/bookletPlates";
import { useGarden } from "../context/GardenContext";
import { PlaceThreshold } from "../components/PlaceThreshold";
import { PlaceFooterNav } from "../components/PlaceNavigation";
import {
  TOTEM_FACES,
  TetrafarmacoTotem3D,
  exportTotemOBJ,
  exportTotemSTL,
} from "../components/TetrafarmacoTotem3D";

export const OggettiPage: React.FC = () => {
  const place = getPlaceByRoute("/oggetti")!;
  const {
    markVisited,
    hasSeenThreshold,
    markThresholdSeen,
    resetThresholdForReplay,
    thresholdReplayCounter,
  } = useGarden();

  const [showThreshold, setShowThreshold] = useState(() => !hasSeenThreshold(place.id));
  const [activeFace, setActiveFace] = useState(0);
  const [bookletMode, setBookletMode] = useState<"reader" | "grid">("grid");
  const [readerIndex, setReaderIndex] = useState(0);
  const [selectedPlate, setSelectedPlate] = useState<BookletPlate | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [exportedFormat, setExportedFormat] = useState<"stl" | "obj" | null>(null);

  const handleExport3D = (format: "stl" | "obj") => {
    if (format === "stl") {
      exportTotemSTL();
    } else {
      exportTotemOBJ();
    }
    setExportedFormat(format);
    window.setTimeout(() => {
      setExportedFormat((curr) => (curr === format ? null : curr));
    }, 2600);
  };

  useEffect(() => {
    markVisited(place.route);
  }, [markVisited, place.route]);

  useEffect(() => {
    if (thresholdReplayCounter[place.id]) {
      setShowThreshold(true);
    }
  }, [thresholdReplayCounter, place.id]);

  useEffect(() => {
    if (!selectedPlate) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedPlate(null);
        setZoomLevel(1);
      } else if (e.key === "ArrowRight") {
        const idx = BOOKLET_PLATES.findIndex((p) => p.id === selectedPlate.id);
        setSelectedPlate(BOOKLET_PLATES[(idx + 1) % BOOKLET_PLATES.length]);
        setZoomLevel(1);
      } else if (e.key === "ArrowLeft") {
        const idx = BOOKLET_PLATES.findIndex((p) => p.id === selectedPlate.id);
        setSelectedPlate(
          BOOKLET_PLATES[(idx - 1 + BOOKLET_PLATES.length) % BOOKLET_PLATES.length]
        );
        setZoomLevel(1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedPlate]);

  const currentFace = TOTEM_FACES[activeFace];
  const readerPlate = BOOKLET_PLATES[readerIndex] ?? BOOKLET_PLATES[0];

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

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

      {/* Distinctive Atelier Mini-Banner */}
      <header
        className="relative border-b-2 border-[#C59B42]/55 overflow-hidden"
        style={{
          backgroundColor: "#EFE6D5",
          backgroundImage:
            "linear-gradient(125deg, #EFE6D5 0%, #FAF5EB 52%, #E8D9BE 100%), repeating-linear-gradient(90deg, rgba(197,155,66,0.06) 0px, rgba(197,155,66,0.06) 1px, transparent 1px, transparent 48px)",
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-11">
          <div className="relative rounded-2xl border border-[#C59B42]/70 bg-[#FFFDF8]/72 p-5 sm:p-8 shadow-[0_14px_40px_rgba(44,38,31,0.07)]">
            {/* Brass corner L-brackets */}
            <span className="pointer-events-none absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#C59B42]" />
            <span className="pointer-events-none absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#C59B42]" />
            <span className="pointer-events-none absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#C59B42]" />
            <span className="pointer-events-none absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#C59B42]" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-epigrafe tracking-[0.22em] uppercase text-[#9A5035] font-semibold">
                      Stanza dei Manufatti · {place.orderLabel}
                    </span>
                    <span className="text-[#C59B42]">✦</span>
                    <span className="font-epigrafe tracking-widest uppercase text-[#6B5F4F]">
                      Materia &amp; Silenzio
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => resetThresholdForReplay(place.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium text-[#5A5043] hover:text-[#2C261F] bg-[#FAF5EB] hover:bg-[#EFE6D5] border border-[#DDD0B8] rounded-lg transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Rivedi la soglia</span>
                  </button>
                </div>

                <h1 className="text-4xl sm:text-5xl font-semibold text-[#2C261F] tracking-tight leading-none">
                  {place.title}
                </h1>

                <p className="text-base sm:text-lg text-[#5A5043] leading-relaxed max-w-2xl">
                  Qui il pensiero lascia le parole scritte e prende corpo: un piccolo obelisco a quattro facce in pietra e ottone da tenere sulla scrivania, accanto a un libretto cucito a mano su carta nera con spago grezzo.
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => scrollToSection("totem-section")}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2C261F] hover:bg-[#463C31] text-[#FFFDF8] text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                  >
                    <Compass className="w-4 h-4 text-[#C59B42]" />
                    <span>Esplora il Totem 3D</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection("libretto-section")}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C66B49] hover:bg-[#AE5838] text-[#FFFDF8] text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Sfoglia il Libretto ({BOOKLET_PLATES.length} tavole)</span>
                  </button>
                </div>

                <p className="text-[11px] font-epigrafe tracking-[0.18em] uppercase text-[#7B6E5D] pt-1">
                  Pietra chiara · Terracotta · Ottone · Carta nera · Spago di canapa
                </p>
              </div>

              <div className="lg:col-span-5">
                <figure className="relative rounded-xl overflow-hidden border-2 border-[#C59B42]/75 bg-[#EFE6D5] shadow-md">
                  {place.thresholdImage && (
                    <img
                      src={place.thresholdImage}
                      alt="Banco di lavoro dell'Atelier con il Totem del Tetrafarmaco e il Libretto rilegato a mano"
                      referrerPolicy="no-referrer"
                      className="w-full aspect-[3/2] object-cover"
                    />
                  )}
                  <figcaption className="px-3.5 py-2 bg-[#FFFDF8]/95 border-t border-[#C59B42]/45 flex items-center justify-between text-[11px] text-[#5A5043]">
                    <span className="font-prosa italic text-sm text-[#2C261F]">
                      Il banco di lavoro dell&apos;atelier
                    </span>
                    <span className="font-epigrafe tracking-widest uppercase text-[10px] text-[#8C6D3F]">
                      2 Manufatti
                    </span>
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-20 pb-24">
        {/* 1. Il Totem 3D del Tetrafarmaco */}
        <section
          id="totem-section"
          aria-labelledby="totem-heading"
          className="relative bg-[#FFFDF8] border border-[#D8CBB4] rounded-2xl p-5 sm:p-8 shadow-[0_8px_30px_rgba(44,38,31,0.05)] space-y-8"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#EFE6D5] pb-5">
            <div className="max-w-2xl">
              <p className="font-epigrafe text-xs tracking-[0.22em] uppercase text-[#9A5035] font-semibold mb-1.5">
                Manufatto I · Modello tridimensionale stampato in 3D
              </p>
              <h2 id="totem-heading" className="text-3xl sm:text-4xl font-semibold text-[#2C261F]">
                Il Totem del Tetrafarmaco
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#5A5043] leading-relaxed">
                Un piccolo obelisco a quattro facce scolpito per accompagnare lo sguardo quotidiano: ruotalo con la mano o tocca una delle quattro facce per leggerne il rimedio inciso.
              </p>
            </div>

            <div className="flex items-center gap-1.5 bg-[#FAF5EB] border border-[#DDD0B8] rounded-xl p-1.5 self-start md:self-end">
              {TOTEM_FACES.map((face, idx) => {
                const isSelected = idx === activeFace;
                return (
                  <button
                    key={face.id}
                    type="button"
                    onClick={() => setActiveFace(idx)}
                    className={`px-3 py-1.5 rounded-lg font-epigrafe text-xs font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#2C261F] text-[#FFFDF8] shadow-xs"
                        : "text-[#5A5043] hover:bg-[#EFE6D5]"
                    }`}
                  >
                    {face.numeral}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col gap-3">
              <div className="relative rounded-2xl p-2 bg-[#EFE6D5] border border-[#C59B42]/60 shadow-inner">
                <TetrafarmacoTotem3D activeFace={activeFace} onSelectFace={setActiveFace} />
              </div>
              <div className="flex items-center justify-between px-1 text-xs text-[#6B5F4F]">
                <span className="font-epigrafe tracking-wider uppercase text-[10px]">
                  Faccia attiva: {currentFace.numeral} / IV
                </span>
                <span className="italic font-prosa text-sm">
                  Pietra travertino · Terracotta · Costolature in ottone
                </span>
              </div>

              {/* 3D Printable Export Bar (.STL / .OBJ) */}
              <div className="rounded-xl bg-[#FAF5EB] border border-[#D8CBB4] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="font-epigrafe text-[11px] tracking-[0.18em] uppercase text-[#9A5035] font-semibold">
                    Esporta per Stampa 3D
                  </p>
                  <p className="text-xs text-[#5A5043] mt-0.5">
                    Modello solido Z-up (~12,5 cm · base 5,7 × 5,7 cm) con numeri I–IV in rilievo
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleExport3D("stl")}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#556B2F] hover:bg-[#445724] text-[#FFFDF8] text-xs font-medium shadow-xs transition-colors cursor-pointer"
                  >
                    {exportedFormat === "stl" ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {exportedFormat === "stl" ? "STL scaricato" : "Scarica .STL"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleExport3D("obj")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FFFDF8] hover:bg-[#EFE6D5] border border-[#C59B42]/70 text-[#2C261F] text-xs font-medium transition-colors cursor-pointer"
                  >
                    {exportedFormat === "obj" ? (
                      <Check className="w-3.5 h-3.5 text-[#556B2F]" />
                    ) : (
                      <Download className="w-3.5 h-3.5 text-[#8C6D3F]" />
                    )}
                    <span>{exportedFormat === "obj" ? "OBJ scaricato" : ".OBJ"}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between gap-5">
              {/* 4 dedicated face relief plaques */}
              <div className="space-y-2.5">
                {TOTEM_FACES.map((face, idx) => {
                  const active = idx === activeFace;
                  return (
                    <button
                      key={face.id}
                      type="button"
                      onClick={() => setActiveFace(idx)}
                      className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer flex items-center gap-3.5 ${
                        active
                          ? "bg-[#2C261F] text-[#FFFDF8] border-[#C59B42] shadow-md"
                          : "bg-[#FAF5EB]/70 text-[#2C261F] border-[#E3D8C4] hover:border-[#C59B42] hover:bg-[#FFFDF8]"
                      }`}
                    >
                      <span
                        className="font-epigrafe text-sm font-semibold w-8 h-8 rounded-full flex items-center justify-center shrink-0 border border-[#FFFDF8]/30 shadow-xs text-[#FFFDF8]"
                        style={{ backgroundColor: face.accentHex }}
                      >
                        {face.numeral}
                      </span>
                      <span className="font-medium text-sm sm:text-base leading-snug">
                        {face.title}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active face detailed inscription plaque */}
              <div
                className="relative rounded-xl p-6 border-2 bg-[#FAF5EB]"
                style={{ borderColor: `${currentFace.accentHex}88` }}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <p className="font-epigrafe text-[11px] tracking-widest uppercase text-[#8C6D3F]">
                    Incisione · Faccia {currentFace.numeral}
                  </p>
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: currentFace.accentHex }}
                  />
                </div>
                <p className="font-prosa italic text-xl text-[#2C261F] leading-snug mb-3">
                  «{currentFace.inscription}»
                </p>
                <p className="text-sm text-[#5A5043] leading-relaxed">
                  {currentFace.reflection}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Il Libretto su Carta Nera */}
        <section
          id="libretto-section"
          aria-labelledby="libretto-heading"
          className="relative rounded-2xl border border-[#D8CBB4] bg-[#EFE6D5]/75 p-5 sm:p-8 shadow-[0_8px_30px_rgba(44,38,31,0.05)] space-y-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 border-b border-[#D8CBB4] pb-6">
            <div className="max-w-2xl">
              <p className="font-epigrafe text-xs tracking-[0.22em] uppercase text-[#9A5035] font-semibold mb-1.5">
                Manufatto II · Rilegatura giapponese con spago bianco
              </p>
              <h2 id="libretto-heading" className="text-3xl sm:text-4xl font-semibold text-[#2C261F]">
                Il Libretto su Carta Nera
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#5A5043] leading-relaxed">
                Nove tavole cucite a mano su cartoncino nero e tracciate a carboncino bianco.
              </p>
            </div>

            {/* Mode Toggle: Archival Grid vs Page-by-Page Booklet Reader */}
            <div className="inline-flex items-center gap-1.5 bg-[#FFFDF8] border border-[#D8CBB4] rounded-xl p-1.5 self-start lg:self-end">
              <button
                type="button"
                onClick={() => setBookletMode("grid")}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  bookletMode === "grid"
                    ? "bg-[#2C261F] text-[#FFFDF8]"
                    : "text-[#5A5043] hover:bg-[#FAF5EB]"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Tutte le tavole</span>
              </button>
              <button
                type="button"
                onClick={() => setBookletMode("reader")}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  bookletMode === "reader"
                    ? "bg-[#2C261F] text-[#FFFDF8]"
                    : "text-[#5A5043] hover:bg-[#FAF5EB]"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Sfoglia il libretto</span>
              </button>
            </div>
          </div>

          {bookletMode === "reader" ? (
            /* Page-by-Page Physical Booklet Reader View */
            <div className="bg-[#FFFDF8] border border-[#D8CBB4] rounded-2xl p-5 sm:p-8 shadow-sm space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
                <div className="lg:col-span-7">
                  <div className="relative rounded-xl overflow-hidden bg-[#191714] border-2 border-[#3A332B] shadow-xl">
                    {/* Tactile Japanese hemp-twine spine stitches on left edge */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-4 left-2.5 z-10 flex flex-col justify-between"
                    >
                      {[0, 1, 2, 3].map((knot) => (
                        <div key={knot} className="flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#D8C5A0] border border-[#4E3B24]" />
                          <span className="w-3 h-1 rounded-full bg-[#C7B28A]" />
                        </div>
                      ))}
                    </div>

                    <img
                      src={readerPlate.imageSrc}
                      alt={`${readerPlate.title} — ${readerPlate.subtitle}`}
                      referrerPolicy="no-referrer"
                      className="w-full aspect-[4/3] object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPlate(readerPlate);
                        setZoomLevel(1);
                      }}
                      className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFFDF8]/92 hover:bg-[#FFFDF8] text-[#2C261F] text-xs font-medium shadow cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Ingrandisci tavola</span>
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-5">
                  <div>
                    <p className="font-epigrafe text-xs tracking-widest uppercase text-[#9A5035] font-semibold">
                      {readerPlate.subtitle}
                    </p>
                    <h3 className="text-3xl font-semibold text-[#2C261F] mt-1">
                      {readerPlate.id}. {readerPlate.title}
                    </h3>
                  </div>

                  <p className="text-base text-[#5A5043] leading-relaxed">
                    {readerPlate.caption}
                  </p>

                  <div className="p-4 rounded-xl bg-[#FAF5EB] border border-[#E3D8C4] flex items-start gap-3">
                    <Layers className="w-4 h-4 text-[#8C6D3F] mt-0.5 shrink-0" />
                    <p className="text-xs sm:text-sm text-[#6B5F4F] italic leading-relaxed">
                      {readerPlate.detailNote}
                    </p>
                  </div>

                  <div className="pt-2 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setReaderIndex(
                          (readerIndex - 1 + BOOKLET_PLATES.length) % BOOKLET_PLATES.length
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#FAF5EB] hover:bg-[#EFE6D5] border border-[#D8CBB4] text-xs font-medium text-[#2C261F] cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Tavola precedente</span>
                    </button>

                    <span className="font-epigrafe text-xs tabular-nums text-[#6B5F4F]">
                      {readerIndex + 1} / {BOOKLET_PLATES.length}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setReaderIndex((readerIndex + 1) % BOOKLET_PLATES.length)
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#2C261F] hover:bg-[#463C31] text-xs font-medium text-[#FFFDF8] cursor-pointer"
                    >
                      <span>Successiva</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Thumbnail strip across all booklet plates */}
              <div className="grid grid-cols-3 sm:grid-cols-9 gap-2 pt-3 border-t border-[#EFE6D5]">
                {BOOKLET_PLATES.map((plate, idx) => {
                  const active = idx === readerIndex;
                  return (
                    <button
                      key={plate.id}
                      type="button"
                      onClick={() => setReaderIndex(idx)}
                      className={`relative rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                        active
                          ? "border-[#C59B42] ring-2 ring-[#C59B42]/35 scale-[1.03]"
                          : "border-[#D8CBB4] opacity-75 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={plate.imageSrc}
                        alt={plate.title}
                        referrerPolicy="no-referrer"
                        className="w-full aspect-[4/3] object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Archival Specimen Grid View with Japanese Hemp Spine Details */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {BOOKLET_PLATES.map((plate, idx) => (
                <article
                  key={plate.id}
                  className="group bg-[#FFFDF8] border border-[#D8CBB4] hover:border-[#C59B42] rounded-xl overflow-hidden shadow-[0_4px_16px_rgba(44,38,31,0.06)] transition-all duration-200 hover:-translate-y-0.5 flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPlate(plate);
                      setZoomLevel(1);
                    }}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-[#191714] cursor-pointer text-left border-b-2 border-[#C59B42]/45"
                  >
                    {/* Tactile Japanese hemp-twine stitches along the left edge */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-3 left-1.5 z-10 flex flex-col justify-between"
                    >
                      {[0, 1, 2, 3].map((knot) => (
                        <div key={knot} className="flex items-center gap-0.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#D8C5A0]/90" />
                          <span className="w-2 h-0.5 rounded-full bg-[#C7B28A]/90" />
                        </div>
                      ))}
                    </div>

                    <img
                      src={plate.imageSrc}
                      alt={`${plate.title} — ${plate.subtitle}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />

                    <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-[#191714]/80 border border-[#C59B42]/60 font-epigrafe text-[10px] tracking-widest text-[#FAF5EB] tabular-nums">
                      0{idx + 1}
                    </span>

                    <span className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-[#FFFDF8]/92 text-[#2C261F] flex items-center justify-center shadow opacity-90 group-hover:opacity-100">
                      <Maximize2 className="w-4 h-4" />
                    </span>
                  </button>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] font-epigrafe tracking-wider uppercase text-[#9A5035]">
                        {plate.subtitle}
                      </p>
                      <h3 className="text-xl font-semibold text-[#2C261F] mt-1">
                        {plate.id}. {plate.title}
                      </h3>
                      <p className="mt-2 text-xs sm:text-sm text-[#5A5043] leading-relaxed">
                        {plate.caption}
                      </p>
                    </div>

                    <p className="mt-3 pt-3 border-t border-[#EFE6D5] text-[11px] text-[#7B6E5D] italic">
                      {plate.detailNote}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* 3. Chiusura dell'atelier con sigillo artigiano */}
        <section className="relative bg-[#FFFDF8] border-2 border-[#C59B42]/65 rounded-2xl p-8 sm:p-10 text-center max-w-3xl mx-auto shadow-[0_8px_24px_rgba(44,38,31,0.05)]">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#EFE6D5] border border-[#C59B42] text-[#9A5035] mb-3 font-epigrafe text-sm">
            ✦
          </div>
          <p className="font-epigrafe text-xs tracking-[0.22em] uppercase text-[#556B2F] mb-2">
            Oltre lo schermo · Sigillo dell&apos;Atelier
          </p>
          <h3 className="text-2xl sm:text-3xl font-semibold text-[#2C261F] mb-3">
            Un invito a toccare la materia dal vivo
          </h3>
          <p className="font-prosa italic text-xl text-[#5A5043] leading-relaxed">
            La filosofia di Epicuro nasce dai sensi e ritorna alle mani: quando puoi, posa le dita sugli spigoli del totem e sfoglia lentamente la carta nera e lo spago intrecciato del libretto, lasciando che anche il tatto ricordi la quiete del Giardino.
          </p>
        </section>
      </main>

      {/* Fullscreen Zoom Modal for Booklet Plates */}
      {selectedPlate && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedPlate.title}
          className="fixed inset-0 z-[90] bg-[#1E1B18]/92 flex flex-col justify-between p-4 sm:p-6"
        >
          {/* Modal Top Controls */}
          <div className="flex items-center justify-between gap-4 text-[#FAF5EB]">
            <div>
              <p className="font-epigrafe text-xs tracking-widest uppercase text-[#C59B42]">
                {selectedPlate.subtitle}
              </p>
              <h3 className="text-xl sm:text-2xl font-semibold">
                {selectedPlate.id}. {selectedPlate.title}
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Riduci zoom"
                onClick={() => setZoomLevel((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
                className="p-2.5 rounded-lg bg-[#2C261F] hover:bg-[#3D352B] text-[#FAF5EB] border border-[#5A5043] cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs tabular-nums w-10 text-center">
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                type="button"
                aria-label="Aumenta zoom"
                onClick={() => setZoomLevel((z) => Math.min(2.5, Number((z + 0.5).toFixed(1))))}
                className="p-2.5 rounded-lg bg-[#2C261F] hover:bg-[#3D352B] text-[#FAF5EB] border border-[#5A5043] cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>

              <button
                type="button"
                aria-label="Chiudi finestra"
                onClick={() => {
                  setSelectedPlate(null);
                  setZoomLevel(1);
                }}
                className="ml-2 p-2.5 rounded-lg bg-[#C59B42] text-[#2C261F] hover:bg-[#D4AE5A] cursor-pointer font-medium"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Image Viewport */}
          <div className="relative flex-1 my-4 overflow-auto flex items-center justify-center rounded-xl">
            <img
              src={selectedPlate.imageSrc}
              alt={selectedPlate.title}
              referrerPolicy="no-referrer"
              style={{ transform: `scale(${zoomLevel})`, transformOrigin: "center center" }}
              className="max-h-[70vh] w-auto object-contain rounded-lg transition-transform duration-200 shadow-2xl"
            />
          </div>

          {/* Bottom caption & Prev/Next */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[#FAF5EB] border-t border-[#3D352B] pt-4">
            <p className="text-sm text-[#EFE6D5] max-w-2xl text-center sm:text-left">
              {selectedPlate.caption}
            </p>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const idx = BOOKLET_PLATES.findIndex((p) => p.id === selectedPlate.id);
                  setSelectedPlate(
                    BOOKLET_PLATES[(idx - 1 + BOOKLET_PLATES.length) % BOOKLET_PLATES.length]
                  );
                  setZoomLevel(1);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2C261F] hover:bg-[#3D352B] border border-[#5A5043] text-xs cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Precedente</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const idx = BOOKLET_PLATES.findIndex((p) => p.id === selectedPlate.id);
                  setSelectedPlate(BOOKLET_PLATES[(idx + 1) % BOOKLET_PLATES.length]);
                  setZoomLevel(1);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2C261F] hover:bg-[#3D352B] border border-[#5A5043] text-xs cursor-pointer"
              >
                <span>Successiva</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <PlaceFooterNav currentPlaceId={place.id} />
    </div>
  );
};
