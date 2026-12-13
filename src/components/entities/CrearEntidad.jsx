import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../services/apiClient";
import { getEntityConfig } from "../../config/entities";
import { buildEmptyValues } from "../../utils/formValues";
import EntityForm from "./EntityForm";

/**
 * Crea un registro nuevo de una entidad. Se muestra en el panel de la entidad como un botón
 * "+ Nuevo" que despliega el formulario; al crear, se cierra y el listado se actualiza solo.
 *
 * @param {object} props Propiedades del componente.
 * @param {string} props.entidad Nombre de la entidad y del endpoint (por ejemplo "centers").
 * @param {Array} props.fields Campos del formulario de creación (ver config/entities.js).
 * @returns {JSX.Element} Botón y formulario de creación.
 */
function CrearEntidad({ entidad, fields }) {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const singular = getEntityConfig(entidad)?.singular.toLowerCase() ?? "registro";

  /** Mutación que envía el nuevo registro (POST) y recarga los listados al terminar. */
  const createMutation = useMutation({
    mutationFn: (data) => apiClient.post(`/${entidad}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["entities"] });
      setIsOpen(false);
    },
  });

  /** Abre el formulario limpiando mensajes de intentos anteriores. */
  const handleOpen = () => {
    createMutation.reset();
    setIsOpen(true);
  };

  return (
    <div className="create-panel">
      {!isOpen && (
        <button type="button" className="btn btn-primary" onClick={handleOpen}>
          + Nuevo {singular}
        </button>
      )}

      {createMutation.isSuccess && !isOpen && (
        <p className="success-message">Registro creado correctamente.</p>
      )}

      {isOpen && (
        <div className="form-card">
          <h2>Nuevo {singular}</h2>
          <EntityForm
            fields={fields}
            defaultValues={buildEmptyValues(fields)}
            onSubmit={(data) => createMutation.mutate(data)}
            isSubmitting={createMutation.isPending}
            error={createMutation.error}
            submitLabel="Crear"
            onCancel={() => setIsOpen(false)}
          />
        </div>
      )}
    </div>
  );
}

export default CrearEntidad;