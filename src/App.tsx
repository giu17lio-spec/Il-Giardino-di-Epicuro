import React from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { GardenProvider, useGarden } from "./context/GardenContext";
import { TopBar } from "./components/TopBar";
import { TransitionCurtain } from "./components/TransitionCurtain";
import { FloatingEpicuroButton } from "./components/FloatingEpicuroButton";
import { HomePage } from "./pages/HomePage";
import { FontePage } from "./pages/FontePage";
import { UlivetoPage } from "./pages/UlivetoPage";
import { OrtoPage } from "./pages/OrtoPage";
import { PergolaPage } from "./pages/PergolaPage";
import { GiocoPage } from "./pages/GiocoPage";
import { OggettiPage } from "./pages/OggettiPage";
import { DialoghiPage } from "./pages/DialoghiPage";

const AppShell: React.FC = () => {
  const { gateOpen } = useGarden();
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen bg-[#FAF5EB] text-[#2C261F]">
      {/* Hide top bar only while wooden gate is closed on / */}
      {gateOpen || pathname !== "/" ? <TopBar /> : null}

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/sensi" element={<FontePage />} />
        <Route path="/mondo" element={<UlivetoPage />} />
        <Route path="/paure" element={<OrtoPage />} />
        <Route path="/amici" element={<PergolaPage />} />
        <Route path="/gioco" element={<GiocoPage />} />
        <Route path="/oggetti" element={<OggettiPage />} />
        <Route path="/dialoghi" element={<DialoghiPage />} />
        <Route path="/dialoghi/:threadId" element={<DialoghiPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <FloatingEpicuroButton />
      <TransitionCurtain />
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <GardenProvider>
        <AppShell />
      </GardenProvider>
    </BrowserRouter>
  );
}
