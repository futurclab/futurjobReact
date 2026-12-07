import apiClient from "./apiClient";

/**
 * Funciones de acceso a los endpoints de autenticación de la API de Spring.
 * Solo hacen la petición y devuelven los datos; el manejo del estado y de los errores
 * se hace en los hooks de react-query (useMutation / useQuery) que las llaman.
 */

/**
 * Inicia sesión.
 * @param {{username: string, password: string}} credentials Credenciales del usuario.
 * @returns {Promise<{token_type: string, access_token: string, expires_in: number,
 *   refresh_token: string, scope: string}>} Tokens devueltos por la API.
 */
export async function login(credentials) {
  const { data } = await apiClient.post("/auth/login", credentials);
  return data;
}

/**
 * Registra un usuario nuevo.
 * @param {{username: string, email: string, password: string}} userData Datos del registro.
 * @returns {Promise<object>} Usuario creado (UserDto, sin contraseña).
 */
export async function register(userData) {
  const { data } = await apiClient.post("/auth/register", userData);
  return data;
}

/**
 * Obtiene el usuario autenticado (el del token guardado), incluido su rol en `userRolName`.
 * @returns {Promise<object>} UserDto del usuario actual.
 */
export async function getCurrentUser() {
  const { data } = await apiClient.get("/auth/me");
  return data;
}