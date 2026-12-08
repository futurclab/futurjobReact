import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import apiClient from "../services/apiClient";

/**
 * Hook personalizado que abstrae la paginación de un endpoint.
 *
 * Soporta las dos formas en que puede responder la API:
 * - Un objeto Page de Spring (`content`, `totalPages`, `totalElements`...): la paginación la hace
 *   el servidor y el hook pide `?page=N&size=M` en cada cambio de página.
 * - Una lista simple (array) con todos los registros: la paginación se hace en el navegador,
 *   cortando la lista por páginas.
 *
 * @param {string|null} url URL del endpoint (por ejemplo "/centers"). Si es null no se consulta.
 * @param {number} [size=10] Número de registros por página.
 * @returns {{
 *   page: number, items: Array, totalPages: number, totalElements: number,
 *   isFirstPage: boolean, isLastPage: boolean, nextPage: Function, previousPage: Function,
 *   isLoading: boolean, isFetching: boolean, error: Error|null
 * }} Página actual (empieza en 0), registros de esa página, datos de paginación y métodos para
 *   avanzar o retroceder.
 */
function usePagination(url, size = 10) {
  /** Página solicitada por el usuario. Se cuenta desde 0, como Spring. */
  const [requestedPage, setRequestedPage] = useState(0);

  const query = useQuery({
    queryKey: ["entities", url, requestedPage, size],
    queryFn: async () => {
      const { data } = await apiClient.get(url, { params: { page: requestedPage, size } });
      return data;
    },
    enabled: Boolean(url),
    // Mantiene los datos de la página anterior mientras llega la siguiente (sin parpadeos).
    placeholderData: keepPreviousData,
  });

  const data = query.data;
  /** true si la API devolvió una lista completa en lugar de un Page de Spring. */
  const isClientSide = Array.isArray(data);

  let items = [];
  let totalElements = 0;
  let totalPages = 0;
  let page = requestedPage;

  if (isClientSide) {
    totalElements = data.length;
    totalPages = Math.ceil(totalElements / size);
    // Si se borra el último registro de la última página, se retrocede a una página válida.
    page = Math.min(requestedPage, Math.max(totalPages - 1, 0));
    items = data.slice(page * size, page * size + size);
  } else if (data) {
    items = data.content ?? [];
    // Spring puede enviar los totales en la raíz o dentro de "page", según su configuración.
    totalPages = data.totalPages ?? data.page?.totalPages ?? 0;
    totalElements = data.totalElements ?? data.page?.totalElements ?? 0;
  }

  const isFirstPage = page === 0;
  const isLastPage = page + 1 >= totalPages;

  /** Pasa a la página siguiente si existe. */
  const nextPage = () => {
    if (!isLastPage) setRequestedPage(page + 1);
  };

  /** Vuelve a la página anterior si existe. */
  const previousPage = () => {
    if (!isFirstPage) setRequestedPage(page - 1);
  };

  return {
    page,
    items,
    totalPages,
    totalElements,
    isFirstPage,
    isLastPage,
    nextPage,
    previousPage,
    isLoading: query.isPending && Boolean(url),
    isFetching: query.isFetching,
    error: query.error,
  };
}

export default usePagination;