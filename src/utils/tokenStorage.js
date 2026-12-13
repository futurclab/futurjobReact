// Centraliza el guardado, lectura y borrado de los tokens de autenticación en el almacenamiento local del navegador.
const ACCESS_TOKEN_KEY = "access_token";

const REFRESH_TOKEN_KEY = "refresh_token";

/**
 * @returns {string|null}
 */
export function getAccessToken() {
  try {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  } catch {
    return null;
  }
}

/**
 * @returns {string|null} 
 */
export function getRefreshToken() {
  try {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  } catch {
    return null;
  }
}

/**
 * @param {{access_token: string, refresh_token?: string}} tokens
 * @returns {void}
 */
export function saveTokens({ access_token, refresh_token }) {
  try {
    localStorage.setItem(ACCESS_TOKEN_KEY, access_token);
    if (refresh_token) {
      localStorage.setItem(REFRESH_TOKEN_KEY, refresh_token);
    }
  } catch {
    // Si el almacenamiento falla (modo privado, cuota...) la sesión solo durará hasta recargar.
  }
}

/**
 * @returns {void}
 */
export function clearTokens() {
  try {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  } catch {
    // No hay nada que borrar si el almacenamiento no está disponible.
  }
}
