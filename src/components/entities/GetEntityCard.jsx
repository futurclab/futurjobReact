/**
 * Componente que muestra todos los atributos de una entidad
 * en una tarjeta de detalle.
 *
 * @param {object} props Propiedades del componente.
 * @param {object} props.entity Objeto con los datos de la entidad.
 * @returns {JSX.Element} Tarjeta con toda la información del registro.
 */
function GetEntityCard({ entity }) {
  if (!entity) {
    return <p>No se han encontrado datos del registro.</p>;
  }

  return (
    <article className="entity-detail-card">
      <h2>Información del registro</h2>

      <div className="entity-attributes">
        {Object.entries(entity).map(([attribute, value]) => (
          <div className="entity-attribute" key={attribute}>
            <strong>{attribute}:</strong>

            <span>
              {value === null || value === undefined
                ? "No disponible"
                : typeof value === "object"
                  ? JSON.stringify(value, null, 2)
                  : String(value)}
            </span>
          </div>
        ))}
      </div>
    </article>
  );
}

export default GetEntityCard;