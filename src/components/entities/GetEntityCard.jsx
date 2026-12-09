/**
 * @param {object} props
 * @param {object} props.entity
 * @returns {JSX.Element}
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