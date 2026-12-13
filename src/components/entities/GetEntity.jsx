import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../services/apiClient";
import { getEntityConfig, getEntityTitle } from "../../config/entities";
import ErrorMessage from "../common/ErrorMessage";

/**
 * Convierte un valor de la API en un texto legible para mostrarlo en pantalla.
 * @param {unknown} value Valor del atributo.
 * @returns {string} "—" si no hay valor, "Sí"/"No" para booleanos, o el texto.
 */
function formatValue(value) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Sí" : "No";
  if (Array.isArray(value)) return value.length ? value.join(", ") : "—";
  return String(value);
}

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

  /** Campos que se resumen en la tarjeta (los de la lista, sin el que hace de título). */
  const summaryFields = (config.summaryFields ?? config.fields).filter(
    (field) => field.name !== config.titleField
  );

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
          {getEntityTitle(config, entity)}
        </Link>
      </h3>

      <dl className="entity-fields">
        {summaryFields.map((field) => (
          <div key={field.name}>
            <dt>{field.label}</dt>
            <dd>{formatValue(entity[field.name])}</dd>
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