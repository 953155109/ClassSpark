import { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { syncLangFromSearch } from "./i18n/useT";

const LandingPage = lazy(() =>
  import("./pages/LandingPage").then((m) => ({ default: m.LandingPage })),
);
const QuickLaunchPage = lazy(() =>
  import("./pages/QuickLaunchPage").then((m) => ({ default: m.QuickLaunchPage })),
);
const ClassroomPage = lazy(() =>
  import("./pages/ClassroomPage").then((m) => ({ default: m.ClassroomPage })),
);
const GuidePage = lazy(() =>
  import("./pages/GuidePage").then((m) => ({ default: m.GuidePage })),
);
const TrustPage = lazy(() =>
  import("./pages/TrustPage").then((m) => ({ default: m.TrustPage })),
);
const StudioPage = lazy(() =>
  import("./pages/StudioPage").then((m) => ({ default: m.StudioPage })),
);
const PlayPage = lazy(() =>
  import("./pages/PlayPage").then((m) => ({ default: m.PlayPage })),
);
const JoinRoomPage = lazy(() =>
  import("./pages/JoinRoomPage").then((m) => ({ default: m.JoinRoomPage })),
);

function LangQuerySync() {
  const location = useLocation();
  useEffect(() => {
    syncLangFromSearch(location.search);
  }, [location.search]);
  return null;
}

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 shadow-sm">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
        <span>Loading ClassSpark...</span>
      </div>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <LangQuerySync />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/launch" element={<QuickLaunchPage />} />
          <Route path="/classroom" element={<ClassroomPage />} />
          <Route path="/guide" element={<GuidePage />} />
          <Route path="/trust" element={<TrustPage />} />
          <Route path="/app" element={<StudioPage />} />
          <Route path="/play/:deckId" element={<PlayPage />} />
          <Route path="/join/:roomCode" element={<JoinRoomPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
