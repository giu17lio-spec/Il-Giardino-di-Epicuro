import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const VISITED_STORAGE_KEY = "giardino_epicuro_visited_v1";
const GATE_SESSION_KEY = "giardino_epicuro_gate_open_v1";
const THRESHOLDS_SEEN_KEY = "giardino_epicuro_thresholds_seen_v1";

type CurtainPhase = "idle" | "entering" | "holding" | "leaving";

interface GardenContextValue {
  visitedPlaces: string[];
  markVisited: (route: string) => void;
  gateOpen: boolean;
  setGateOpen: (open: boolean) => void;
  curtainPhase: CurtainPhase;
  navigateWithCurtain: (to: string) => void;
  hasSeenThreshold: (placeId: string) => boolean;
  markThresholdSeen: (placeId: string) => void;
  resetThresholdForReplay: (placeId: string) => void;
  thresholdReplayCounter: Record<string, number>;
}

const GardenContext = createContext<GardenContextValue | null>(null);

export const GardenProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [visitedPlaces, setVisitedPlaces] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(VISITED_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [gateOpen, setGateOpenState] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(GATE_SESSION_KEY) === "true";
    } catch {
      return false;
    }
  });

  const [seenThresholds, setSeenThresholds] = useState<Record<string, boolean>>(() => {
    try {
      const raw = sessionStorage.getItem(THRESHOLDS_SEEN_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  const [thresholdReplayCounter, setThresholdReplayCounter] = useState<Record<string, number>>({});
  const [curtainPhase, setCurtainPhase] = useState<CurtainPhase>("idle");
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const setGateOpen = useCallback((open: boolean) => {
    setGateOpenState(open);
    try {
      sessionStorage.setItem(GATE_SESSION_KEY, open ? "true" : "false");
    } catch {
      // ignore storage quota errors
    }
  }, []);

  const markVisited = useCallback((route: string) => {
    setVisitedPlaces((prev) => {
      if (prev.includes(route)) return prev;
      const next = [...prev, route];
      try {
        localStorage.setItem(VISITED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const hasSeenThreshold = useCallback(
    (placeId: string) => Boolean(seenThresholds[placeId]),
    [seenThresholds]
  );

  const markThresholdSeen = useCallback((placeId: string) => {
    setSeenThresholds((prev) => {
      if (prev[placeId]) return prev;
      const next = { ...prev, [placeId]: true };
      try {
        sessionStorage.setItem(THRESHOLDS_SEEN_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const resetThresholdForReplay = useCallback((placeId: string) => {
    setSeenThresholds((prev) => {
      const next = { ...prev };
      delete next[placeId];
      try {
        sessionStorage.setItem(THRESHOLDS_SEEN_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    setThresholdReplayCounter((prev) => ({
      ...prev,
      [placeId]: (prev[placeId] || 0) + 1,
    }));
  }, []);

  const navigateWithCurtain = useCallback(
    (to: string) => {
      if (to === location.pathname) {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (prefersReduced) {
        navigate(to);
        window.scrollTo(0, 0);
        return;
      }

      clearTimers();
      setCurtainPhase("entering");

      const t1 = window.setTimeout(() => {
        setCurtainPhase("holding");
        navigate(to);
        window.scrollTo(0, 0);
      }, 420);

      const t2 = window.setTimeout(() => {
        setCurtainPhase("leaving");
      }, 740);

      const t3 = window.setTimeout(() => {
        setCurtainPhase("idle");
      }, 1180);

      timersRef.current.push(t1, t2, t3);
    },
    [location.pathname, navigate]
  );

  return (
    <GardenContext.Provider
      value={{
        visitedPlaces,
        markVisited,
        gateOpen,
        setGateOpen,
        curtainPhase,
        navigateWithCurtain,
        hasSeenThreshold,
        markThresholdSeen,
        resetThresholdForReplay,
        thresholdReplayCounter,
      }}
    >
      {children}
    </GardenContext.Provider>
  );
};

export function useGarden() {
  const ctx = useContext(GardenContext);
  if (!ctx) {
    throw new Error("useGarden deve essere utilizzato dentro GardenProvider");
  }
  return ctx;
}
