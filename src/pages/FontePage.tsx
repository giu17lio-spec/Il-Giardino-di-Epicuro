import React, { useEffect, useRef, useState } from "react";
import { Eye, Hand } from "lucide-react";
import { getPlaceByRoute } from "../data/gardenPlaces";
import { useGarden } from "../context/GardenContext";
import { PlaceThreshold } from "../components/PlaceThreshold";
import { PlaceFooterNav, PlaceHeader } from "../components/PlaceNavigation";

export const FontePage: React.FC = () => {
  const place = getPlaceByRoute("/sensi")!;
  const {
    markVisited,
    hasSeenThreshold,
    markThresholdSeen,
    resetThresholdForReplay,
    thresholdReplayCounter,
  } = useGarden();

  const [showThreshold, setShowThreshold] = useState(() => !hasSeenThreshold(place.id));

  // Prova I: Remo immerso
  const [immersion, setImmersion] = useState(65); // 0 to 100
  const [senseMode, setSenseMode] = useState<"sight" | "touch">("sight");
  const oarCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Prova II: Torre lontana / vicina
  const [distance, setDistance] = useState(72); // 10 to 100
  const towerCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    markVisited(place.route);
  }, [markVisited, place.route]);

  useEffect(() => {
    if (thresholdReplayCounter[place.id]) {
      setShowThreshold(true);
    }
  }, [thresholdReplayCounter, place.id]);

  // Canvas 1: Oar refraction animation
  useEffect(() => {
    const canvas = oarCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let time = 0;

    const render = () => {
      time += 0.025;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(320, rect.width);
      const h = Math.max(280, rect.height);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // Sky / warm sunlit air
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.48);
      skyGrad.addColorStop(0, "#FAF5EB");
      skyGrad.addColorStop(1, "#EEF4F7");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h * 0.48);

      const waterY = h * 0.48;

      // Water basin
      const waterGrad = ctx.createLinearGradient(0, waterY, 0, h);
      waterGrad.addColorStop(0, "rgba(75, 137, 172, 0.36)");
      waterGrad.addColorStop(1, "rgba(52, 102, 132, 0.62)");
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, waterY, w, h - waterY);

      // Caustic ripples underwater
      ctx.strokeStyle = "rgba(255, 253, 248, 0.28)";
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        const ry = waterY + 26 + i * 28;
        for (let x = 0; x <= w; x += 14) {
          const y = ry + Math.sin(x * 0.03 + time + i * 1.4) * 3.5;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Oar geometry
      const pivotX = w * 0.24;
      const pivotY = h * 0.16;
      const airAngle = 0.56; // ~32 deg from horizontal
      const totalLen = Math.min(w * 0.62, 340);

      // Depth factor controls how much of the oar enters water
      const dipRatio = 0.22 + (immersion / 100) * 0.65;
      const hitDist = (waterY - pivotY) / Math.sin(airAngle);
      const actualAirLen = Math.min(totalLen, hitDist);
      const entryX = pivotX + Math.cos(airAngle) * actualAirLen;
      const entryY = waterY;

      const subLen = Math.max(0, totalLen * dipRatio - (actualAirLen - totalLen * 0.25));
      const submergedLen = Math.max(20, (immersion / 100) * (totalLen * 0.62));

      // True physical end point (straight line)
      const trueEndX = entryX + Math.cos(airAngle) * submergedLen;
      const trueEndY = entryY + Math.sin(airAngle) * submergedLen;

      // Apparent refracted end point (bent upward in water)
      const refractedAngle = airAngle * 0.58;
      const appEndX = entryX + Math.cos(refractedAngle) * submergedLen;
      const appEndY = entryY + Math.sin(refractedAngle) * submergedLen;

      // Draw water surface wave line
      ctx.beginPath();
      ctx.strokeStyle = "#4B89AC";
      ctx.lineWidth = 2;
      for (let x = 0; x <= w; x += 8) {
        const wy = waterY + Math.sin(x * 0.045 + time * 1.5) * 2.2;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();

      // If sight mode, draw subtle ghost line of real straight oar
      if (senseMode === "sight" && immersion > 5) {
        ctx.save();
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = "rgba(110, 75, 48, 0.35)";
        ctx.lineWidth = 8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(entryX, entryY);
        ctx.lineTo(trueEndX, trueEndY);
        ctx.stroke();
        ctx.restore();
      }

      // Draw wooden oar above water
      ctx.strokeStyle = "#7D5432";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY);
      ctx.lineTo(entryX, entryY);
      ctx.stroke();

      // Highlight grain
      ctx.strokeStyle = "#A3744A";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pivotX + 2, pivotY - 1);
      ctx.lineTo(entryX, entryY - 1);
      ctx.stroke();

      // Underwater part: apparent bent in sight mode, straight real wood in touch mode
      const targetX = senseMode === "sight" ? appEndX : trueEndX;
      const targetY = senseMode === "sight" ? appEndY : trueEndY;

      if (immersion > 2) {
        ctx.save();
        ctx.strokeStyle = senseMode === "sight" ? "rgba(125, 84, 50, 0.85)" : "#6E4B30";
        ctx.lineWidth = 11;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(entryX, entryY);
        ctx.lineTo(targetX, targetY);
        ctx.stroke();

        // Paddle blade at end
        const angleUsed = senseMode === "sight" ? refractedAngle : airAngle;
        ctx.translate(targetX, targetY);
        ctx.rotate(angleUsed);
        ctx.fillStyle = senseMode === "sight" ? "rgba(125, 84, 50, 0.88)" : "#6E4B30";
        ctx.beginPath();
        ctx.ellipse(0, 0, 22, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Visual indicator: Eye rays vs Tactile hand glide
      if (senseMode === "sight" && immersion > 5) {
        // Observer eye top-right
        const eyeX = w * 0.82;
        const eyeY = h * 0.18;
        ctx.strokeStyle = "rgba(197, 155, 66, 0.7)";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(trueEndX, trueEndY);
        ctx.lineTo(entryX + 26, waterY);
        ctx.lineTo(eyeX, eyeY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Eye icon
        ctx.fillStyle = "#FFFDF8";
        ctx.strokeStyle = "#2C261F";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(eyeX, eyeY, 13, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#4B89AC";
        ctx.beginPath();
        ctx.arc(eyeX, eyeY, 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (senseMode === "touch") {
        // Animated tactile point sliding along the straight physical oar
        const t = (Math.sin(time * 1.4) + 1) * 0.5;
        const hx = pivotX + (trueEndX - pivotX) * t;
        const hy = pivotY + (trueEndY - pivotY) * t;

        ctx.strokeStyle = "rgba(85, 107, 47, 0.55)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(hx, hy, 14 + Math.sin(time * 3) * 2, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#556B2F";
        ctx.beginPath();
        ctx.arc(hx, hy, 6, 0, Math.PI * 2);
        ctx.fill();

        // Straightness readout on canvas
        ctx.fillStyle = "#2C261F";
        ctx.font = "500 12px Inter, sans-serif";
        ctx.fillText("Linea continua: 180°", pivotX, h - 18);
      }

      // Label at water interface
      ctx.fillStyle = "#2C261F";
      ctx.font = "500 12px Inter, sans-serif";
      ctx.fillText(
        senseMode === "sight"
          ? "La luce devia tra aria e acqua (rifrazione)"
          : "La mano segue la continuità fisica del legno",
        16,
        24
      );

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [immersion, senseMode]);

  // Canvas 2: Tower & Eidola (simulacra) animation
  useEffect(() => {
    const canvas = towerCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    interface Eidolon {
      x: number;
      progress: number; // 0 (at tower) -> 1 (at eye)
    }

    const eidola: Eidolon[] = [
      { x: 0, progress: 0.1 },
      { x: 0, progress: 0.35 },
      { x: 0, progress: 0.6 },
      { x: 0, progress: 0.85 },
    ];

    let rafId = 0;

    const drawRoundedRect = (
      x: number,
      y: number,
      rw: number,
      rh: number,
      radius: number
    ) => {
      const r = Math.min(radius, rw / 2, rh / 2);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + rw - r, y);
      ctx.quadraticCurveTo(x + rw, y, x + rw, y + r);
      ctx.lineTo(x + rw, y + rh - r);
      ctx.quadraticCurveTo(x + rw, y + rh, x + rw - r, y + rh);
      ctx.lineTo(x + r, y + rh);
      ctx.quadraticCurveTo(x, y + rh, x, y + rh - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    };

    const render = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(320, rect.width);
      const h = Math.max(260, rect.height);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // Warm sky backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#FAF5EB");
      bg.addColorStop(0.75, "#EFE6D5");
      bg.addColorStop(1, "#DFD2BA");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Ground
      ctx.fillStyle = "#D8C9AE";
      ctx.fillRect(0, h * 0.78, w, h * 0.22);

      // Observer eye on left
      const eyeX = 54;
      const eyeY = h * 0.56;

      // Tower position scales with distance slider (10..100)
      const normDist = (distance - 10) / 90; // 0 (close) to 1 (far)
      const towerX = w * (0.42 + normDist * 0.44);
      const towerW = 58 - normDist * 20;
      const towerH = 112 - normDist * 34;
      const towerY = h * 0.78 - towerH;

      // Draw square stone tower
      ctx.fillStyle = "#C6B393";
      ctx.strokeStyle = "#6E5A3E";
      ctx.lineWidth = 2;
      ctx.fillRect(towerX, towerY, towerW, towerH);
      ctx.strokeRect(towerX, towerY, towerW, towerH);

      // Crenellations (square corners)
      const battlementW = towerW / 3;
      ctx.fillRect(towerX, towerY - 8, battlementW - 2, 8);
      ctx.strokeRect(towerX, towerY - 8, battlementW - 2, 8);
      ctx.fillRect(towerX + battlementW * 2 + 2, towerY - 8, battlementW - 2, 8);
      ctx.strokeRect(towerX + battlementW * 2 + 2, towerY - 8, battlementW - 2, 8);

      // Update & draw traveling eidola (simulacra)
      for (const e of eidola) {
        e.progress += 0.0045;
        if (e.progress > 1) e.progress = 0;

        const curX = towerX - e.progress * (towerX - (eyeX + 26));
        // Air rounding increases with both progress AND distance
        const rounding = e.progress * normDist * (towerW * 0.48);
        const scale = 1 - e.progress * 0.35;
        const ew = towerW * scale;
        const eh = towerH * scale;
        const ey = eyeY - eh / 2;

        ctx.save();
        ctx.strokeStyle = `rgba(75, 137, 172, ${0.85 - e.progress * 0.35})`;
        ctx.fillStyle = `rgba(75, 137, 172, ${0.14 - e.progress * 0.06})`;
        ctx.lineWidth = 1.6;
        drawRoundedRect(curX, ey, ew, eh, rounding);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Draw perceived image bubble near observer
      const perceivedRounding = normDist * 16;
      ctx.fillStyle = "#FFFDF8";
      ctx.strokeStyle = "#C59B42";
      ctx.lineWidth = 1.5;
      drawRoundedRect(16, 16, 176, 54, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#4B89AC";
      ctx.strokeStyle = "#2C261F";
      ctx.lineWidth = 1.4;
      drawRoundedRect(28, 28, 30, 30, perceivedRounding);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#2C261F";
      ctx.font = "600 12px Inter, sans-serif";
      ctx.fillText(normDist > 0.55 ? "Appare rotonda" : "Appare quadrata", 68, 41);
      ctx.fillStyle = "#5A5043";
      ctx.font = "400 11px Inter, sans-serif";
      ctx.fillText(
        normDist > 0.55 ? "Spigoli smussati dall'aria" : "Spigoli netti e intatti",
        68,
        57
      );

      // Draw eye at left
      ctx.fillStyle = "#FFFDF8";
      ctx.strokeStyle = "#2C261F";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(eyeX, eyeY, 18, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#4B89AC";
      ctx.beginPath();
      ctx.arc(eyeX + 3, eyeY, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2C261F";
      ctx.beginPath();
      ctx.arc(eyeX + 4, eyeY, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [distance]);

  const estimatedSteps = Math.round(10 + ((distance - 10) / 90) * 990);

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
        {/* Intro quote */}
        <section className="max-w-3xl">
          <p className="font-prosa italic text-2xl sm:text-3xl text-[#2C261F] leading-relaxed">
            «Tutte le sensazioni sono veritiere; l&apos;errore nasce soltanto quando l&apos;opinione si aggiunge a ciò che ancora attende conferma.»
          </p>
          <p className="mt-3 text-sm sm:text-base text-[#5A5043] leading-relaxed">
            Prima di giudicare, osserva e tocca. Nella filosofia del Giardino (la <em>Canonica</em>), i nostri sensi sono messaggeri fedeli: non inventano nulla, registrano l&apos;urto reale della luce e dei corpi.
          </p>
        </section>

        {/* Prova I: Il remo immerso */}
        <section className="bg-[#FFFDF8] border border-[#E3D8C4] rounded-2xl p-6 sm:p-8 shadow-[0_4px_20px_rgba(44,38,31,0.04)]">
          <div className="flex flex-col lg:flex-row gap-8 items-stretch">
            <div className="lg:w-3/5 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="font-epigrafe text-xs tracking-widest uppercase text-[#4B89AC]">
                  Prova I · Il remo nell&apos;acqua
                </span>
                <span className="text-xs text-[#6B5F4F] tabular-nums">
                  Immersione: {immersion}%
                </span>
              </div>

              <div className="relative rounded-xl overflow-hidden border border-[#DDD0B8] bg-[#FAF5EB] flex-1 min-h-[290px]">
                <canvas
                  ref={oarCanvasRef}
                  className="w-full h-full block min-h-[290px]"
                />
              </div>
            </div>

            <div className="lg:w-2/5 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <h2 className="text-2xl sm:text-3xl font-semibold text-[#2C261F]">
                  Spezzato alla vista, diritto alla mano
                </h2>
                <p className="text-sm sm:text-base text-[#5A5043] leading-relaxed">
                  Immergi il remo nella fonte e osserva come la luce si piega attraversando l&apos;acqua. L&apos;occhio riceve davvero quell&apos;immagine deviata; ma se affidi la verifica alla mano, scopri che il legno non si è mai spezzato.
                </p>

                {/* Controls */}
                <div className="pt-2 space-y-5">
                  <div>
                    <label
                      htmlFor="immersion-slider"
                      className="flex items-center justify-between text-xs font-medium text-[#2C261F] mb-2"
                    >
                      <span>Profondità d&apos;immersione</span>
                      <span className="tabular-nums text-[#4B89AC]">{immersion}%</span>
                    </label>
                    <input
                      id="immersion-slider"
                      type="range"
                      min={0}
                      max={100}
                      value={immersion}
                      onChange={(e) => setImmersion(Number(e.target.value))}
                      className="w-full garden-slider"
                    />
                  </div>

                  <div>
                    <p className="text-xs font-medium text-[#2C261F] mb-2">
                      Scegli quale senso interrogare
                    </p>
                    <div className="grid grid-cols-2 gap-2 p-1 bg-[#EFE6D5] rounded-xl">
                      <button
                        type="button"
                        onClick={() => setSenseMode("sight")}
                        className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          senseMode === "sight"
                            ? "bg-[#FFFDF8] text-[#2C261F] shadow-sm"
                            : "text-[#5A5043] hover:text-[#2C261F]"
                        }`}
                      >
                        <Eye className="w-4 h-4 text-[#4B89AC]" />
                        <span>Osserva con la vista</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSenseMode("touch")}
                        className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          senseMode === "touch"
                            ? "bg-[#FFFDF8] text-[#2C261F] shadow-sm"
                            : "text-[#5A5043] hover:text-[#2C261F]"
                        }`}
                      >
                        <Hand className="w-4 h-4 text-[#556B2F]" />
                        <span>Verifica col tatto</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#FAF5EB] border border-[#E3D8C4] text-sm text-[#5A5043] leading-relaxed">
                {senseMode === "sight"
                  ? "La vista non ti inganna: testimonia esattamente il raggio di luce rifratto dall'acqua. L'errore nascerebbe solo se concludessi che il legno è curvo."
                  : "Il tatto conferma la continuità materiale del remo lungo una linea retta di 180°. Integrare i sensi libera dall'illusione."}
              </div>
            </div>
          </div>
        </section>

        {/* Prova II: La torre lontana e vicina */}
        <section className="bg-[#FFFDF8] border border-[#E3D8C4] rounded-2xl p-6 sm:p-8 shadow-[0_4px_20px_rgba(44,38,31,0.04)]">
          <div className="flex flex-col lg:flex-row-reverse gap-8 items-stretch">
            <div className="lg:w-3/5 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="font-epigrafe text-xs tracking-widest uppercase text-[#4B89AC]">
                  Prova II · I simulacri (Eidola)
                </span>
                <span className="text-xs text-[#6B5F4F] tabular-nums">
                  Distanza: {estimatedSteps} passi
                </span>
              </div>

              <div className="relative rounded-xl overflow-hidden border border-[#DDD0B8] bg-[#FAF5EB] flex-1 min-h-[280px]">
                <canvas
                  ref={towerCanvasRef}
                  className="w-full h-full block min-h-[280px]"
                />
              </div>
            </div>

            <div className="lg:w-2/5 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <h2 className="text-2xl sm:text-3xl font-semibold text-[#2C261F]">
                  Perché una torre quadrata appare rotonda da lontano
                </h2>
                <p className="text-sm sm:text-base text-[#5A5043] leading-relaxed">
                  Da ogni corpo si staccano sottilissimi veli di atomi chiamati <em>eidola</em> (simulacri). Viaggiando attraverso l&apos;aria su lunghe distanze, gli spigoli vengono smussati dagli urti: all&apos;occhio giunge così una forma arrotondata, finché non ti avvicini.
                </p>

                <div className="pt-2">
                  <label
                    htmlFor="distance-slider"
                    className="flex items-center justify-between text-xs font-medium text-[#2C261F] mb-2"
                  >
                    <span>Distanza dalla torre</span>
                    <span className="tabular-nums text-[#4B89AC]">
                      {estimatedSteps} passi
                    </span>
                  </label>
                  <input
                    id="distance-slider"
                    type="range"
                    min={10}
                    max={100}
                    value={distance}
                    onChange={(e) => setDistance(Number(e.target.value))}
                    className="w-full garden-slider"
                  />
                  <div className="flex justify-between text-[11px] text-[#7B6E5D] mt-1.5">
                    <span>Vicino (spigoli netti)</span>
                    <span>Lontano (spigoli smussati)</span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#FAF5EB] border border-[#E3D8C4] text-sm text-[#5A5043] leading-relaxed">
                {distance > 58
                  ? "Da lontano gli eidola giungono smussati: sospendi il giudizio in attesa di una visione ravvicinata."
                  : "Da vicino il simulacro attraversa poca aria e conserva gli angoli retti della pietra."}
              </div>
            </div>
          </div>
        </section>
      </main>

      <PlaceFooterNav currentPlaceId={place.id} />
    </div>
  );
};
