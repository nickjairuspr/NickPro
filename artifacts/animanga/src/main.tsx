import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

const root = createRoot(document.getElementById("root")!);
root.render(<App />);

// Hide the inline HTML loader after React first paint
requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    if (typeof window.__hideLoader === "function") {
      window.__hideLoader();
    }
  });
});

declare global {
  interface Window {
    __hideLoader?: () => void;
  }
}
