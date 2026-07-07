import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { Toaster } from 'react-hot-toast'
import "./index.css";
import "swiper/swiper-bundle.css";
import "flatpickr/dist/flatpickr.css";
import App from "./App.tsx";
import { AppWrapper } from "./components/common/PageMeta.tsx";
import { ThemeProvider } from "./context/ThemeContext.tsx";

// @ts-ignore
createRoot(document.getElementById("root")!).render(
  <StrictMode>
      <HelmetProvider>
          <BrowserRouter>
            <ThemeProvider>
              <AppWrapper>
                <App />
                <Toaster position="top-right" />
              </AppWrapper>
            </ThemeProvider>
          </BrowserRouter>
      </HelmetProvider>
  </StrictMode>,
);
