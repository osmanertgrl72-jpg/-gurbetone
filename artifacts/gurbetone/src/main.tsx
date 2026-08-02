import { App } from "./App";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

// Temporary App export until we fix the default export in App.tsx if needed
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
