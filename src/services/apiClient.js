// Configura el cliente HTTP utilizado para comunicarse con el backend. Centraliza la dirección de la API y el tratamiento común de las peticiones.
import axios from "axios";
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  saveTokens,
} from "../utils/tokenStorage";

export const LOGOUT_EVENT = "auth:logout";

const API_URL = import.meta.env.VITE_API_URL;

const AUTH_PATHS = ["/auth/login", "/auth/register", "/auth/refresh"];

/**
 * @param {string} [url=""]
 * @returns {boolean}
 */
const isAuthPath = (url = "") => AUTH_PATHS.some((path) => url.includes(path));


const apiClient = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

/**
 * @type {Promise<string>|null}
 */
let refreshPromise = null;

/**
 * @returns {Promise<string>}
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


apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token && !isAuthPath(config.url)) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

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
      if (refreshError.response) {
        clearTokens();
        window.dispatchEvent(new Event(LOGOUT_EVENT));
      }
      return Promise.reject(error);
    }
  }
);

export default apiClient;