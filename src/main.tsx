import { createRoot } from "react-dom/client";
import App, { preloadRoute } from "./App.tsx";
import "./index.css";

const rootEl = document.getElementById("root")!;

preloadRoute(window.location.pathname)
  .catch(() => undefined)
  .finally(() => {
    createRoot(rootEl).render(<App />);
  });
