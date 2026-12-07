import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import apiClient from "../services/apiClient";
import GetEntityCard from "../components/entities/GetEntityCard";

/**
 * Página que muestra toda la información de un registro seleccionado.
 *
 * @returns {JSX.Element} Detalle de la entidad.
 */
function EntityDetail() {
  const { entidad, id } = useParams();
  const navigate = useNavigate();

  const {
    data: entity,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["entity", entidad, id],

    queryFn: async () => {
      const { data } = await apiClient.get(`/${entidad}/${id}`);
      return data;
    },

    enabled: Boolean(entidad && id),
  });

  if (isLoading) {
    return <p>Cargando información del registro...</p>;
  }

  if (error) {
    return (
      <p className="error-message">
        Error al obtener el registro:{" "}
        {error.response?.data?.message || error.message}
      </p>
    );
  }

  return (
    <main>
      <h1>Detalle de {entidad}</h1>

      <GetEntityCard entity={entity} />

      <button onClick={() => navigate(`/${entidad}`)}>
        Volver al listado
      </button>
    </main>
  );
}

export default EntityDetail;