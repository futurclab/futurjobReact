import { getEntityConfig } from "../../config/entities";

/**
 * Convierte un valor de la API en un texto legible para mostrarlo en pantalla.
 * @param {unknown} value Valor del atributo.
 * @returns {string} "—" si no hay valor, "Sí"/"No" para booleanos, lista separada por comas o texto.
 */
function formatValue(value) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Sí" : "No";
  if (Array.isArray(value)) return value.length ? value.join(", ") : "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

/**
 * Tarjeta con TODOS los atributos de un registro. Usa las etiquetas legibles de
 * config/entities.js (`labels` o el `label` de cada campo); si un atributo no tiene etiqueta,
 * muestra su nombre tal cual.
 *
 * @param {object} props Propiedades del componente.
 * @param {object} props.entity Registro completo tal y como lo devuelve la API.
 * @param {string} [props.entidad] Nombre de la entidad, para buscar las etiquetas.
 * @returns {JSX.Element} Tarjeta de detalle.
 */
function GetEntityCard({ entity, entidad }) {
  const config = getEntityConfig(entidad);

  /** Devuelve la etiqueta de un atributo: la configurada, la del campo o el propio nombre. */
  const labelOf = (key) =>
    config?.labels?.[key] ??
    [...(config?.fields ?? []), ...(config?.editFields ?? [])].find((field) => field.name === key)
      ?.label ??
    key;

  return (
    <article className="entity-card detail-card">
      <dl className="entity-fields">
        {Object.entries(entity).map(([key, value]) => (
          <div key={key}>
            <dt>{labelOf(key)}</dt>
            <dd>{formatValue(value)}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

export default GetEntityCard;