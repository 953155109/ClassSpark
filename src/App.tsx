import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { syncLangFromSearch } from "./i18n/useT";
import { ClassroomPage } from "./pages/ClassroomPage";
import { GuidePage } from "./pages/GuidePage";
import { LandingPage } from "./pages/LandingPage";
import { PlayPage } from "./pages/PlayPage";
import { QuickLaunchPage } from "./pages/QuickLaunchPage";
import { StudioPage } from "./pages/StudioPage";
import { TrustPage } from "./pages/TrustPage";

function LangQuerySync() {
  const location = useLocation();
  useEffect(() => {
    syncLangFromSearch(location.search);
  }, [location.search]);
  return null;
}

export function App() {
  return (
    <BrowserRouter>
      <LangQuerySync />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/launch" element={<QuickLaunchPage />} />
        <Route path="/classroom" element={<ClassroomPage />} />
        <Route path="/guide" element={<GuidePage />} />
        <Route path="/trust" element={<TrustPage />} />
        <Route path="/app" element={<StudioPage />} />
        <Route path="/play/:deckId" element={<PlayPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
