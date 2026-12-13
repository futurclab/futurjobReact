// Agrupa las peticiones HTTP para consultar y gestionar los registros de las entidades.
import apiClient from "./apiClient";

/**
 * Obtiene todos los registros de un endpoint como un array, tanto si la API devuelve una lista
 * simple como si devuelve un Page de Spring (en ese caso usa `content`). Se usa para cargar las
 * opciones de los desplegables y los datos auxiliares de los formularios.
 * @param {string} path Endpoint sin barra inicial (por ejemplo "branches").
 * @returns {Promise<Array>} Registros del endpoint.
 */
export async function fetchList(path) {
  const { data } = await apiClient.get(`/${path}`);
  return Array.isArray(data) ? data : (data?.content ?? []);
}