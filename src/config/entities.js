/**
 * Configuración de las entidades que gestiona el panel de administración.
 *
 * Cada clave coincide con la ruta de la web (/centers) y con el endpoint de la API
 * (/api/v1/centers). Los componentes genéricos (listado, tarjetas, formularios, cabecera...) leen
 * esta configuración, de modo que para añadir una entidad nueva basta con añadir aquí un objeto
 * (siempre que la API tenga su controlador).
 *
 * Campos de cada entidad:
 * - path: segmento de la URL y del endpoint.
 * - label / singular: nombre en plural y singular para los títulos.
 * - idField: nombre del campo que identifica al registro en el JSON de la API.
 * - titleField: campo que se usa como nombre del registro en las tarjetas.
 * - fields: campos editables (name = campo del JSON, label, type de input y reglas de validación
 *   de React Hook Form).
 */
export const ENTITIES = {
  centers: {
    path: "centers",
    label: "Centros",
    singular: "Centro",
    idField: "centerId",
    titleField: "name",
    fields: [
      {
        name: "name",
        label: "Nombre",
        type: "text",
        rules: {
          required: "El nombre es obligatorio",
          maxLength: { value: 100, message: "Máximo 100 caracteres" },
        },
      },
      {
        name: "city",
        label: "Ciudad",
        type: "text",
        rules: {
          required: "La ciudad es obligatoria",
          maxLength: { value: 100, message: "Máximo 100 caracteres" },
        },
      },
      {
        name: "contactEmail",
        label: "Email de contacto",
        type: "email",
        rules: {
          required: "El email es obligatorio",
          pattern: { value: /^\S+@\S+\.\S+$/, message: "Introduce un email válido" },
          maxLength: { value: 150, message: "Máximo 150 caracteres" },
        },
      },
    ],
  },
};

/**
 * Obtiene la configuración de una entidad a partir del segmento de la URL.
 * @param {string} entidad Nombre de la entidad (por ejemplo "centers").
 * @returns {object|null} Configuración de la entidad, o null si no existe.
 */
export function getEntityConfig(entidad) {
  return ENTITIES[entidad] ?? null;
}