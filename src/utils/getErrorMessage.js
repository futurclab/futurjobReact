import axios from "axios";

/**
 * Convierte cualquier error en un mensaje legible para mostrar al usuario (en rojo en los
 * formularios y listados).
 *
 * La API de Spring devuelve los errores en formato ProblemDetail:
 * `{ title, status, detail, errors? }`, donde `errors` solo aparece en los errores de validación
 * y es un objeto `{ campo: mensaje }`.
 *
 * @param {unknown} error Error recibido (normalmente un AxiosError de react-query).
 * @param {Object<string,string>} [fieldLabels={}] Etiquetas legibles de los campos del formulario
 *   (por ejemplo { moderationStatus: "Estado de moderación" }) para los errores de validación.
 * @returns {string} Mensaje en español listo para mostrar.
 */
export function getErrorMessage(error, fieldLabels = {}) {
  if (axios.isAxiosError(error)) {
    // Sin respuesta: servidor apagado, sin red, CORS bloqueado o tiempo agotado.
    if (!error.response) {
      return "No se pudo conectar con el servidor. Inténtalo de nuevo en unos momentos.";
    }

    const { status, data } = error.response;

    // Errores de validación: cada mensaje va precedido del nombre del campo.
    if (data?.errors && typeof data.errors === "object") {
      const messages = Object.entries(data.errors)
        .filter(([, message]) => Boolean(message))
        .map(([field, message]) => `${fieldLabels[field] ?? field}: ${message}`);
      if (messages.length > 0) {
        return messages.join(". ");
      }
    }

    // Mensaje que envía el backend.
    if (typeof data?.detail === "string" && data.detail.trim() !== "") {
      return data.detail;
    }

    // Mensajes por defecto según el código HTTP.
    switch (status) {
      case 400:
        return "Los datos enviados no son válidos.";
      case 401:
        return "Credenciales incorrectas o sesión caducada.";
      case 403:
        return "No tienes permisos para realizar esta acción.";
      case 404:
        return "No se encontró el recurso solicitado.";
      case 409:
        return "La operación entra en conflicto con los datos existentes.";
      default:
        return status >= 500
          ? "Error interno del servidor. Inténtalo más tarde."
          : "Ha ocurrido un error inesperado.";
    }
  }

  return error instanceof Error ? error.message : "Ha ocurrido un error inesperado.";
}