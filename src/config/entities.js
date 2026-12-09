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
 * @param {string} entidad
 * @returns {object|null}
 */
export function getEntityConfig(entidad) {
  return ENTITIES[entidad] ?? null;
}