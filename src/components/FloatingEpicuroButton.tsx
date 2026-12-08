import React from "react";
import { useLocation } from "react-router-dom";
import { useGarden } from "../context/GardenContext";

export const FloatingEpicuroButton: React.FC = () => {
  const { pathname } = useLocation();
  const { navigateWithCurtain } = useGarden();

  if (pathname.startsWith("/dialoghi")) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => navigateWithCurtain("/dialoghi")}
      aria-label="Una parola con me? Parla con Epicuro"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 group flex items-center gap-3 pl-2 pr-4 py-2 rounded-full bg-[#FFFDF8]/95 border border-[#C59B42]/70 shadow-[0_8px_28px_rgba(44,38,31,0.18)] hover:shadow-[0_12px_34px_rgba(44,38,31,0.24)] transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
    >
      {/* Stylized classical profile of Epicuro */}
      <span className="w-11 h-11 rounded-full bg-[#EFE6D5] border border-[#C59B42]/60 flex items-center justify-center shrink-0 overflow-hidden">
        <svg
          viewBox="0 0 48 48"
          className="w-9 h-9 text-[#2C261F]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Classical bearded philosopher profile */}
          <path
            d="M21 11 C15 11 12 16 13 22 C13 24 14 25 14 27 L14 31 C14 35 18 39 23 39 C27 39 29 36 30 33"
            fill="#C59B42"
            fillOpacity="0.16"
          />
          <path d="M21 11 C26 11 30 14 31 18 C32 20 34 22 33 24 C32 25 31 25 31 26 C32 27 31 28 30 29 C31 31 29 35 25 38 C21 40 16 37 15 32" />
          <path d="M18 14 C15 15 13 18 13 22 C13 25 14 28 16 30" />
          {/* Beard & hair texture lines */}
          <path d="M27 29 C26 33 23 35 20 35" />
          <path d="M24 18 L27 18" />
          <path d="M19 39 L17 43 M28 38 L30 43" />
        </svg>
      </span>

      <span className="text-left leading-tight">
        <span className="block font-mano text-base sm:text-lg text-[#556B2F] -mb-0.5">
          Una parola con me?
        </span>
        <span className="block font-epigrafe text-[10px] sm:text-[11px] font-semibold tracking-wider text-[#2C261F]">
          PARLA CON EPICURO
        </span>
      </span>
    </button>
  );
};
