import { useParams } from "react-router-dom";
import usePagination from "../hooks/usePagination";

/**
 * Página que muestra los registros de una entidad.
 *
 * Obtiene el nombre de la entidad de la URL y utiliza usePagination
 * para consultar sus registros de forma paginada.
 *
 * @returns {JSX.Element} Listado paginado de la entidad.
 */
function EntityList() {
  const { entidad } = useParams();

  const {
    page,
    items,
    totalPages,
    totalElements,
    isFirstPage,
    isLastPage,
    nextPage,
    previousPage,
    isLoading,
    isFetching,
    error,
  } = usePagination(`/${entidad}`, 10);

  if (isLoading) {
    return <p>Cargando registros...</p>;
  }

  if (error) {
    return (
      <p className="error-message">
        Error al cargar los registros:{" "}
        {error.response?.data?.message || error.message}
      </p>
    );
  }

  return (
    <main>
      <h1>Lista de {entidad}</h1>

      <p>Total de registros: {totalElements}</p>

      {items.length === 0 ? (
        <p>No hay registros disponibles.</p>
      ) : (
        <section>
          {items.map((item, index) => (
            <article key={item.id ?? index}>
              <pre>{JSON.stringify(item, null, 2)}</pre>
            </article>
          ))}
        </section>
      )}

      <div>
        <button onClick={previousPage} disabled={isFirstPage}>
          Anterior
        </button>

        <span>
          {" "}Página {page + 1} de {totalPages}{" "}
        </span>

        <button
          onClick={nextPage}
          disabled={isLastPage || totalPages === 0}
        >
          Siguiente
        </button>
      </div>

      {isFetching && <p>Actualizando registros...</p>}
    </main>
  );
}

export default EntityList;