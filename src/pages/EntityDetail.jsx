import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import apiClient from "../services/apiClient";
import { getEntityConfig } from "../config/entities";
import GetEntityCard from "../components/entities/GetEntityCard";
import ErrorMessage from "../components/common/ErrorMessage";
import NotFound from "./NotFound";

/**
 * Página de detalle de un registro (/:entidad/:id). Consulta el registro con react-query y
 * muestra todos sus atributos con GetEntityCard. Si la entidad no está configurada, muestra 404.
 * @returns {JSX.Element} Detalle del registro.
 */
function EntityDetail() {
  const { entidad, id } = useParams();
  const config = getEntityConfig(entidad);

  const { data: entity, isLoading, error } = useQuery({
    queryKey: ["entity", entidad, id],
    queryFn: async () => {
      const { data } = await apiClient.get(`/${entidad}/${id}`);
      return data;
    },
    enabled: Boolean(config),
  });

  if (!config) return <NotFound />;

  return (
    <section>
      <div className="page-header">
        <h1>Detalle de {config.singular.toLowerCase()}</h1>
        <Link className="btn btn-outline" to={`/${entidad}`}>
          Volver al listado
        </Link>
      </div>

      {isLoading && <p className="page-message">Cargando registro...</p>}
      <ErrorMessage error={error} />
      {entity && <GetEntityCard entity={entity} />}
    </section>
  );
}

export default EntityDetail;