import React from "react";
import { isTauri } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./style.css";
import { initializeTheme } from "./theme";
import { translateUi, uiLocale } from "./localization.ts";
document.documentElement.lang = uiLocale;
document.title = translateUi("万卷图 · 校园地图工作室");
if (isTauri()) {
  void getCurrentWindow().setTitle(document.title).catch(() => {
    // The HTML title is still localized if the window manager rejects the update.
  });
}
initializeTheme();
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
