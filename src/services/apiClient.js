import axios from "axios";
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  saveTokens,
} from "../utils/tokenStorage";

/**
 * Evento que se lanza en `window` cuando la sesión ya no se puede recuperar (el refresco del token
 * falló). El AuthContext lo escucha para limpiar el estado y volver al login.
 */
export const LOGOUT_EVENT = "auth:logout";

/** URL base de la API, definida en el archivo .env (variable VITE_API_URL). */
const API_URL = import.meta.env.VITE_API_URL;

/** Rutas públicas de autenticación: no llevan token ni se reintentan con refresco. */
const AUTH_PATHS = ["/auth/login", "/auth/register", "/auth/refresh"];

/**
 * Indica si una URL es una de las rutas públicas de autenticación.
 * @param {string} [url=""] URL de la petición.
 * @returns {boolean} true si es login, registro o refresco.
 */
const isAuthPath = (url = "") => AUTH_PATHS.some((path) => url.includes(path));

/**
 * Cliente HTTP único de la aplicación. Todas las peticiones (a través de react-query) salen de
 * aquí, de modo que el token y la gestión de errores se definen una sola vez.
 */
const apiClient = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

/**
 * Promesa del refresco en curso. Si varias peticiones fallan a la vez por token caducado,
 * todas comparten un único refresco en vez de lanzar uno cada una.
 * @type {Promise<string>|null}
 */
let refreshPromise = null;

/**
 * Pide un nuevo token de acceso con el token de refresco y guarda el resultado.
 * Usa axios directamente (no apiClient) para no pasar por los interceptores.
 * @returns {Promise<string>} El nuevo token de acceso.
 */
function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = axios
      .post(`${API_URL}/auth/refresh`, { refreshToken: getRefreshToken() })
      .then(({ data }) => {
        saveTokens(data);
        return data.access_token;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

// Interceptor de petición: añade "Authorization: Bearer <token>" salvo en las rutas de auth.
apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token && !isAuthPath(config.url)) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor de respuesta: si el token caducó, lo refresca y repite la petición una vez.
// El backend responde 401 o 403 a un token caducado, por eso se contemplan ambos códigos.
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;

    const shouldRefresh =
      (status === 401 || status === 403) &&
      original &&
      !original._retried &&
      !isAuthPath(original.url) &&
      getRefreshToken();

    if (!shouldRefresh) {
      return Promise.reject(error);
    }

    original._retried = true;

    try {
      const newToken = await refreshAccessToken();
      original.headers.Authorization = `Bearer ${newToken}`;
      return apiClient(original);
    } catch (refreshError) {
      // Si el servidor rechazó el refresco, la sesión no es recuperable: se cierra.
      // Si no hubo respuesta (sin red), se conserva la sesión y se devuelve el error original.
      if (refreshError.response) {
        clearTokens();
        window.dispatchEvent(new Event(LOGOUT_EVENT));
      }
      return Promise.reject(error);
    }
  }
);

export default apiClient;