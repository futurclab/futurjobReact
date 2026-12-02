
import api from "./api";

// Iniciar sesión
export const login = async (credentials) => {
  const response = await api.post("/auth/login", credentials);
  return response.data;
};

// Registrar usuario
export const register = async (userData) => {
  const response = await api.post("/auth/register", userData);
  return response.data;
};

// Obtener usuario autenticado
export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};

// Renovar token
export const refreshToken = async (refreshTokenValue) => {
  const response = await api.post("/auth/refresh", {
    refreshToken: refreshTokenValue,
  });

  return response.data;
};
