import React from "react";
import { useGarden } from "../context/GardenContext";

export const TransitionCurtain: React.FC = () => {
  const { curtainPhase } = useGarden();

  if (curtainPhase === "idle") return null;

  const isUp = curtainPhase === "entering" || curtainPhase === "holding";

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[100] pointer-events-none overflow-hidden"
    >
      <div
        className="w-full h-full bg-[#EFE6D5] border-t-4 border-[#C59B42] shadow-[0_-24px_60px_rgba(44,38,31,0.28)] flex flex-col items-center justify-center relative transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transform: isUp ? "translateY(0%)" : "translateY(105%)",
        }}
      >
        {/* Decorative olive leaf silhouettes along top edge */}
        <svg
          viewBox="0 0 1200 140"
          preserveAspectRatio="none"
          className="absolute top-0 left-0 w-full h-24 sm:h-32 text-[#556B2F]/18 pointer-events-none"
          fill="currentColor"
        >
          <path d="M60,20 Q95,55 130,22 Q95,-5 60,20 Z" />
          <path d="M135,38 Q165,78 205,46 Q172,18 135,38 Z" />
          <path d="M240,18 Q285,54 322,22 Q280,-8 240,18 Z" />
          <path d="M380,45 Q422,82 460,48 Q420,18 380,45 Z" />
          <path d="M520,22 Q565,58 605,24 Q562,-6 520,22 Z" />
          <path d="M675,42 Q718,80 756,46 Q714,14 675,42 Z" />
          <path d="M820,20 Q868,55 908,22 Q864,-8 820,20 Z" />
          <path d="M965,44 Q1008,82 1046,48 Q1004,16 965,44 Z" />
          <path d="M1085,20 Q1132,54 1170,22 Q1128,-6 1085,20 Z" />
        </svg>

        {/* Central olive branch emblem + handwritten phrase */}
        <div className="flex flex-col items-center gap-4 px-6 text-center">
          <svg
            viewBox="0 0 120 48"
            className="w-28 h-12 text-[#556B2F]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          >
            <path d="M12,34 Q60,18 108,26" />
            <path d="M32,27 C24,14 38,8 44,23" fill="currentColor" fillOpacity="0.22" />
            <path d="M56,22 C49,9 64,5 68,20" fill="currentColor" fillOpacity="0.22" />
            <path d="M82,22 C77,10 92,8 94,23" fill="currentColor" fillOpacity="0.22" />
            <path d="M44,26 C38,38 52,42 56,25" fill="currentColor" fillOpacity="0.16" />
            <path d="M70,23 C67,36 81,38 83,24" fill="currentColor" fillOpacity="0.16" />
          </svg>
          <p className="font-mano text-4xl sm:text-5xl text-[#2C261F] tracking-wide">
            poco più in là…
          </p>
        </div>

        {/* Bottom olive silhouettes */}
        <svg
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 w-full h-20 sm:h-28 text-[#556B2F]/14 pointer-events-none"
          fill="currentColor"
        >
          <path d="M90,90 Q135,52 175,86 Q132,115 90,90 Z" />
          <path d="M295,72 Q340,34 380,68 Q336,98 295,72 Z" />
          <path d="M510,92 Q556,55 594,88 Q552,116 510,92 Z" />
          <path d="M745,76 Q790,38 830,72 Q786,102 745,76 Z" />
          <path d="M980,88 Q1025,52 1065,85 Q1022,112 980,88 Z" />
        </svg>
      </div>
    </div>
  );
};
