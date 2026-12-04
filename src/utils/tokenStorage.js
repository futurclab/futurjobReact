/**
 * Funciones para leer, guardar y borrar los tokens de sesión en el localStorage.
 * Se centralizan aquí para que ningún otro archivo toque el localStorage directamente.
 */

/** Clave del localStorage donde se guarda el token de acceso (dura pocos minutos). */
const ACCESS_TOKEN_KEY = "access_token";

/** Clave del localStorage donde se guarda el token de refresco (dura varios días). */
const REFRESH_TOKEN_KEY = "refresh_token";

/**
 * Obtiene el token de acceso guardado.
 * @returns {string|null} El token, o null si no existe o el almacenamiento no está disponible.
 */
export function getAccessToken() {
  try {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  } catch {
    return null;
  }
}

/**
 * Obtiene el token de refresco guardado.
 * @returns {string|null} El token, o null si no existe o el almacenamiento no está disponible.
 */
export function getRefreshToken() {
  try {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  } catch {
    return null;
  }
}

/**
 * Guarda los tokens recibidos de la API. Si la respuesta no trae token de refresco,
 * se conserva el que ya había.
 * @param {{access_token: string, refresh_token?: string}} tokens Respuesta de login o refresh.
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
 * Elimina ambos tokens del almacenamiento (cierre de sesión).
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
