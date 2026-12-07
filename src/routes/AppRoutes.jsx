import { Routes, Route } from "react-router-dom";
import Dashboard from "../pages/Dashboard";
import EntityList from "../pages/EntityList";
import EntityDetail from "../pages/EntityDetail";
import NotFound from "../pages/NotFound";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

/**
 * @returns {JSX.Element} Conjunto de rutas.
 */
function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={<Dashboard />} />
      <Route path="/:entidad" element={<EntityList />} />
      <Route path="/:entidad/:id" element={<EntityDetail />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;