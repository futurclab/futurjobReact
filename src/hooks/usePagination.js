import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import apiClient from "../services/apiClient";

/**
 * Hook personalizado para gestionar la paginación de entidades.
 *
 * Recibe la URL de un endpoint que devuelve un objeto Page de Spring.
 *
 * @param {string} url URL del endpoint que devuelve los registros.
 * @param {number} size Número de registros que se mostrarán por página.
 * @returns {object} Página actual, registros, información de paginación
 * y funciones para avanzar o retroceder.
 */
function usePagination(url, size = 10) {
  /**
   * Número de página actual.
   * Spring comienza a contar las páginas desde 0.
   */
  const [currentPage, setCurrentPage] = useState(0);

  /**
   * Consulta los registros de la página actual utilizando React Query.
   */
  const query = useQuery({
    queryKey: ["entities", url, currentPage, size],

    queryFn: async () => {
      const { data } = await apiClient.get(url, {
        params: {
          page: currentPage,
          size: size,
        },
      });

      return data;
    },

    enabled: Boolean(url),
    placeholderData: keepPreviousData,
  });

  // Registros que devuelve Spring dentro de content.
  const items = query.data?.content ?? [];

  // Comprueba si estamos en la primera o última página.
  const isFirstPage = query.data?.first ?? true;
  const isLastPage = query.data?.last ?? true;

  /**
   * Avanza a la siguiente página si todavía quedan registros.
   */
  const nextPage = () => {
    if (query.data && !query.data.last) {
      setCurrentPage((previousPage) => previousPage + 1);
    }
  };

  /**
   * Retrocede a la página anterior si no estamos en la primera.
   */
  const previousPage = () => {
    if (query.data && !query.data.first) {
      setCurrentPage((previousPage) => previousPage - 1);
    }
  };

  return {
    page: currentPage,
    items,
    totalPages: query.data?.totalPages ?? 0,
    totalElements: query.data?.totalElements ?? 0,
    isFirstPage,
    isLastPage,
    nextPage,
    previousPage,
    isLoading: query.isPending,
    isFetching: query.isFetching,
    error: query.error,
  };
}

export default usePagination;