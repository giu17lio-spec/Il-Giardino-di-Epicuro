import React from "react";
import { Check, Compass, DoorClosed, ArrowRight } from "lucide-react";
import { GARDEN_MAP_IMAGE, GARDEN_PLACES } from "../data/gardenPlaces";
import { useGarden } from "../context/GardenContext";

interface GardenMapProps {
  onCloseGate: () => void;
}

export const GardenMap: React.FC<GardenMapProps> = ({ onCloseGate }) => {
  const { visitedPlaces, navigateWithCurtain } = useGarden();

  const visitedCount = GARDEN_PLACES.filter((p) => visitedPlaces.includes(p.route)).length;
  const nextUnvisited = GARDEN_PLACES.find((p) => !visitedPlaces.includes(p.route)) || GARDEN_PLACES[0];

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-28">
      {/* Warm welcome header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <p className="font-epigrafe text-xs tracking-[0.2em] uppercase text-[#556B2F] mb-2">
            Mappa panoramica del Giardino · {visitedCount} su {GARDEN_PLACES.length} tappe esplorate
          </p>
          <h1 className="text-4xl sm:text-5xl font-semibold text-[#2C261F] tracking-tight">
            Cammina tra le radure di Atene
          </h1>
          <p className="mt-2.5 text-base sm:text-lg text-[#5A5043] max-w-2xl leading-relaxed">
            Segui il sentiero dalla fonte fino all&apos;atelier degli oggetti, oppure scegli liberamente dove sostare.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => navigateWithCurtain(nextUnvisited.route)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#556B2F] hover:bg-[#445724] text-[#FFFDF8] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[44px]"
          >
            <Compass className="w-4 h-4" />
            <span>
              {visitedCount === 0 ? "Inizia da La Fonte" : `Continua: ${nextUnvisited.title}`}
            </span>
          </button>

          <button
            type="button"
            onClick={onCloseGate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#FFFDF8] hover:bg-[#EFE6D5] text-[#5A5043] hover:text-[#2C261F] border border-[#DDD0B8] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[44px]"
          >
            <DoorClosed className="w-4 h-4" />
            <span>Richiudi il cancello</span>
          </button>
        </div>
      </div>

      {/* Panoramic Illustrated Map */}
      <section aria-label="Mappa illustrata interattiva del Giardino" className="mb-12">
        <div className="relative rounded-2xl overflow-hidden border border-[#D8CBB4] bg-[#EFE6D5] shadow-[0_14px_40px_rgba(44,38,31,0.09)]">
          <div className="relative aspect-[16/9] w-full min-h-[340px]">
            <img
              src={GARDEN_MAP_IMAGE}
              alt="Mappa panoramica illustrata del Giardino di Epicuro"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />

            {/* Soft sunlit vignette for legibility */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#2C261F]/25 via-transparent to-[#FAF5EB]/10 pointer-events-none" />

            {/* Natural dotted trail connecting the 5 places and atelier */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              <path
                d="M 16 70 Q 22 56, 31 45 T 54 63 T 79 54 Q 76 38, 67 25 Q 78 21, 88 22"
                fill="none"
                stroke="#FFFDF8"
                strokeWidth="0.7"
                strokeDasharray="1.5 1.3"
                strokeLinecap="round"
                opacity="0.88"
              />
            </svg>

            {/* Interactive place markers */}
            {GARDEN_PLACES.map((place, index) => {
              const visited = visitedPlaces.includes(place.route);
              return (
                <button
                  key={place.id}
                  type="button"
                  onClick={() => navigateWithCurtain(place.route)}
                  style={{ left: `${place.mapX}%`, top: `${place.mapY}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center cursor-pointer focus:outline-none"
                >
                  <span
                    className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center border-2 shadow-lg transition-transform duration-200 group-hover:scale-110 ${
                      visited
                        ? "bg-[#556B2F] border-[#FFFDF8] text-[#FFFDF8]"
                        : "bg-[#FFFDF8] border-[#C59B42] text-[#2C261F]"
                    }`}
                  >
                    {visited ? (
                      <Check className="w-4 h-4 sm:w-5 sm:h-5" />
                    ) : (
                      <span className="font-epigrafe text-xs sm:text-sm font-semibold tabular-nums">
                        {index + 1}
                      </span>
                    )}
                  </span>

                  <span className="mt-1.5 px-2.5 py-0.5 rounded bg-[#FFFDF8]/95 border border-[#D8CBB4] text-[#2C261F] text-[11px] sm:text-xs font-medium shadow-sm whitespace-nowrap group-hover:bg-[#2C261F] group-hover:text-[#FFFDF8] transition-colors">
                    {place.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Editorial directory of the 5 garden clearings + featured Atelier showcase */}
      <section aria-label="Elenco dei luoghi del Giardino" className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {GARDEN_PLACES.filter((p) => p.id !== "oggetti").map((place) => {
            const visited = visitedPlaces.includes(place.route);
            return (
              <button
                key={place.id}
                type="button"
                onClick={() => navigateWithCurtain(place.route)}
                className="text-left group bg-[#FFFDF8] hover:bg-[#FFFDF8] border border-[#E3D8C4] hover:border-[#C59B42] rounded-xl p-6 transition-all duration-200 hover:-translate-y-0.5 shadow-[0_2px_12px_rgba(44,38,31,0.04)] flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 text-xs text-[#6B5F4F] mb-2">
                    <span className="font-epigrafe tracking-wider uppercase">{place.orderLabel}</span>
                    {visited && (
                      <span className="inline-flex items-center gap-1 text-[#556B2F] font-medium">
                        <Check className="w-3.5 h-3.5" />
                        Visitato
                      </span>
                    )}
                  </div>

                  <h2 className="text-2xl font-semibold text-[#2C261F] group-hover:text-[#556B2F] transition-colors">
                    {place.title}
                  </h2>

                  <p className="text-xs font-medium text-[#8C6D3F] mt-0.5 mb-3">
                    {place.theme}
                  </p>

                  <p className="text-sm text-[#5A5043] leading-relaxed">
                    {place.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#EFE6D5] flex items-center justify-between text-sm font-medium text-[#556B2F]">
                  <span>Entra nel luogo</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Featured Atelier Card for Gli Oggetti del Giardino */}
        {(() => {
          const oggetti = GARDEN_PLACES.find((p) => p.id === "oggetti");
          if (!oggetti) return null;
          const visited = visitedPlaces.includes(oggetti.route);
          return (
            <button
              type="button"
              onClick={() => navigateWithCurtain(oggetti.route)}
              className="w-full text-left group relative overflow-hidden rounded-2xl border-2 border-[#C59B42]/70 bg-gradient-to-br from-[#EFE6D5] via-[#FAF5EB] to-[#EBDDC4] p-5 sm:p-7 shadow-[0_10px_30px_rgba(44,38,31,0.08)] hover:shadow-[0_16px_38px_rgba(44,38,31,0.12)] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-4 lg:col-span-3">
                  <div className="relative aspect-[3/2] rounded-xl overflow-hidden border border-[#C59B42]/70 shadow-sm bg-[#EFE6D5]">
                    {oggetti.thresholdImage && (
                      <img
                        src={oggetti.thresholdImage}
                        alt={oggetti.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                  </div>
                </div>

                <div className="md:col-span-8 lg:col-span-9 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-1.5">
                      <span className="font-epigrafe tracking-[0.22em] uppercase text-[#8C6D3F] font-semibold">
                        Stanza dei Manufatti · {oggetti.orderLabel}
                      </span>
                      {visited && (
                        <span className="inline-flex items-center gap-1 text-[#556B2F] font-medium">
                          <Check className="w-3.5 h-3.5" />
                          Visitato
                        </span>
                      )}
                    </div>

                    <h2 className="text-3xl font-semibold text-[#2C261F] group-hover:text-[#9A5035] transition-colors">
                      {oggetti.title}
                    </h2>
                    <p className="text-sm font-medium text-[#9A5035] mt-0.5">
                      {oggetti.theme}
                    </p>
                    <p className="mt-2.5 text-sm sm:text-base text-[#5A5043] leading-relaxed max-w-2xl">
                      {oggetti.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#C59B42]/35 flex flex-wrap items-center justify-between gap-3">
                    <span className="font-epigrafe text-[11px] tracking-widest uppercase text-[#6B5F4F]">
                      Pietra · Terracotta · Ottone · Carta nera &amp; spago
                    </span>
                    <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#C66B49] group-hover:bg-[#AD5737] text-[#FFFDF8] text-xs sm:text-sm font-medium transition-colors">
                      <span>{oggetti.thresholdAction}</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </div>
            </button>
          );
        })()}
      </section>
    </main>
  );
};
