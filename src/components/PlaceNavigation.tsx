import React from "react";
import { ArrowLeft, ArrowRight, Eye, Map } from "lucide-react";
import { GardenPlace, GARDEN_PLACES } from "../data/gardenPlaces";
import { useGarden } from "../context/GardenContext";

interface PlaceHeaderProps {
  place: GardenPlace;
  onReplayThreshold?: () => void;
}

export const PlaceHeader: React.FC<PlaceHeaderProps> = ({ place, onReplayThreshold }) => {
  return (
    <div className="border-b border-[#E3D8C4] bg-[#FFFDF8]/70">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-epigrafe text-xs tracking-[0.2em] uppercase text-[#5A5043] mb-2">
            {place.orderLabel} · {place.theme}
          </p>
          <h1 className="text-4xl sm:text-5xl font-semibold text-[#2C261F] tracking-tight">
            {place.title}
          </h1>
          <p className="mt-3 text-base sm:text-lg text-[#5A5043] max-w-2xl leading-relaxed">
            {place.description}
          </p>
        </div>

        {onReplayThreshold && (
          <button
            type="button"
            onClick={onReplayThreshold}
            className="self-start sm:self-end inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#5A5043] hover:text-[#2C261F] bg-[#FAF5EB] hover:bg-[#EFE6D5] border border-[#DDD0B8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Rivedi la soglia</span>
          </button>
        )}
      </div>
    </div>
  );
};

export const PlaceFooterNav: React.FC<{ currentPlaceId: GardenPlace["id"] }> = ({
  currentPlaceId,
}) => {
  const { navigateWithCurtain, setGateOpen } = useGarden();
  const idx = GARDEN_PLACES.findIndex((p) => p.id === currentPlaceId);
  const prev = idx > 0 ? GARDEN_PLACES[idx - 1] : null;
  const next = idx >= 0 && idx < GARDEN_PLACES.length - 1 ? GARDEN_PLACES[idx + 1] : null;

  return (
    <footer className="border-t border-[#E3D8C4] bg-[#FFFDF8]/80 mt-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="w-full sm:w-auto flex justify-start">
          {prev ? (
            <button
              type="button"
              onClick={() => navigateWithCurtain(prev.route)}
              className="inline-flex items-center gap-2.5 text-sm font-medium text-[#5A5043] hover:text-[#2C261F] transition-colors cursor-pointer py-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Indietro: {prev.title}</span>
            </button>
          ) : (
            <span />
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            setGateOpen(true);
            navigateWithCurtain("/");
          }}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#5A5043] hover:text-[#2C261F] border border-[#DDD0B8] rounded-lg bg-[#FAF5EB] hover:bg-[#EFE6D5] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Map className="w-3.5 h-3.5" />
          <span>Torna alla mappa</span>
        </button>

        <div className="w-full sm:w-auto flex justify-end">
          {next ? (
            <button
              type="button"
              onClick={() => navigateWithCurtain(next.route)}
              className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-lg bg-[#556B2F] hover:bg-[#445724] text-[#FFFDF8] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Prosegui: {next.title}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <span />
          )}
        </div>
      </div>
    </footer>
  );
};
