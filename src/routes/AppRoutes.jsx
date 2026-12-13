// Declara las rutas de la aplicación y relaciona cada dirección URL con su página correspondiente.
import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import Layout from "../components/layout/Layout";
import Dashboard from "../pages/Dashboard";
import EntityList from "../pages/EntityList";
import EntityDetail from "../pages/EntityDetail";
import NotFound from "../pages/NotFound";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

/**.
 * @returns {JSX.Element}
 */
function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/:entidad" element={<EntityList />} />
          <Route path="/:entidad/:id" element={<EntityDetail />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;