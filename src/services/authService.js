// Agrupa las llamadas a la API relacionadas con el inicio de sesión, registro y gestión de la autenticación.
import apiClient from "./apiClient";
/**
 * @param {{username: string, password: string}} credentials 
 * @returns {Promise<{token_type: string, access_token: string, expires_in: number,
 *   refresh_token: string, scope: string}>}
 */
export async function login(credentials) {
  const { data } = await apiClient.post("/auth/login", credentials);
  return data;
}

/**
 * @param {{username: string, email: string, password: string}} userData
 * @returns {Promise<object>}
 */
export async function register(userData) {
  const { data } = await apiClient.post("/auth/register", userData);
  return data;
}

/**
 * @returns {Promise<object>}
 */
export async function getCurrentUser() {
  const { data } = await apiClient.get("/auth/me");
  return data;
}