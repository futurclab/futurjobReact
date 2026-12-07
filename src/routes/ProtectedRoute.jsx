import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

/**
 * Ruta protegida: solo deja ver las rutas hijas a un administrador con sesión iniciada.
 * - Mientras se recupera la sesión guardada, muestra un mensaje de carga.
 * - Sin sesión, redirige a /login recordando la página que se intentaba abrir.
 * @returns {JSX.Element} Las rutas hijas (Outlet), la carga o la redirección.
 */
function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <p className="page-message">Cargando sesión...</p>;
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <Outlet />;
}

export default ProtectedRoute;