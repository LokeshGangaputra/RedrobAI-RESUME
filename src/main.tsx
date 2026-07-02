import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App.tsx";
import { ThemeAndDensityProvider } from "./context/ThemeAndDensityContext.tsx";
import { NotificationProvider } from "./context/NotificationContext.tsx";
import { SearchProvider } from "./context/SearchContext.tsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ThemeAndDensityProvider>
      <NotificationProvider>
        <SearchProvider>
          <App />
        </SearchProvider>
      </NotificationProvider>
    </ThemeAndDensityProvider>
  </React.StrictMode>
);

// Register Service Worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        console.log("ServiceWorker registration successful with scope: ", registration.scope);
      })
      .catch((err) => {
        console.error("ServiceWorker registration failed: ", err);
      });
  });
}

