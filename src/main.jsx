import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, useLocation } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { Provider } from "react-redux";
import App from "./App.jsx";
import store from "./store/store.js";
import { I18nProvider } from "./i18n";
import { Toaster } from "./components/ui/toaster.jsx";
import { ConfirmProvider } from "./components/common/confirm-dialog.jsx";
import VisitTracker from "./components/common/visit-tracker.jsx";
import TopProgress from "./components/common/top-progress.jsx";
import { initTheme } from "./lib/theme";
import "./index.css";

initTheme();

// New page → start at the top (but keep position when only filters/query change).
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

createRoot(document.getElementById("root")).render(
  <HelmetProvider>
    <Provider store={store}>
      <I18nProvider>
        <ConfirmProvider>
          <BrowserRouter>
            <TopProgress />
            <ScrollToTop />
            <App />
            <VisitTracker />
            <Toaster />
          </BrowserRouter>
        </ConfirmProvider>
      </I18nProvider>
    </Provider>
  </HelmetProvider>,
);
