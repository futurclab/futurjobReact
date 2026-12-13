import { getErrorMessage } from "../../utils/getErrorMessage";

/**
 * Muestra un mensaje de error en rojo. Acepta un texto o cualquier error (de axios, de
 * react-query...) y lo convierte a un mensaje legible. Si no hay error, no pinta nada.
 * @param {object} props Propiedades del componente.
 * @param {unknown} props.error Texto, objeto Error o null/undefined.
 * @param {Object<string,string>} [props.labels] Etiquetas legibles de los campos de un formulario,
 *   para que los errores de validación digan "Estado: no debe estar vacío" y no "status: ...".
 * @returns {JSX.Element|null} Párrafo con el mensaje, o null.
 */
function ErrorMessage({ error, labels }) {
  if (!error) return null;
  const message = typeof error === "string" ? error : getErrorMessage(error, labels);
  return (
    <p className="error-message" role="alert">
      {message}
    </p>
  );
}

export default ErrorMessage;