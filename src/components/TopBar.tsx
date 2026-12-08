import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useGarden } from "../context/GardenContext";
import { GARDEN_PLACES } from "../data/gardenPlaces";

export const TopBar: React.FC = () => {
  const { pathname } = useLocation();
  const { navigateWithCurtain, setGateOpen } = useGarden();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleReturnToGate = () => {
    setMobileOpen(false);
    setGateOpen(false);
    if (pathname !== "/") {
      navigateWithCurtain("/");
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleNav = (to: string) => {
    setMobileOpen(false);
    if (to === "/") {
      setGateOpen(true);
    }
    navigateWithCurtain(to);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFFDF8]/95 border-b border-[#E3D8C4]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark -> returns to the Garden Entrance Gate */}
        <button
          type="button"
          onClick={handleReturnToGate}
          title="Torna al cancello d'ingresso del Giardino"
          className="font-epigrafe text-base sm:text-lg font-semibold tracking-wider text-[#2C261F] hover:text-[#556B2F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Il Giardino
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Percorso del Giardino"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#5A5043]"
        >
          <button
            type="button"
            onClick={() => handleNav("/")}
            className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer pb-0.5 ${
              pathname === "/"
                ? "text-[#2C261F] border-b border-[#556B2F]"
                : "hover:text-[#2C261F]"
            }`}
          >
            Mappa
          </button>
          {GARDEN_PLACES.map((place) => {
            const active = pathname === place.route;
            return (
              <button
                key={place.id}
                type="button"
                onClick={() => handleNav(place.route)}
                className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer pb-0.5 ${
                  active
                    ? "text-[#2C261F] border-b border-[#556B2F]"
                    : "hover:text-[#2C261F]"
                }`}
              >
                {place.shortTitle}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav("/dialoghi")}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              pathname.startsWith("/dialoghi")
                ? "bg-[#556B2F] text-[#FFFDF8]"
                : "bg-[#2C261F] text-[#FFFDF8] hover:bg-[#556B2F]"
            }`}
          >
            Parla con Epicuro
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? "Chiudi menu" : "Apri menu"}
            aria-expanded={mobileOpen}
            className="lg:hidden p-2 rounded-lg text-[#2C261F] hover:bg-[#EFE6D5] transition-colors cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Menu mobile del Giardino"
          className="lg:hidden border-t border-[#E3D8C4] bg-[#FFFDF8] px-4 py-4 space-y-1"
        >
          <button
            type="button"
            onClick={handleReturnToGate}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#556B2F] hover:bg-[#FAF5EB] transition-colors cursor-pointer"
          >
            Cancello d&apos;ingresso
          </button>
          <button
            type="button"
            onClick={() => handleNav("/")}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              pathname === "/"
                ? "bg-[#EFE6D5] text-[#2C261F]"
                : "text-[#5A5043] hover:bg-[#FAF5EB]"
            }`}
          >
            Mappa panoramica
          </button>
          {GARDEN_PLACES.map((place) => {
            const active = pathname === place.route;
            return (
              <button
                key={place.id}
                type="button"
                onClick={() => handleNav(place.route)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between transition-colors cursor-pointer ${
                  active
                    ? "bg-[#EFE6D5] text-[#2C261F]"
                    : "text-[#5A5043] hover:bg-[#FAF5EB]"
                }`}
              >
                <span>{place.title}</span>
                <span className="text-xs text-[#8C7F6E]">{place.orderLabel}</span>
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
};
