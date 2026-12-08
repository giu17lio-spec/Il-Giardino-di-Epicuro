import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { GardenPlace } from "../data/gardenPlaces";

interface PlaceThresholdProps {
  place: GardenPlace;
  onEnter: () => void;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  alpha: number;
}

const WaterRippleCanvas: React.FC<{ progress: number }> = ({ progress }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ripplesRef = useRef<Ripple[]>([
    { x: 0.5, y: 0.52, r: 16, alpha: 0.7 },
    { x: 0.5, y: 0.52, r: 65, alpha: 0.45 },
  ]);
  const progressRef = useRef(progress);
  progressRef.current = progress;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let tick = 0;

    const render = () => {
      tick += 1;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(300, rect.width);
      const h = Math.max(300, rect.height);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      if (tick % 48 === 0) {
        ripplesRef.current.push({ x: 0.5, y: 0.52, r: 8, alpha: 0.65 });
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      ripplesRef.current = ripplesRef.current.filter((rp) => rp.alpha > 0.02);
      for (const rp of ripplesRef.current) {
        rp.r += 1.6 + progressRef.current * 6;
        rp.alpha *= 0.985;
        ctx.strokeStyle = `rgba(255, 253, 248, ${rp.alpha * 0.75})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(rp.x * w, rp.y * h, rp.r, rp.r * 0.48, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(75, 137, 172, ${rp.alpha * 0.55})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(rp.x * w, rp.y * h, rp.r * 0.78, rp.r * 0.36, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    if (Math.random() < 0.25) {
      ripplesRef.current.push({ x, y, r: 8, alpha: 0.65 });
    }
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerMove={handlePointerMove}
      className="absolute inset-0 w-full h-full pointer-events-auto"
    />
  );
};

export const PlaceThreshold: React.FC<PlaceThresholdProps> = ({ place, onEnter }) => {
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const animRafRef = useRef<number | null>(null);
  const autoCompletingRef = useRef(false);
  const draggingRef = useRef(false);
  const startCoordRef = useRef({ x: 0, y: 0 });
  const baseProgressRef = useRef(0);
  const wheelAccumRef = useRef(0);

  const stopAnim = useCallback(() => {
    if (animRafRef.current !== null) {
      cancelAnimationFrame(animRafRef.current);
      animRafRef.current = null;
    }
  }, []);

  const animateTo = useCallback(
    (target: number, durationMs: number, onDone?: () => void) => {
      stopAnim();
      const startVal = progressRef.current;
      const startTime = performance.now();

      const step = (now: number) => {
        const t = Math.min(1, (now - startTime) / durationMs);
        const eased = 1 - Math.pow(1 - t, 3);
        const next = startVal + (target - startVal) * eased;
        progressRef.current = next;
        setProgress(next);

        if (t < 1) {
          animRafRef.current = requestAnimationFrame(step);
        } else {
          animRafRef.current = null;
          autoCompletingRef.current = false;
          onDone?.();
        }
      };

      animRafRef.current = requestAnimationFrame(step);
    },
    [stopAnim]
  );

  useEffect(() => {
    return () => stopAnim();
  }, [stopAnim]);

  const triggerEnter = useCallback(() => {
    if (autoCompletingRef.current) return;
    autoCompletingRef.current = true;
    animateTo(1, 1650, onEnter);
  }, [animateTo, onEnter]);

  const handleWheel = (e: React.WheelEvent) => {
    if (autoCompletingRef.current) return;
    const magnitude = Math.abs(e.deltaY) + Math.abs(e.deltaX) * 0.5;
    if (magnitude < 2) return;
    wheelAccumRef.current = Math.min(1, wheelAccumRef.current + magnitude / 220);
    const next = wheelAccumRef.current;
    progressRef.current = next;
    setProgress(next);
    if (next >= 0.24) {
      triggerEnter();
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (autoCompletingRef.current) return;
    if ((e.target as HTMLElement).closest("button")) return;
    draggingRef.current = true;
    startCoordRef.current = { x: e.clientX, y: e.clientY };
    baseProgressRef.current = progressRef.current;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current || autoCompletingRef.current) return;
    const dy = startCoordRef.current.y - e.clientY;
    const dx = Math.abs(e.clientX - startCoordRef.current.x);
    const dist = Math.max(dy, dx * 0.85);
    if (dist <= 0) return;

    const next = Math.min(0.45, baseProgressRef.current + dist / 200);
    progressRef.current = next;
    setProgress(next);

    if (next >= 0.2) {
      draggingRef.current = false;
      triggerEnter();
    }
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (!autoCompletingRef.current && progressRef.current < 0.2) {
      wheelAccumRef.current = 0;
      animateTo(0, 320);
    }
  };

  const backdropOpacity = Math.max(0, 1 - Math.max(0, (progress - 0.35) / 0.65));
  const cardOpacity = Math.max(0, 1 - progress * 2.4);

  // Dedicated, zero-overlap Atelier Shopfront entrance for "oggetti"
  if (place.id === "oggetti") {
    const ease = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const doorPhase = Math.min(1, progress / 0.78);
    const revealPhase = Math.max(0, (progress - 0.78) / 0.22);
    const doorAngle = doorPhase * 106;
    const overlayOpacity = 1 - ease(revealPhase);
    const plaqueOpacity = Math.max(0, 1 - progress * 4.2);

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
        {/* Warm lime-plaster shop facade */}
        <div
          className="relative w-full h-full flex flex-col items-center justify-center px-3 py-4 sm:px-8 sm:py-6"
          style={{
            backgroundColor: "#EFE6D5",
            backgroundImage:
              "linear-gradient(to bottom, rgba(250,245,235,0.6), rgba(229,215,190,0.86)), repeating-linear-gradient(0deg, transparent 0px, transparent 67px, rgba(176,156,124,0.16) 68px)",
          }}
        >
          {/* Unified Shopfront Elevation Container */}
          <div className="relative w-full max-w-[820px] h-[88vh] max-h-[760px] flex flex-col items-center">
            {/* 1. Wooden Cornice Fascia & Striped Canvas Awning (flex item, never overlaps door) */}
            <div className="w-[102%] shrink-0 z-20 flex flex-col items-center">
              {/* Top Fascia Board */}
              <div className="w-full px-4 py-2 sm:py-2.5 rounded-t-lg bg-[#2C261F] border-2 border-[#C59B42]/75 shadow-md flex items-center justify-between gap-2">
                <span className="hidden sm:inline-block w-2 h-2 rounded-full bg-[#C59B42]" />
                <p className="flex-1 text-center font-epigrafe text-[11px] sm:text-sm tracking-[0.26em] uppercase text-[#FAF5EB] font-semibold">
                  Bottega &amp; Atelier del Giardino · Atene
                </p>
                <span className="hidden sm:inline-block w-2 h-2 rounded-full bg-[#C59B42]" />
              </div>

              {/* Terracotta & Cream Striped Awning Hood */}
              <div
                className="w-[99%] h-6 sm:h-9 border-x border-b-[3px] border-[#8A442B]/70 rounded-b-lg shadow-[0_10px_22px_rgba(44,38,31,0.18)]"
                style={{
                  background:
                    "repeating-linear-gradient(90deg, #C66B49 0px, #C66B49 38px, #FAF5EB 38px, #FAF5EB 76px)",
                }}
              />
            </div>

            {/* 2. Solid Timber Storefront Portal + Double Glass Atelier Doors */}
            <div
              className="relative w-full flex-1 flex border-x-[10px] sm:border-x-[14px] border-b-0 border-t-[6px] border-[#5E4027] ring-1 ring-[#3D2817]/40 bg-[#EFE6D5] overflow-hidden shadow-[0_24px_60px_rgba(44,38,31,0.24)]"
              style={{ perspective: "1900px" }}
            >
              {/* Interior Atelier Workbench revealed cleanly inside the open doorway */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {place.thresholdImage && (
                  <img
                    src={place.thresholdImage}
                    alt="Interno dell'Atelier del Giardino"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                    style={{
                      transform: `scale(${1.05 - doorPhase * 0.05})`,
                    }}
                  />
                )}
                <div
                  className="absolute inset-0 bg-[#FAF5EB]"
                  style={{ opacity: Math.max(0.04, 0.24 - doorPhase * 0.2) }}
                />
              </div>

              {/* Warm interior light spilling between the opening doors */}
              <div
                className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-24 bg-gradient-to-r from-transparent via-[#FFFDF8]/75 to-transparent pointer-events-none"
                style={{ opacity: Math.min(1, doorPhase * 2) * (1 - revealPhase) }}
              />

              {/* Brass Hanging Shop Bell mounted neatly at the top center transom */}
              <div
                className="hidden sm:flex absolute top-1.5 left-1/2 z-30 origin-top flex-col items-center pointer-events-none"
                style={{
                  transform: `translateX(-50%) rotate(${Math.sin(doorPhase * 22) * 18}deg)`,
                  opacity: Math.max(0, 1 - doorPhase * 0.8),
                }}
              >
                <span className="w-0.5 h-3 bg-[#8C6D3F]" />
                <div className="w-5 h-4 rounded-t-full bg-gradient-to-b from-[#E5C675] to-[#A67C2E] border border-[#4A3420] shadow-xs" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#C59B42] -mt-0.5" />
              </div>

              {/* LEFT ATELIER SHOP DOOR LEAF */}
              <div
                className="relative w-1/2 h-full origin-left border-r-2 border-[#3E2716] bg-[#6D4B30] p-2.5 sm:p-4 flex flex-col gap-2.5 sm:gap-3.5 shadow-[inset_-8px_0_18px_rgba(24,14,6,0.24)]"
                style={{
                  transform: `rotateY(-${doorAngle}deg)`,
                }}
              >
                {/* Upper Divided Glass Shop Panes (2x2) */}
                <div className="relative flex-[1.7] rounded-t-sm border-[3px] border-[#4A311D] bg-[#FAF5EB]/55 grid grid-cols-2 grid-rows-2 gap-1.5 p-1.5 shadow-inner">
                  {[0, 1, 2, 3].map((pane) => (
                    <div
                      key={pane}
                      className="rounded-[2px] border border-[#5C3D24]/35 bg-gradient-to-br from-[#FFFDF8]/50 via-[#FAF5EB]/25 to-[#E5D5BA]/30"
                    />
                  ))}
                </div>

                {/* Vertical Brass Handle positioned cleanly on desktop flanking the central plaque */}
                <div className="hidden sm:flex absolute right-4 top-[48%] -translate-y-1/2 w-2.5 h-24 rounded-full bg-gradient-to-b from-[#E5C675] via-[#C59B42] to-[#8C6622] border border-[#4A3420] shadow" />

                {/* Lower Solid Carved Wood Dado Panel + Brass Kickplate */}
                <div className="relative flex-1 rounded-xs border-2 border-[#4A311D] bg-[#5F3F26] p-2 sm:p-3 flex flex-col justify-between shadow-inner">
                  <div className="w-full h-full rounded-xs border border-[#8E6542]/45 bg-[#6A482D]/60" />
                  <div className="mt-1.5 h-2 sm:h-2.5 w-full rounded-xs bg-gradient-to-r from-[#A88234] via-[#D8B45E] to-[#A88234] border border-[#5A4218]/60" />
                </div>
              </div>

              {/* RIGHT ATELIER SHOP DOOR LEAF */}
              <div
                className="relative w-1/2 h-full origin-right border-l-2 border-[#3E2716] bg-[#6D4B30] p-2.5 sm:p-4 flex flex-col gap-2.5 sm:gap-3.5 shadow-[inset_8px_0_18px_rgba(24,14,6,0.24)]"
                style={{
                  transform: `rotateY(${doorAngle}deg)`,
                }}
              >
                {/* Upper Divided Glass Shop Panes (2x2) */}
                <div className="relative flex-[1.7] rounded-t-sm border-[3px] border-[#4A311D] bg-[#FAF5EB]/55 grid grid-cols-2 grid-rows-2 gap-1.5 p-1.5 shadow-inner">
                  {[0, 1, 2, 3].map((pane) => (
                    <div
                      key={pane}
                      className="rounded-[2px] border border-[#5C3D24]/35 bg-gradient-to-br from-[#FFFDF8]/50 via-[#FAF5EB]/25 to-[#E5D5BA]/30"
                    />
                  ))}
                </div>

                {/* Vertical Brass Handle positioned cleanly on desktop flanking the central plaque */}
                <div className="hidden sm:flex absolute left-4 top-[48%] -translate-y-1/2 w-2.5 h-24 rounded-full bg-gradient-to-b from-[#E5C675] via-[#C59B42] to-[#8C6622] border border-[#4A3420] shadow" />

                {/* Lower Solid Carved Wood Dado Panel + Brass Kickplate */}
                <div className="relative flex-1 rounded-xs border-2 border-[#4A311D] bg-[#5F3F26] p-2 sm:p-3 flex flex-col justify-between shadow-inner">
                  <div className="w-full h-full rounded-xs border border-[#8E6542]/45 bg-[#6A482D]/60" />
                  <div className="mt-1.5 h-2 sm:h-2.5 w-full rounded-xs bg-gradient-to-r from-[#A88234] via-[#D8B45E] to-[#A88234] border border-[#5A4218]/60" />
                </div>
              </div>

              {/* Centered Atelier Door Signboard (replaces separate overlapping cards cleanly) */}
              <div
                className="absolute inset-0 flex items-center justify-center px-4 pointer-events-none"
                style={{
                  opacity: plaqueOpacity,
                  transform: `scale(${1 - progress * 0.08})`,
                }}
              >
                <div className="pointer-events-auto relative w-[238px] sm:w-[300px] bg-[#FAF5EB]/97 border-2 border-[#C59B42] rounded-xl px-5 py-5 sm:px-6 sm:py-6 flex flex-col items-center text-center shadow-[0_18px_46px_rgba(24,16,8,0.34)]">
                  <div className="pointer-events-none absolute inset-2 border border-[#C59B42]/40 rounded-lg" />

                  <span className="relative font-epigrafe text-[10px] tracking-[0.24em] uppercase text-[#556B2F] font-semibold">
                    Aperto · {place.orderLabel}
                  </span>

                  <h1 className="relative mt-2 text-2xl sm:text-3xl font-semibold text-[#2C261F] leading-tight">
                    {place.title}
                  </h1>

                  <div className="relative flex items-center gap-2 my-3">
                    <span className="w-6 h-px bg-[#C59B42]/70" />
                    <span className="w-1.5 h-1.5 rotate-45 bg-[#C59B42]" />
                    <span className="w-6 h-px bg-[#C59B42]/70" />
                  </div>

                  <p className="relative font-prosa italic text-sm sm:text-base text-[#5A5043] leading-snug mb-4">
                    «{place.thresholdPrompt}»
                  </p>

                  <button
                    type="button"
                    onClick={triggerEnter}
                    className="relative group inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#556B2F] hover:bg-[#445724] text-[#FFFDF8] shadow-md font-medium text-xs sm:text-sm transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer min-h-[42px]"
                  >
                    <span>{place.thresholdAction}</span>
                    <ArrowUp className="w-3.5 h-3.5 transition-transform group-hover:-translate-y-0.5" />
                  </button>

                  <p className="relative mt-2.5 text-[10px] text-[#7B6E5D]">
                    Scorri, trascina o tocca per entrare
                  </p>
                </div>
              </div>
            </div>

            {/* 3. Travertine Threshold Sill beneath the storefront doors */}
            <div className="w-[104%] h-4 sm:h-5 shrink-0 bg-gradient-to-b from-[#DFD2B8] to-[#C9B99B] border-x border-b border-[#B29E7C]/70 rounded-b-sm shadow-[0_10px_24px_rgba(44,38,31,0.2)]" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden select-none touch-none"
      style={{
        pointerEvents: progress > 0.85 ? "none" : "auto",
      }}
    >
      {/* Painterly background + glaze that dissolves smoothly to reveal the place */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{
          opacity: backdropOpacity,
          transform:
            place.id === "sentiero"
              ? `scale(${1 + progress * 0.16})`
              : `scale(${1 + progress * 0.06})`,
        }}
      >
        {place.thresholdImage && (
          <img
            src={place.thresholdImage}
            alt={place.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        )}
        <div className={`absolute inset-0 bg-gradient-to-b ${place.glazeClass}`} />
        <div className="absolute inset-0 bg-[#FAF5EB]/52" />
      </div>

      {/* PLACE-SPECIFIC INTERACTIVE FOREGROUND LAYER */}
      {place.id === "fonte" && (
        <div className="absolute inset-0 pointer-events-none" style={{ opacity: backdropOpacity }}>
          <WaterRippleCanvas progress={progress} />
          {/* Expanding azure water rings on entry */}
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#FFFDF8]/70"
            style={{
              width: `${160 + progress * 1200}px`,
              height: `${90 + progress * 680}px`,
              opacity: Math.max(0, 0.85 - progress),
            }}
          />
        </div>
      )}

      {place.id === "uliveto" && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {/* Left olive branch parting */}
          <svg
            viewBox="0 0 420 500"
            className="absolute left-0 top-0 h-full w-[58%] max-w-[520px] text-[#556B2F]"
            style={{
              transform: `translateX(${-progress * 108}%) rotate(${-progress * 16}deg)`,
              transformOrigin: "left center",
              opacity: Math.max(0, 1 - progress * 0.7),
            }}
            fill="none"
          >
            <path d="M-20,60 Q160,180 360,260" stroke="#5E4A34" strokeWidth="8" strokeLinecap="round" />
            <path d="M-20,380 Q150,310 340,280" stroke="#5E4A34" strokeWidth="7" strokeLinecap="round" />
            <ellipse cx="140" cy="145" rx="34" ry="12" transform="rotate(-24 140 145)" fill="currentColor" opacity="0.92" />
            <ellipse cx="215" cy="195" rx="36" ry="13" transform="rotate(14 215 195)" fill="#6B8340" opacity="0.92" />
            <ellipse cx="290" cy="230" rx="34" ry="12" transform="rotate(-18 290 230)" fill="currentColor" opacity="0.9" />
            <ellipse cx="130" cy="340" rx="36" ry="13" transform="rotate(20 130 340)" fill="#6B8340" opacity="0.92" />
            <ellipse cx="230" cy="300" rx="38" ry="13" transform="rotate(-15 230 300)" fill="currentColor" opacity="0.9" />
            <ellipse cx="320" cy="272" rx="30" ry="11" transform="rotate(18 320 272)" fill="#78914B" opacity="0.9" />
          </svg>

          {/* Right olive branch parting */}
          <svg
            viewBox="0 0 420 500"
            className="absolute right-0 top-0 h-full w-[58%] max-w-[520px] text-[#556B2F] scale-x-[-1]"
            style={{
              transform: `translateX(${progress * 108}%) rotate(${progress * 16}deg) scaleX(-1)`,
              transformOrigin: "right center",
              opacity: Math.max(0, 1 - progress * 0.7),
            }}
            fill="none"
          >
            <path d="M-20,80 Q170,190 350,255" stroke="#5E4A34" strokeWidth="8" strokeLinecap="round" />
            <path d="M-20,390 Q155,320 330,285" stroke="#5E4A34" strokeWidth="7" strokeLinecap="round" />
            <ellipse cx="135" cy="150" rx="34" ry="12" transform="rotate(-22 135 150)" fill="currentColor" opacity="0.92" />
            <ellipse cx="215" cy="198" rx="36" ry="13" transform="rotate(16 215 198)" fill="#6B8340" opacity="0.92" />
            <ellipse cx="295" cy="238" rx="34" ry="12" transform="rotate(-14 295 238)" fill="currentColor" opacity="0.9" />
            <ellipse cx="145" cy="342" rx="36" ry="13" transform="rotate(22 145 342)" fill="#6B8340" opacity="0.92" />
            <ellipse cx="240" cy="302" rx="36" ry="13" transform="rotate(-18 240 302)" fill="currentColor" opacity="0.9" />
          </svg>
        </div>
      )}

      {place.id === "orto" && (
        <div
          className="absolute inset-0 pointer-events-none flex items-end justify-center overflow-hidden"
          style={{ perspective: "1400px", opacity: backdropOpacity }}
        >
          {/* Left & Right wooden garden picket gate */}
          <div
            className="w-full max-w-4xl h-[76%] flex items-end justify-between px-4 sm:px-10"
            style={{ perspective: "1400px" }}
          >
            <div
              className="w-[48%] h-full origin-left flex items-stretch justify-around border-r-2 border-[#7A5436]/40"
              style={{
                transform: `rotateY(-${progress * 110}deg)`,
              }}
            >
              {[0, 1, 2, 3].map((picket) => (
                <div
                  key={picket}
                  className="w-6 sm:w-9 h-[92%] self-end rounded-t-full bg-gradient-to-b from-[#9B7554] to-[#745236] border border-[#4E3521] shadow-md"
                />
              ))}
            </div>
            <div
              className="w-[48%] h-full origin-right flex items-stretch justify-around border-l-2 border-[#7A5436]/40"
              style={{
                transform: `rotateY(${progress * 110}deg)`,
              }}
            >
              {[0, 1, 2, 3].map((picket) => (
                <div
                  key={picket}
                  className="w-6 sm:w-9 h-[92%] self-end rounded-t-full bg-gradient-to-b from-[#9B7554] to-[#745236] border border-[#4E3521] shadow-md"
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {place.id === "pergola" && (
        <div
          className="absolute inset-x-0 top-0 h-full pointer-events-none flex flex-col"
          style={{
            transform: `translateY(${-progress * 112}%)`,
            opacity: Math.max(0, 1 - Math.max(0, progress - 0.6) * 2.5),
          }}
        >
          {/* Wooden pergola top beam */}
          <div className="h-7 sm:h-10 bg-gradient-to-b from-[#6E4B30] to-[#4E331E] border-b-2 border-[#3B2616] shadow-md" />
          {/* Hanging grapevine tendrils */}
          <svg
            viewBox="0 0 1200 420"
            preserveAspectRatio="none"
            className="w-full h-[55%] text-[#637B36]"
            fill="none"
          >
            {[110, 290, 480, 680, 880, 1080].map((vx, i) => (
              <g key={vx}>
                <path
                  d={`M${vx},0 Q${vx + (i % 2 === 0 ? 35 : -35)},140 ${vx},290`}
                  stroke="#5E4631"
                  strokeWidth="4"
                />
                <circle cx={vx + (i % 2 === 0 ? 18 : -18)} cy="95" r="24" fill="currentColor" opacity="0.82" />
                <circle cx={vx - (i % 2 === 0 ? 16 : -16)} cy="165" r="22" fill="#788F45" opacity="0.84" />
                <circle cx={vx + 8} cy="235" r="19" fill="currentColor" opacity="0.82" />
                <circle cx={vx} cy="128" r="7" fill="#7D4E6D" opacity="0.88" />
                <circle cx={vx + 10} cy="138" r="6" fill="#7D4E6D" opacity="0.88" />
              </g>
            ))}
          </svg>
        </div>
      )}

      {place.id === "sentiero" && (
        <div
          className="absolute inset-0 pointer-events-none flex items-end justify-center pb-10"
          style={{ opacity: backdropOpacity }}
        >
          <svg viewBox="0 0 240 200" className="w-60 h-48 text-[#556B2F]" fill="currentColor">
            {[
              { cx: 95, cy: 170, step: 0.05 },
              { cx: 142, cy: 132, step: 0.2 },
              { cx: 100, cy: 96, step: 0.38 },
              { cx: 140, cy: 62, step: 0.56 },
            ].map((fp, idx) => (
              <ellipse
                key={idx}
                cx={fp.cx}
                cy={fp.cy}
                rx="10"
                ry="18"
                transform={`rotate(${idx % 2 === 0 ? -10 : 8} ${fp.cx} ${fp.cy})`}
                opacity={progress >= fp.step ? 0.92 : 0.25}
              />
            ))}
          </svg>
        </div>
      )}

      {/* Center Invitation Card */}
      <div
        className="relative z-10 max-w-xl mx-auto px-6 py-8 rounded-2xl bg-[#FFFDF8]/88 border border-[#C59B42]/50 shadow-[0_18px_50px_rgba(44,38,31,0.16)] text-center flex flex-col items-center"
        style={{
          opacity: cardOpacity,
          transform: `translateY(${-progress * 36}px) scale(${1 - progress * 0.06})`,
        }}
      >
        <span className="font-epigrafe text-xs tracking-[0.22em] uppercase text-[#5A5043] mb-2">
          {place.orderLabel} · {place.theme}
        </span>

        <h1 className="text-4xl sm:text-6xl font-semibold text-[#2C261F] tracking-tight mb-4">
          {place.title}
        </h1>

        <p className="font-prosa italic text-xl sm:text-2xl text-[#2C261F]/90 leading-relaxed mb-7">
          «{place.thresholdPrompt}»
        </p>

        <button
          type="button"
          onClick={triggerEnter}
          className="group inline-flex items-center gap-3 px-7 py-3.5 rounded-full bg-[#556B2F] hover:bg-[#445724] text-[#FFFDF8] shadow-lg font-medium text-base transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer min-h-[48px]"
        >
          <span>{place.thresholdAction}</span>
          <ArrowUp className="w-4 h-4 transition-transform group-hover:-translate-y-0.5" />
        </button>

        <p className="mt-4 text-xs text-[#5A5043]">
          Scorri con la rotellina, trascina oppure tocca per varcare la soglia
        </p>
      </div>
    </div>
  );
};
