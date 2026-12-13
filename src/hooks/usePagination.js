// Hook personalizado que reúne la lógica de paginación para reutilizarla en los listados.
import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import apiClient from "../services/apiClient";

/**
 * @param {string|null} urll
 * @param {number} [size=10]
 * @returns {{
 *   page: number, items: Array, totalPages: number, totalElements: number,
 *   isFirstPage: boolean, isLastPage: boolean, nextPage: Function, previousPage: Function,
 *   isLoading: boolean, isFetching: boolean, error: Error|null
 * }}
 */
function usePagination(url, size = 10) {
  const [requestedPage, setRequestedPage] = useState(0);

  const query = useQuery({
    queryKey: ["entities", url, requestedPage, size],
    queryFn: async () => {
      const { data } = await apiClient.get(url, { params: { page: requestedPage, size } });
      return data;
    },
    enabled: Boolean(url),
    placeholderData: keepPreviousData,
  });

  const data = query.data;
  const isClientSide = Array.isArray(data);

  let items = [];
  let totalElements = 0;
  let totalPages = 0;
  let page = requestedPage;

  if (isClientSide) {
    totalElements = data.length;
    totalPages = Math.ceil(totalElements / size);
    page = Math.min(requestedPage, Math.max(totalPages - 1, 0));
    items = data.slice(page * size, page * size + size);
  } else if (data) {
    items = data.content ?? [];
    totalPages = data.totalPages ?? data.page?.totalPages ?? 0;
    totalElements = data.totalElements ?? data.page?.totalElements ?? 0;
  }

  const isFirstPage = page === 0;
  const isLastPage = page + 1 >= totalPages;

  const nextPage = () => {
    if (!isLastPage) setRequestedPage(page + 1);
  };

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