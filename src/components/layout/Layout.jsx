import { Outlet } from "react-router-dom";
import Header from "./Header";

/**
 * Estructura común de todas las páginas del panel: cabecera fija arriba y, debajo, el contenido
 * de la ruta activa (Outlet).
 * @returns {JSX.Element} Cabecera y contenido.
 */
function Layout() {
  return (
    <>
      <Header />
      <main className="app-content">
        <Outlet />
      </main>
    </>
  );
}

export default Layout;