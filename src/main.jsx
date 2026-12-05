import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource/readex-pro/400.css";
import "@fontsource/readex-pro/500.css";
import "@fontsource/readex-pro/600.css";
import "@fontsource/amiri/arabic-400.css";
import "@fontsource/amiri/arabic-700.css";
import "@fontsource/amiri-quran/arabic-400.css";
import App from "./App.jsx";
import { restoreSaved } from "./lib/storage";
import "./styles.css";

if (import.meta.env.VITE_HIRZ_SHOTS === "1") import("./shots.js");

restoreSaved().finally(() =>
  createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
  )
);
