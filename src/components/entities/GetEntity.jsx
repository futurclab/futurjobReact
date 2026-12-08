import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../services/apiClient";
import { getEntityConfig } from "../../config/entities";
import ErrorMessage from "../common/ErrorMessage";

/**
 * Tarjeta que muestra un registro de una entidad. El nombre del registro es un enlace a su página
 * de detalle (/:entidad/:id) y la tarjeta incluye el botón de borrar.
 *
 * @param {object} props Propiedades del componente.
 * @param {object} props.entity Datos del registro tal y como los devuelve la API.
 * @param {string} props.entidad Nombre de la entidad (por ejemplo "centers").
 * @returns {JSX.Element|null} Tarjeta del registro, o null si la entidad no está configurada.
 */
function GetEntity({ entity, entidad }) {
  const queryClient = useQueryClient();
  const config = getEntityConfig(entidad);

  /** Mutación que borra el registro y, al terminar, recarga los listados. */
  const deleteMutation = useMutation({
    mutationFn: () => apiClient.delete(`/${entidad}/${entity[config.idField]}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["entities"] }),
  });

  if (!config) return null;

  /** Pide confirmación y, si el usuario acepta, borra el registro. */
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