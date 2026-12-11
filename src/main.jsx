import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { listenForPushSounds } from "./lib/sound";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import { CartProvider } from "./context/CartContext.jsx";
import { SettingsProvider } from "./context/SettingsContext.jsx";
import { Toaster } from "react-hot-toast";

// play a chime when a push notification arrives while the site is open
listenForPushSounds();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <SettingsProvider>
        <CartProvider>
          <App />
          <Toaster position="top-right" />
        </CartProvider>
      </SettingsProvider>
    </BrowserRouter>
  </StrictMode>,
);
