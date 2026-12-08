import { useParams } from "react-router-dom";
import usePagination from "../hooks/usePagination";
import { getEntityConfig } from "../config/entities";
import GetEntity from "../components/entities/GetEntity";
import CrearEntidad from "../components/entities/CrearEntidad";
import ErrorMessage from "../components/common/ErrorMessage";
import NotFound from "./NotFound";

/**
 * Panel de administración de una entidad (/:entidad). Muestra el formulario para crear registros
 * y el listado paginado, con cada registro en una tarjeta GetEntity. Si la entidad no está
 * configurada, muestra la página 404.
 * @returns {JSX.Element} Panel de la entidad.
 */
function EntityList() {
  const { entidad } = useParams();
  const config = getEntityConfig(entidad);

  const { page, items, totalPages, totalElements, isFirstPage, isLastPage, nextPage, previousPage, isLoading, isFetching, error } =
    usePagination(config ? `/${config.path}` : null, 6);

  if (!config) return <NotFound />;

  return (
    <section>
      <div className="page-header">
        <h1>{config.label}</h1>
        <span className="page-subtitle">{totalElements} registros</span>
      </div>

      <CrearEntidad entidad={entidad} fields={config.fields} />

      {isLoading && <p className="page-message">Cargando registros...</p>}
      <ErrorMessage error={error} />

      {!isLoading && !error && items.length === 0 && (
        <p className="page-message">No hay registros todavía.</p>
      )}

      <div className="entity-list">
        {items.map((item) => (
          <GetEntity key={item[config.idField]} entity={item} entidad={entidad} />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button type="button" className="btn btn-outline" onClick={previousPage} disabled={isFirstPage}>
            Anterior
          </button>
          <span>
            Página {page + 1} de {totalPages}
          </span>
          <button type="button" className="btn btn-outline" onClick={nextPage} disabled={isLastPage}>
            Siguiente
          </button>
        </div>
      )}

      {isFetching && !isLoading && <p className="page-message">Actualizando...</p>}
    </section>
  );
}

export default EntityList;