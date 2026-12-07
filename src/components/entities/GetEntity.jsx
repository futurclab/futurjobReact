import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import apiClient from "../../services/apiClient";

/**
 * Componente que muestra un registro de una entidad en una tarjeta.
 *
 * Permite acceder a los detalles del registro y eliminarlo.
 *
 * @param {object} props Propiedades del componente.
 * @param {object} props.entity Datos del registro que se va a mostrar.
 * @param {string} props.entidad Nombre de la entidad a la que pertenece.
 * @returns {JSX.Element} Tarjeta con los datos del registro.
 */
function GetEntity({ entity, entidad }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  /**
   * Mutación para eliminar un registro mediante la API.
   */
  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiClient.delete(`/${entidad}/${entity.id}`);
    },

    onSuccess: () => {
      // Actualiza los listados después de eliminar el registro.
      queryClient.invalidateQueries({
        queryKey: ["entities"],
      });
    },
  });

  /**
   * Elimina el registro después de solicitar confirmación.
   */
  const handleDelete = () => {
    const confirmed = window.confirm(
      `¿Estás seguro de que quieres eliminar este registro?`
    );

    if (confirmed) {
      deleteMutation.mutate();
    }
  };

  // Busca un nombre para mostrar en la tarjeta.
  const entityName =
    entity.nombre ||
    entity.name ||
    entity.username ||
    entity.email ||
    `Registro ${entity.id}`;

  return (
    <article className="entity-card">
      <h3>
        <span
          className="entity-link"
          role="link"
          tabIndex={0}
          onClick={() => navigate(`/${entidad}/${entity.id}`)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              navigate(`/${entidad}/${entity.id}`);
            }
          }}
        >
          {entityName}
        </span>
      </h3>

      <p>ID: {entity.id}</p>

      <button
        type="button"
        onClick={handleDelete}
        disabled={deleteMutation.isPending}
      >
        {deleteMutation.isPending ? "Eliminando..." : "Eliminar"}
      </button>

      {deleteMutation.isError && (
        <p className="error-message">
          No se ha podido eliminar el registro:{" "}
          {deleteMutation.error.response?.data?.message ||
            deleteMutation.error.message}
        </p>
      )}
    </article>
  );
}

export default GetEntity;