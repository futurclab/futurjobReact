import { getErrorMessage } from "../../utils/getErrorMessage";

/**
 * Muestra un mensaje de error en rojo. Acepta un texto o cualquier error (de axios, de
 * react-query...) y lo convierte a un mensaje legible. Si no hay error, no pinta nada.
 * @param {{error: unknown}} props `error`: texto, objeto Error o null/undefined.
 * @returns {JSX.Element|null} Párrafo con el mensaje, o null.
 */
function ErrorMessage({ error }) {
  if (!error) return null;
  const message = typeof error === "string" ? error : getErrorMessage(error);
  return (
    <p className="error-message" role="alert">
      {message}
    </p>
  );
}

export default ErrorMessage;