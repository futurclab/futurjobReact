import { useParams } from "react-router-dom";
import usePagination from "../hooks/usePagination";
import { getEntityConfig } from "../config/entities";
import GetEntity from "../components/entities/GetEntity";
import CrearEntidad from "../components/entities/CrearEntidad";
import ErrorMessage from "../components/common/ErrorMessage";
import NotFound from "./NotFound";

/**
 * Contenido del panel de una entidad: formulario para crear registros y listado paginado, con
 * cada registro en una tarjeta GetEntity. Si la entidad no está configurada, muestra la página 404.
 * @param {object} props Propiedades del componente.
 * @param {string} props.entidad Nombre de la entidad (por ejemplo "centers").
 * @returns {JSX.Element} Panel de la entidad.
 */
function EntityPanel({ entidad }) {
  const config = getEntityConfig(entidad);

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
  } = usePagination(config ? `/${config.path}` : null, 6);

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

/**
 * Panel de administración de una entidad (/:entidad). Usa la entidad de la URL como `key` del
 * panel: así, al pasar de una entidad a otra, React crea un panel nuevo y no se arrastran la
 * página, el formulario abierto ni los mensajes de éxito o de error de la entidad anterior.
 * @returns {JSX.Element} Panel de la entidad indicada en la URL.
 */
function EntityList() {
  const { entidad } = useParams();
  return <EntityPanel key={entidad} entidad={entidad} />;
}

export default EntityList;