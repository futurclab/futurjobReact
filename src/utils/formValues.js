/**
 * Utilidades para construir los valores iniciales de los formularios de entidades.
 */

/**
 * Devuelve el valor inicial vacío de un campo según su tipo: false en casillas, lista vacía en
 * selectores múltiples, el valor por defecto configurado (o "" si no hay).
 * @param {{type?: string, defaultValue?: unknown}} field Campo definido en config/entities.js.
 * @returns {unknown} Valor inicial del campo.
 */
function emptyValueOf(field) {
  if (field.defaultValue !== undefined) {
    return typeof field.defaultValue === "function" ? field.defaultValue() : field.defaultValue;
  }
  if (field.type === "checkbox") return false;
  if (field.type === "multiselect") return [];
  return "";
}

/**
 * Valores iniciales de un formulario de creación (todo vacío o con su valor por defecto).
 * @param {Array} fields Campos del formulario.
 * @returns {object} Objeto { nombreCampo: valorInicial }.
 */
export function buildEmptyValues(fields) {
  return Object.fromEntries(fields.map((field) => [field.name, emptyValueOf(field)]));
}

/**
 * Valores iniciales de un formulario de edición a partir del registro que devuelve la API.
 * @param {Array} fields Campos del formulario.
 * @param {object} entity Registro actual.
 * @returns {object} Objeto { nombreCampo: valorActual }.
 */
export function buildValuesFromEntity(fields, entity) {
  return Object.fromEntries(
    fields.map((field) => {
      const value = entity[field.name] ?? emptyValueOf(field);
      // React Hook Form compara las casillas de un grupo como texto, no como número.
      return [field.name, field.type === "multiselect" ? value.map(String) : value];
    })
  );
}

/**
 * Prepara los valores del formulario para enviarlos a la API: convierte a número los campos
 * numéricos y los desplegables que cargan ids de la API (los de opciones fijas de texto se
 * dejan como texto), a lista de números los selectores múltiples y elimina los campos
 * opcionales (`omitIfEmpty`) que estén vacíos.
 * @param {Array} fields Campos del formulario.
 * @param {object} data Valores tal y como los entrega React Hook Form.
 * @returns {object} Cuerpo listo para enviar en el POST o el PUT.
 */
export function normalizeValues(fields, data) {
  const result = { ...data };
  fields.forEach((field) => {
    const value = data[field.name];
    const isNumeric = field.type === "number" || (field.type === "select" && field.optionsFrom);
    if (isNumeric) {
      result[field.name] = value === "" || value == null ? null : Number(value);
    } else if (field.type === "multiselect") {
      if (Array.isArray(value)) result[field.name] = value.map(Number);
      else result[field.name] = value ? [Number(value)] : [];
    }
    if (field.omitIfEmpty && (result[field.name] === "" || result[field.name] == null)) {
      delete result[field.name];
    }
  });
  return result;
}