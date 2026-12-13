import AppRoutes from "./routes/AppRoutes";
import { AuthProvider } from "./context/AuthContext";

/**
 * @returns {JSX.Element}
 */
function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;