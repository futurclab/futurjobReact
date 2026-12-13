// Hook personalizado para acceder de forma cómoda a los datos y funciones de autenticación.
import { useContext } from "react";
import { AuthContext } from "../context/authContextValue";

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth debe utilizarse dentro de AuthProvider");
  }

  return context;
}