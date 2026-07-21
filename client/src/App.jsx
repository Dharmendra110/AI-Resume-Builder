import { lazy, Suspense } from "react";
import "./App.css";
import { Routes, Route } from "react-router";
// import Chat from "./pages/Chat";

const LandingPage = lazy(() => import("./pages/LandingPage"));
const HomePage = lazy(() => import("./pages/HomePage"));
const BuilderPage = lazy(() => import("./pages/BuilderPage"));
const PreviewPage = lazy(() => import("./components/builder/Preview"));
const TemplatesPage = lazy(() => import("./pages/TemplatesPage"));

function App() {
  return (
    <>
      <Suspense
        fallback={
          <div className="flex items-center justify-center h-screen text-xl font-semibold">
            Loading...
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<LandingPage />}></Route>
          <Route path="/homepage" element={<HomePage />}></Route>
          <Route path="/builderpage" element={<BuilderPage />}></Route>
          <Route path="/previewpage" element={<PreviewPage />}></Route>
          <Route path="/templates" element={<TemplatesPage />}></Route>

          {/* <Route path='/chat' element={<Chat />}> </Route> */}
        </Routes>
      </Suspense>
    </>
  );
}

export default App;
