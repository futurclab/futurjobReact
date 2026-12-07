import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import Dashboard from "../pages/Dashboard";
import EntityList from "../pages/EntityList";
import EntityDetail from "../pages/EntityDetail";
import NotFound from "../pages/NotFound";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

/**
 * Define todas las rutas de la aplicación.
 * - /login y /register son públicas.
 * - /, /:entidad y /:entidad/:id solo son accesibles para un administrador con sesión.
 * - Cualquier otra ruta muestra la página 404.
 * @returns {JSX.Element} Conjunto de rutas.
 */
function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/:entidad" element={<EntityList />} />
        <Route path="/:entidad/:id" element={<EntityDetail />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;