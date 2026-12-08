import React, { useEffect, useRef, useState } from "react";
import { RotateCcw, Wind } from "lucide-react";
import { getPlaceByRoute } from "../data/gardenPlaces";
import { useGarden } from "../context/GardenContext";
import { PlaceThreshold } from "../components/PlaceThreshold";
import { PlaceFooterNav, PlaceHeader } from "../components/PlaceNavigation";

interface Atom {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  swerved: boolean;
  bondedTimer: number;
}

interface Bond {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
}

const ATOM_COLORS = ["#556B2F", "#C66B49", "#C59B42", "#4B89AC", "#7A6A53"];

export const UlivetoPage: React.FC = () => {
  const place = getPlaceByRoute("/mondo")!;
  const {
    markVisited,
    hasSeenThreshold,
    markThresholdSeen,
    resetThresholdForReplay,
    thresholdReplayCounter,
  } = useGarden();

  const [showThreshold, setShowThreshold] = useState(() => !hasSeenThreshold(place.id));
  const [clinamenEnabled, setClinamenEnabled] = useState(false);
  const [intensity, setIntensity] = useState(45);
  const [encounters, setEncounters] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const clinamenRef = useRef(clinamenEnabled);
  const intensityRef = useRef(intensity);
  const impulseQueueRef = useRef(0);
  const resetQueueRef = useRef(false);

  clinamenRef.current = clinamenEnabled;
  intensityRef.current = intensity;

  useEffect(() => {
    markVisited(place.route);
  }, [markVisited, place.route]);

  useEffect(() => {
    if (thresholdReplayCounter[place.id]) {
      setShowThreshold(true);
    }
  }, [thresholdReplayCounter, place.id]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const createAtoms = (w: number, h: number): Atom[] => {
      const cols = 10;
      const list: Atom[] = [];
      for (let i = 0; i < 50; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        list.push({
          x: (w / (cols + 1)) * (col + 1),
          y: (h / 5) * row + Math.random() * 24,
          vx: 0,
          vy: 1.45,
          r: 4.5 + (i % 3) * 1.4,
          color: ATOM_COLORS[i % ATOM_COLORS.length],
          swerved: false,
          bondedTimer: 0,
        });
      }
      return list;
    };

    let width = 680;
    let height = 380;
    let atoms: Atom[] = createAtoms(width, height);
    let bonds: Bond[] = [];
    let rafId = 0;

    const tick = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(320, rect.width);
      const h = Math.max(320, rect.height);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        width = w;
        height = h;
        atoms = createAtoms(w, h);
      }

      if (resetQueueRef.current) {
        resetQueueRef.current = false;
        atoms = createAtoms(w, h);
        bonds = [];
      }

      // Handle manual "Soffio di Clinamen" impulse
      if (impulseQueueRef.current > 0) {
        impulseQueueRef.current = 0;
        const strength = 0.8 + (intensityRef.current / 100) * 1.8;
        atoms.forEach((a, idx) => {
          if (idx % 2 === 0 || Math.random() < 0.65) {
            a.vx += (Math.random() > 0.5 ? 1 : -1) * strength * (0.6 + Math.random() * 0.7);
            a.swerved = true;
          }
        });
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Warm cream-olive void background
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#FAF5EB");
      bg.addColorStop(1, "#EFE6D5");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle vertical rain guide lines to show parallel necessity
      ctx.strokeStyle = "rgba(197, 155, 66, 0.14)";
      ctx.lineWidth = 1;
      for (let gx = w / 11; gx < w; gx += w / 11) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }

      const active = clinamenRef.current;
      const prob = (intensityRef.current / 100) * 0.018;
      let newEncounters = 0;

      // Update atoms
      for (const a of atoms) {
        if (active && Math.random() < prob) {
          const kick = (0.35 + (intensityRef.current / 100) * 1.15) * (Math.random() > 0.5 ? 1 : -1);
          a.vx += kick;
          a.swerved = true;
        } else if (!active) {
          // Gradually return to pure vertical rain if clinamen disabled
          a.vx *= 0.94;
          if (Math.abs(a.vx) < 0.04) {
            a.vx = 0;
            a.swerved = false;
          }
        }

        // Gentle horizontal damping so clusters linger
        a.vx *= 0.992;
        a.vx = Math.max(-3.2, Math.min(3.2, a.vx));

        a.x += a.vx;
        a.y += a.vy;

        if (a.x < a.r + 8) {
          a.x = a.r + 8;
          a.vx = Math.abs(a.vx) * 0.85;
        } else if (a.x > w - a.r - 8) {
          a.x = w - a.r - 8;
          a.vx = -Math.abs(a.vx) * 0.85;
        }

        if (a.y > h + a.r) {
          a.y = -a.r;
        }

        if (a.bondedTimer > 0) a.bondedTimer -= 1;
      }

      // Collision & aggregate formation
      for (let i = 0; i < atoms.length; i++) {
        for (let j = i + 1; j < atoms.length; j++) {
          const a = atoms[i];
          const b = atoms[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const distSq = dx * dx + dy * dy;
          const minDist = a.r + b.r + 2;

          if (distSq < minDist * minDist && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const nx = dx / dist;
            const ny = dy / dist;

            // Separate overlap
            const overlap = (minDist - dist) * 0.5;
            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;

            // Elastic exchange along normal
            const dvx = a.vx - b.vx;
            const dvy = a.vy - b.vy;
            const rel = dvx * nx + dvy * ny;
            if (rel > 0) {
              a.vx -= rel * nx * 0.85;
              a.vy -= rel * ny * 0.35;
              b.vx += rel * nx * 0.85;
              b.vy += rel * ny * 0.35;

              a.vy = Math.max(0.8, Math.min(2.2, a.vy));
              b.vy = Math.max(0.8, Math.min(2.2, b.vy));
            }

            if (a.bondedTimer === 0 || b.bondedTimer === 0) {
              newEncounters += 1;
              a.bondedTimer = 28;
              b.bondedTimer = 28;
              bonds.push({
                x1: a.x,
                y1: a.y,
                x2: b.x,
                y2: b.y,
                life: 36,
              });
            }
          }
        }
      }

      if (newEncounters > 0) {
        setEncounters((prev) => prev + newEncounters);
      }

      // Draw golden aggregate bonds
      bonds = bonds.filter((bond) => bond.life > 0);
      for (const bond of bonds) {
        const alpha = bond.life / 36;
        ctx.strokeStyle = `rgba(197, 155, 66, ${alpha * 0.85})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(bond.x1, bond.y1);
        ctx.lineTo(bond.x2, bond.y2);
        ctx.stroke();

        const mx = (bond.x1 + bond.x2) * 0.5;
        const my = (bond.y1 + bond.y2) * 0.5;
        ctx.fillStyle = `rgba(197, 155, 66, ${alpha * 0.28})`;
        ctx.beginPath();
        ctx.arc(mx, my, 12 * (1.2 - alpha * 0.4), 0, Math.PI * 2);
        ctx.fill();

        bond.life -= 1;
      }

      // Draw atoms
      for (const a of atoms) {
        if (a.bondedTimer > 0) {
          ctx.fillStyle = "rgba(197, 155, 66, 0.28)";
          ctx.beginPath();
          ctx.arc(a.x, a.y, a.r + 5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = a.color;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#FFFDF8";
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.restore();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleReset = () => {
    resetQueueRef.current = true;
    setEncounters(0);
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

      <PlaceHeader
        place={place}
        onReplayThreshold={() => {
          resetThresholdForReplay(place.id);
          setShowThreshold(true);
        }}
      />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-12 pb-20">
        {/* Simulation Split */}
        <section className="bg-[#FFFDF8] border border-[#E3D8C4] rounded-2xl p-6 sm:p-8 shadow-[0_4px_20px_rgba(44,38,31,0.04)]">
          <div className="flex flex-col lg:flex-row gap-8 items-stretch">
            <div className="lg:w-3/5 flex flex-col">
              <div className="flex items-center justify-between gap-4 mb-3">
                <span className="font-epigrafe text-xs tracking-widest uppercase text-[#556B2F]">
                  Simulazione nel vuoto (Inane)
                </span>
                <span className="text-xs font-medium text-[#2C261F] tabular-nums">
                  Aggregati formati: {encounters}
                </span>
              </div>

              <div className="relative rounded-xl overflow-hidden border border-[#DDD0B8] bg-[#FAF5EB] flex-1 min-h-[340px]">
                <canvas
                  ref={canvasRef}
                  className="w-full h-full block min-h-[340px]"
                />
              </div>
            </div>

            <div className="lg:w-2/5 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <h2 className="text-2xl sm:text-3xl font-semibold text-[#2C261F]">
                  Caduta parallela o deviazione creativa
                </h2>
                <p className="text-sm sm:text-base text-[#5A5043] leading-relaxed">
                  Nel vuoto infinito gli atomi piovono dall&apos;alto in linee parallele, senza mai toccarsi. Solo una minima deviazione spontanea — il <em>clinamen</em> — li fa incontrare, dando origine ai corpi, al mondo e alla nostra libertà.
                </p>

                {/* Clinamen toggle */}
                <div className="flex items-center justify-between p-4 rounded-xl bg-[#FAF5EB] border border-[#DDD0B8]">
                  <div>
                    <p className="text-sm font-semibold text-[#2C261F]">Attiva il Clinamen</p>
                    <p className="text-xs text-[#5A5043]">
                      {clinamenEnabled
                        ? "Deviazione attiva: gli atomi s'incontrano"
                        : "Solo caduta parallela e determinismo"}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={clinamenEnabled}
                    onClick={() => setClinamenEnabled((v) => !v)}
                    className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer shrink-0 ${
                      clinamenEnabled ? "bg-[#556B2F]" : "bg-[#D1C4AC]"
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-[#FFFDF8] shadow transition-transform ${
                        clinamenEnabled ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                {/* Intensity slider */}
                <div>
                  <label
                    htmlFor="clinamen-intensity"
                    className="flex items-center justify-between text-xs font-medium text-[#2C261F] mb-2"
                  >
                    <span>Intensità della deviazione</span>
                    <span className="tabular-nums text-[#556B2F]">{intensity}%</span>
                  </label>
                  <input
                    id="clinamen-intensity"
                    type="range"
                    min={10}
                    max={100}
                    value={intensity}
                    onChange={(e) => setIntensity(Number(e.target.value))}
                    className="w-full garden-slider"
                  />
                </div>

                {/* Action buttons */}
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (!clinamenEnabled) setClinamenEnabled(true);
                      impulseQueueRef.current += 1;
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#556B2F] hover:bg-[#445724] text-[#FFFDF8] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[44px]"
                  >
                    <Wind className="w-4 h-4" />
                    <span>Soffio di Clinamen</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#EFE6D5] hover:bg-[#E2D4BC] text-[#2C261F] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[44px]"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Azzera</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Libero arbitrio vs determinismo */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
          <div className="bg-[#FFFDF8] border border-[#E3D8C4] rounded-xl p-6 sm:p-7">
            <p className="font-epigrafe text-xs tracking-widest uppercase text-[#8C6D3F] mb-2">
              Senza Clinamen
            </p>
            <h3 className="text-2xl font-semibold text-[#2C261F] mb-3">
              La catena del destino necessario
            </h3>
            <p className="text-sm sm:text-base text-[#5A5043] leading-relaxed">
              Se ogni movimento fosse interamente causato da quello precedente — come pensavano i fisici deterministi — non vi sarebbe né incontro creativo nella materia né responsabilità nelle nostre scelte. Tutto sarebbe già scritto.
            </p>
          </div>

          <div className="bg-[#FFFDF8] border border-[#E3D8C4] rounded-xl p-6 sm:p-7">
            <p className="font-epigrafe text-xs tracking-widest uppercase text-[#556B2F] mb-2">
              Con il Clinamen
            </p>
            <h3 className="text-2xl font-semibold text-[#2C261F] mb-3">
              La radice fisica del libero arbitrio
            </h3>
            <p className="text-sm sm:text-base text-[#5A5043] leading-relaxed">
              Epicuro introduce nella natura stessa un principio di spontaneità: in un istante e in un punto non prevedibili, l&apos;atomo scarta appena. È questo piccolissimo scarto che rende possibile dire «Dipende da noi».
            </p>
          </div>
        </section>
      </main>

      <PlaceFooterNav currentPlaceId={place.id} />
    </div>
  );
};
