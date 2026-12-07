import AppRoutes from "./routes/AppRoutes";
import { AuthProvider } from "./context/AuthContext";

/**
 * Componente raíz de la aplicación. Proporciona el contexto de autenticación a todas las rutas.
 * @returns {JSX.Element} La app con su contexto y sus rutas.
 */
function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;