import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ClassroomPage } from "./pages/ClassroomPage";
import { GuidePage } from "./pages/GuidePage";
import { LandingPage } from "./pages/LandingPage";
import { PlayPage } from "./pages/PlayPage";
import { QuickLaunchPage } from "./pages/QuickLaunchPage";
import { StudioPage } from "./pages/StudioPage";
import { TrustPage } from "./pages/TrustPage";

export function App() {
  return (
    <BrowserRouter>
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
