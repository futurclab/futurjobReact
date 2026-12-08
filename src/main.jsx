import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./index.css";
import "./styles/panel.css";
import App from "./App.jsx";

/**
 * Cliente de react-query compartido por toda la aplicación.
 * - queries: un solo reintento (para que los errores se muestren rápido) y sin recarga al
 *   volver a enfocar la ventana.
 * - mutations: sin reintentos, para no repetir por error un alta, edición o borrado.
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false },
    mutations: { retry: 0 },
  },
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>
);