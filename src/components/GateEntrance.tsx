import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { GARDEN_MAP_IMAGE } from "../data/gardenPlaces";

interface GateEntranceProps {
  isOpen: boolean;
  onOpen: () => void;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export const GateEntrance: React.FC<GateEntranceProps> = ({ isOpen, onOpen }) => {
  const [progress, setProgress] = useState(isOpen ? 1 : 0);
  const [visible, setVisible] = useState(!isOpen);

  const progressRef = useRef(isOpen ? 1 : 0);
  const animRafRef = useRef<number | null>(null);
  const draggingRef = useRef(false);
  const dragStartYRef = useRef(0);
  const dragBaseProgressRef = useRef(0);
  const wheelAccumRef = useRef(0);
  const autoCompletingRef = useRef(false);
  const prevIsOpenRef = useRef(isOpen);

  const stopAnim = useCallback(() => {
    if (animRafRef.current !== null) {
      cancelAnimationFrame(animRafRef.current);
      animRafRef.current = null;
    }
  }, []);

  const animateProgressTo = useCallback(
    (target: number, durationMs: number, onComplete?: () => void) => {
      stopAnim();
      const startVal = progressRef.current;
      const startTime = performance.now();

      const step = (now: number) => {
        const t = Math.min(1, (now - startTime) / durationMs);
        const eased = easeInOutCubic(t);
        const next = startVal + (target - startVal) * eased;
        progressRef.current = next;
        setProgress(next);

        if (t < 1) {
          animRafRef.current = requestAnimationFrame(step);
        } else {
          animRafRef.current = null;
          autoCompletingRef.current = false;
          onComplete?.();
        }
      };

      animRafRef.current = requestAnimationFrame(step);
    },
    [stopAnim]
  );

  useEffect(() => {
    const wasOpen = prevIsOpenRef.current;
    prevIsOpenRef.current = isOpen;

    if (!isOpen && wasOpen) {
      autoCompletingRef.current = false;
      wheelAccumRef.current = 0;
      progressRef.current = 1;
      setProgress(1);
      setVisible(true);
      animateProgressTo(0, 1500);
    } else if (!isOpen && !wasOpen) {
      progressRef.current = 0;
      setProgress(0);
      setVisible(true);
    } else if (isOpen && !wasOpen) {
      setVisible(false);
    }
  }, [isOpen, animateProgressTo]);

  useEffect(() => {
    return () => stopAnim();
  }, [stopAnim]);

  const completeOpen = useCallback(() => {
    if (autoCompletingRef.current || isOpen) return;
    autoCompletingRef.current = true;
    animateProgressTo(1, 2200, () => {
      setVisible(false);
      onOpen();
    });
  }, [animateProgressTo, isOpen, onOpen]);

  const handleWheel = (e: React.WheelEvent) => {
    if (isOpen || autoCompletingRef.current) return;
    const magnitude = Math.abs(e.deltaY) + Math.abs(e.deltaX) * 0.4;
    if (magnitude < 2) return;

    wheelAccumRef.current = Math.min(0.4, wheelAccumRef.current + magnitude / 300);
    const next = wheelAccumRef.current;
    progressRef.current = next;
    setProgress(next);

    if (next >= 0.16) {
      completeOpen();
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (isOpen || autoCompletingRef.current) return;
    if ((e.target as HTMLElement).closest("button")) return;
    draggingRef.current = true;
    dragStartYRef.current = e.clientY;
    dragBaseProgressRef.current = progressRef.current;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current || isOpen || autoCompletingRef.current) return;
    const dy = dragStartYRef.current - e.clientY;
    const delta = Math.max(0, dy) / 240;
    const next = Math.min(0.4, dragBaseProgressRef.current + delta);
    progressRef.current = next;
    setProgress(next);

    if (next >= 0.16) {
      draggingRef.current = false;
      completeOpen();
    }
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (!autoCompletingRef.current && progressRef.current < 0.16) {
      wheelAccumRef.current = 0;
      animateProgressTo(0, 420);
    }
  };

  if (!visible) return null;

  const doorPhase = Math.min(1, progress / 0.78);
  const revealPhase = Math.max(0, (progress - 0.78) / 0.22);

  const doorAngle = doorPhase * 108;
  const overlayOpacity = 1 - easeInOutCubic(revealPhase);
  const plaqueOpacity = Math.max(0, 1 - progress * 4.5);

  return (
    <div
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="fixed inset-0 z-50 overflow-hidden select-none touch-none bg-[#EFE6D5]"
      style={{
        opacity: overlayOpacity,
        pointerEvents: revealPhase > 0.75 ? "none" : "auto",
      }}
    >
      {/* Minimal, calm Mediterranean Garden Wall & Arched Wooden Gate */}
      <div className="relative w-full h-full flex items-center justify-center px-4 py-6 sm:px-8 sm:py-8">
        {/* Solid warm lime-plaster & subtle tufo ashlar wall around the archway */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundColor: "#EFE6D5",
            backgroundImage:
              "linear-gradient(to bottom, rgba(250,245,235,0.55), rgba(232,219,196,0.82)), repeating-linear-gradient(0deg, transparent 0px, transparent 63px, rgba(182,163,132,0.2) 64px)",
          }}
        />

        {/* Delicate olive & laurel branches framing the top of the stone arch */}
        <svg
          viewBox="0 0 240 120"
          className="hidden sm:block absolute top-5 left-6 md:left-14 w-48 md:w-60 h-28 text-[#556B2F] pointer-events-none opacity-85"
          fill="none"
        >
          <path
            d="M8,18 Q95,38 210,16"
            stroke="#5D6B3C"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M42,26 Q72,62 114,76"
            stroke="#6B7A46"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <ellipse cx="46" cy="20" rx="11" ry="4.2" transform="rotate(-18 46 20)" fill="#556B2F" fillOpacity="0.72" />
          <ellipse cx="82" cy="24" rx="11" ry="4" transform="rotate(14 82 24)" fill="#6C8043" fillOpacity="0.68" />
          <ellipse cx="122" cy="18" rx="12" ry="4.3" transform="rotate(-12 122 18)" fill="#556B2F" fillOpacity="0.75" />
          <ellipse cx="164" cy="22" rx="10" ry="3.8" transform="rotate(18 164 22)" fill="#7A8E4B" fillOpacity="0.65" />
          <ellipse cx="76" cy="54" rx="9.5" ry="3.8" transform="rotate(34 76 54)" fill="#556B2F" fillOpacity="0.62" />
          <ellipse cx="102" cy="68" rx="10" ry="3.8" transform="rotate(16 102 68)" fill="#6C8043" fillOpacity="0.6" />
          <circle cx="142" cy="24" r="2.6" fill="#C59B42" fillOpacity="0.55" />
          <circle cx="58" cy="36" r="2.2" fill="#FAF5EB" fillOpacity="0.85" />
        </svg>

        <svg
          viewBox="0 0 240 120"
          className="hidden sm:block absolute top-5 right-6 md:right-14 w-48 md:w-60 h-28 text-[#556B2F] scale-x-[-1] pointer-events-none opacity-85"
          fill="none"
        >
          <path
            d="M8,18 Q95,38 210,16"
            stroke="#5D6B3C"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M42,26 Q72,62 114,76"
            stroke="#6B7A46"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <ellipse cx="46" cy="20" rx="11" ry="4.2" transform="rotate(-18 46 20)" fill="#556B2F" fillOpacity="0.72" />
          <ellipse cx="82" cy="24" rx="11" ry="4" transform="rotate(14 82 24)" fill="#6C8043" fillOpacity="0.68" />
          <ellipse cx="122" cy="18" rx="12" ry="4.3" transform="rotate(-12 122 18)" fill="#556B2F" fillOpacity="0.75" />
          <ellipse cx="164" cy="22" rx="10" ry="3.8" transform="rotate(18 164 22)" fill="#7A8E4B" fillOpacity="0.65" />
          <ellipse cx="76" cy="54" rx="9.5" ry="3.8" transform="rotate(34 76 54)" fill="#556B2F" fillOpacity="0.62" />
          <ellipse cx="102" cy="68" rx="10" ry="3.8" transform="rotate(16 102 68)" fill="#6C8043" fillOpacity="0.6" />
          <circle cx="142" cy="24" r="2.6" fill="#C59B42" fillOpacity="0.55" />
          <circle cx="58" cy="36" r="2.2" fill="#FAF5EB" fillOpacity="0.85" />
        </svg>

        {/* Architectural Arched Portal Frame + Threshold Step */}
        <div className="relative w-full max-w-[780px] h-[84vh] max-h-[730px] flex flex-col items-center">
          {/* Carved Keystone at the crown of the arch */}
          <div
            className="hidden sm:flex absolute -top-2 left-1/2 -translate-x-1/2 z-20 w-10 h-11 bg-[#E4D7BE] border border-[#BFA984] shadow-sm items-center justify-center rounded-b-sm pointer-events-none"
            style={{
              clipPath: "polygon(8% 0%, 92% 0%, 78% 100%, 22% 100%)",
            }}
          >
            <span className="w-1.5 h-3.5 rounded-full border border-[#B89A58]/60" />
          </div>

          {/* Outer Limestone Molding Ring */}
          <div
            className="relative w-full flex-1 flex rounded-t-[190px] sm:rounded-t-[270px] border-[10px] sm:border-[14px] border-[#DFD2B8] ring-1 ring-[#BFA984]/60 shadow-[0_26px_70px_rgba(44,38,31,0.22),inset_0_0_0_2px_rgba(120,96,68,0.28)] overflow-hidden bg-[#EFE6D5]"
            style={{ perspective: "1850px" }}
          >
            {/* Sunlit Garden Vista revealed strictly inside the open arched doorway */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <img
                src={GARDEN_MAP_IMAGE}
                alt="Vista sul Giardino di Epicuro"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0 bg-[#FAF5EB]"
                style={{ opacity: Math.max(0.08, 0.28 - doorPhase * 0.2) }}
              />
            </div>

            {/* Subtle warm sunlit shimmer through center gap as doors begin to part */}
            <div
              className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-24 bg-gradient-to-r from-transparent via-[#FFFDF8]/75 to-transparent pointer-events-none"
              style={{ opacity: Math.min(1, doorPhase * 2.2) * (1 - revealPhase) }}
            />

            {/* LEFT WOODEN DOOR LEAF */}
            <div
              className="relative w-1/2 h-full origin-left border-r border-[#462F1D] shadow-[inset_-8px_0_18px_rgba(24,14,6,0.25)]"
              style={{
                transform: `rotateY(-${doorAngle}deg)`,
                background:
                  "repeating-linear-gradient(90deg, #745034 0px, #745034 62px, #5A3B22 63px, #815B3D 65px, #745034 126px)",
              }}
            >
              {/* Soft natural wood grain & vertical lighting */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  backgroundImage:
                    "linear-gradient(180deg, rgba(162,118,80,0.24) 0%, rgba(116,80,52,0) 45%, rgba(48,30,16,0.34) 100%)",
                }}
              />

              {/* Upper Slatted Garden Spy-Window (shows light through the wood slats) */}
              <div className="hidden sm:flex absolute top-[14%] right-[14%] w-[44%] h-[13%] rounded-t-full border-2 border-[#4B311C] bg-[#3C2515]/85 p-1.5 flex-col justify-between shadow-[inset_0_2px_6px_rgba(0,0,0,0.45)]">
                {[0, 1, 2].map((slat) => (
                  <div
                    key={slat}
                    className="w-full h-1.5 rounded-full bg-gradient-to-r from-[#EFE6D5]/75 via-[#FFFDF8]/90 to-[#EFE6D5]/75 opacity-80"
                  />
                ))}
              </div>

              {/* Carved Recessed Lower Wood Panel (Specchiatura) */}
              <div className="hidden sm:block absolute bottom-[12%] left-[18%] right-[14%] h-[28%] rounded-sm border border-[#4D321D]/80 shadow-[inset_2px_2px_6px_rgba(28,16,8,0.45),1px_1px_0_rgba(182,138,98,0.28)] bg-[#6C492E]/45">
                <div className="absolute inset-2.5 border border-[#8D6443]/35 rounded-xs" />
              </div>

              {/* Wrought Bronze Hinge Straps with Antique Gold Studs */}
              {[24, 78].map((topPct) => (
                <div
                  key={topPct}
                  className="absolute left-0 w-[68%] h-4 sm:h-5 bg-[#3A2E25]/92 border-y border-[#C59B42]/40 rounded-r-full flex items-center justify-between pl-3 pr-4 shadow-sm"
                  style={{ top: `${topPct}%` }}
                >
                  {[0, 1, 2].map((stud) => (
                    <span
                      key={stud}
                      className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#C59B42] border border-[#3B2616] shadow-xs"
                    />
                  ))}
                </div>
              ))}

              {/* Central Wooden Astragal Strip along meeting edge */}
              <div className="absolute inset-y-0 right-0 w-2 sm:w-2.5 bg-gradient-to-r from-[#5A3B22] to-[#422B18] border-l border-[#8E6542]/45" />

              {/* Left Brass Ring Handle & Rosette flanking the central plaque */}
              <div className="absolute right-3 sm:right-[152px] top-[52%] -translate-y-1/2 flex flex-col items-center">
                <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#B78D38] border-2 border-[#4A3420] flex items-center justify-center shadow-sm z-10">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FAF5EB]/70" />
                </div>
                <div className="w-9 h-9 sm:w-11 sm:h-11 -mt-2.5 rounded-full border-[3.5px] sm:border-[4px] border-[#C59B42] shadow-[0_3px_8px_rgba(24,14,6,0.45)]" />
              </div>
            </div>

            {/* RIGHT WOODEN DOOR LEAF */}
            <div
              className="relative w-1/2 h-full origin-right border-l border-[#462F1D] shadow-[inset_8px_0_18px_rgba(24,14,6,0.25)]"
              style={{
                transform: `rotateY(${doorAngle}deg)`,
                background:
                  "repeating-linear-gradient(90deg, #745034 0px, #745034 62px, #5A3B22 63px, #815B3D 65px, #745034 126px)",
              }}
            >
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  backgroundImage:
                    "linear-gradient(180deg, rgba(162,118,80,0.24) 0%, rgba(116,80,52,0) 45%, rgba(48,30,16,0.34) 100%)",
                }}
              />

              {/* Upper Slatted Garden Spy-Window */}
              <div className="hidden sm:flex absolute top-[14%] left-[14%] w-[44%] h-[13%] rounded-t-full border-2 border-[#4B311C] bg-[#3C2515]/85 p-1.5 flex-col justify-between shadow-[inset_0_2px_6px_rgba(0,0,0,0.45)]">
                {[0, 1, 2].map((slat) => (
                  <div
                    key={slat}
                    className="w-full h-1.5 rounded-full bg-gradient-to-r from-[#EFE6D5]/75 via-[#FFFDF8]/90 to-[#EFE6D5]/75 opacity-80"
                  />
                ))}
              </div>

              {/* Carved Recessed Lower Wood Panel */}
              <div className="hidden sm:block absolute bottom-[12%] right-[18%] left-[14%] h-[28%] rounded-sm border border-[#4D321D]/80 shadow-[inset_2px_2px_6px_rgba(28,16,8,0.45),1px_1px_0_rgba(182,138,98,0.28)] bg-[#6C492E]/45">
                <div className="absolute inset-2.5 border border-[#8D6443]/35 rounded-xs" />
              </div>

              {/* Wrought Bronze Hinge Straps */}
              {[24, 78].map((topPct) => (
                <div
                  key={topPct}
                  className="absolute right-0 w-[68%] h-4 sm:h-5 bg-[#3A2E25]/92 border-y border-[#C59B42]/40 rounded-l-full flex items-center justify-between pr-3 pl-4 shadow-sm"
                  style={{ top: `${topPct}%` }}
                >
                  {[0, 1, 2].map((stud) => (
                    <span
                      key={stud}
                      className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#C59B42] border border-[#3B2616] shadow-xs"
                    />
                  ))}
                </div>
              ))}

              {/* Right Brass Ring Handle & Rosette flanking the central plaque */}
              <div className="absolute left-3 sm:left-[152px] top-[52%] -translate-y-1/2 flex flex-col items-center">
                <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#B78D38] border-2 border-[#4A3420] flex items-center justify-center shadow-sm z-10">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FAF5EB]/70" />
                </div>
                <div className="w-9 h-9 sm:w-11 sm:h-11 -mt-2.5 rounded-full border-[3.5px] sm:border-[4px] border-[#C59B42] shadow-[0_3px_8px_rgba(24,14,6,0.45)]" />
              </div>
            </div>

            {/* Centered Square Inscription Plaque */}
            <div
              className="absolute inset-0 flex items-center justify-center px-4 pointer-events-none"
              style={{
                opacity: plaqueOpacity,
                transform: `scale(${1 - progress * 0.08})`,
              }}
            >
              <div className="pointer-events-auto relative w-[208px] h-[208px] sm:w-[258px] sm:h-[258px] bg-[#FAF5EB]/96 border border-[#C59B42] rounded-lg px-3.5 py-3.5 sm:px-5 sm:py-5 flex flex-col items-center justify-between text-center shadow-[0_16px_40px_rgba(24,16,8,0.34)]">
                {/* Inner engraved gold border & tiny corner rivets */}
                <div className="pointer-events-none absolute inset-2 border border-[#C59B42]/45 rounded-sm" />
                <span className="pointer-events-none absolute top-3 left-3 w-1.5 h-1.5 rounded-full bg-[#C59B42]/80" />
                <span className="pointer-events-none absolute top-3 right-3 w-1.5 h-1.5 rounded-full bg-[#C59B42]/80" />
                <span className="pointer-events-none absolute bottom-3 left-3 w-1.5 h-1.5 rounded-full bg-[#C59B42]/80" />
                <span className="pointer-events-none absolute bottom-3 right-3 w-1.5 h-1.5 rounded-full bg-[#C59B42]/80" />

                {/* Top Epigraph */}
                <div className="relative pt-1">
                  <p className="font-epigrafe text-[9px] sm:text-[10px] tracking-[0.24em] uppercase text-[#556B2F]">
                    Atene · 306 a.C.
                  </p>
                </div>

                {/* Center Title & Welcome Quote */}
                <div className="relative flex flex-col items-center">
                  <h1 className="font-epigrafe text-[15px] sm:text-[19px] font-semibold tracking-wider text-[#2C261F] leading-snug">
                    IL GIARDINO
                    <br />
                    DI EPICURO
                  </h1>

                  <div className="flex items-center gap-2 my-2">
                    <span className="w-6 h-px bg-[#C59B42]/70" />
                    <span className="w-1.5 h-1.5 rotate-45 bg-[#C59B42]" />
                    <span className="w-6 h-px bg-[#C59B42]/70" />
                  </div>

                  <p className="font-prosa italic text-xs sm:text-sm text-[#5A5043] leading-snug">
                    «Ospite, qui starai bene.»
                  </p>
                </div>

                {/* Bottom Action */}
                <div className="relative pb-0.5 flex flex-col items-center gap-1.5">
                  <button
                    type="button"
                    onClick={completeOpen}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#556B2F] hover:bg-[#445724] text-[#FFFDF8] font-medium text-xs shadow-sm transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer min-h-[36px]"
                  >
                    <span>Scorri per entrare</span>
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <p className="text-[9px] sm:text-[10px] text-[#7B6E5D]">
                    Scorri, trascina o tocca
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Carved Stone Threshold Sill at the base of the wooden doors */}
          <div className="w-[104%] max-w-[810px] h-4 sm:h-5 bg-gradient-to-b from-[#DFD2B8] to-[#C9B99B] border-x border-b border-[#B29E7C]/70 rounded-b-sm shadow-[0_8px_20px_rgba(44,38,31,0.18)]" />
        </div>
      </div>
    </div>
  );
};
