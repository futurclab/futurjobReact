import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../services/apiClient";
import { getEntityConfig } from "../../config/entities";
import ErrorMessage from "../common/ErrorMessage";

/**
 * @param {object} props
 * @param {object} props.entity
 * @param {string} props.entidad
 * @returns {JSX.Element|null}
 */
function GetEntity({ entity, entidad }) {
  const queryClient = useQueryClient();
  const config = getEntityConfig(entidad);

  const deleteMutation = useMutation({
    mutationFn: () => apiClient.delete(`/${entidad}/${entity[config.idField]}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["entities"] }),
  });

  if (!config) return null;


  const handleDelete = () => {
    if (window.confirm(`¿Seguro que quieres eliminar este registro de ${config.label}?`)) {
      deleteMutation.mutate();
    }
  };

  return (
    <article className="entity-card">
      <h3>
        <Link className="entity-link" to={`/${entidad}/${entity[config.idField]}`}>
          {entity[config.titleField]}
        </Link>
      </h3>

      <dl className="entity-fields">
        {config.fields
          .filter((field) => field.name !== config.titleField)
          .map((field) => (
            <div key={field.name}>
              <dt>{field.label}</dt>
              <dd>{entity[field.name]}</dd>
            </div>
          ))}
      </dl>

      <button
        type="button"
        className="btn btn-danger"
        onClick={handleDelete}
        disabled={deleteMutation.isPending}
      >
        {deleteMutation.isPending ? "Eliminando..." : "Eliminar"}
      </button>

      <ErrorMessage error={deleteMutation.error} />
    </article>
  );
}

export default GetEntity;