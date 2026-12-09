import axios from "axios";

/**
 * @param {unknown} error
 * @returns {string}
 */
export function getErrorMessage(error) {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return "No se pudo conectar con el servidor. Inténtalo de nuevo en unos momentos.";
    }

    const { status, data } = error.response;
    if (data?.errors && typeof data.errors === "object") {
      const messages = Object.values(data.errors).filter(Boolean);
      if (messages.length > 0) {
        return messages.join(". ");
      }
    }

    if (typeof data?.detail === "string" && data.detail.trim() !== "") {
      return data.detail;
    }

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