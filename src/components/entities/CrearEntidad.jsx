
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../services/apiClient";

/**
 * Componente que muestra un formulario para crear una entidad.
 *
 * @param {object} props Propiedades del componente.
 * @param {string} props.entidad Nombre de la entidad que se va a crear.
 * @param {Array} props.fields Campos que tendrá el formulario.
 * @returns {JSX.Element} Formulario para crear una entidad.
 */
function CrearEntidad({ entidad, fields = [] }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({});

  /**
   * Actualiza el valor de un campo del formulario.
   *
   * @param {string} name Nombre del campo.
   * @param {string} value Nuevo valor introducido.
   */
  const handleChange = (name, value) => {
    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const createMutation = useMutation({
    mutationFn: async (newEntity) => {
      const { data } = await apiClient.post(`/${entidad}`, newEntity);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["entities"] });
      setFormData({});
    },
  });

  /**
   * Envía los datos del formulario para crear la entidad.
   *
   * @param {Event} event Evento de envío del formulario.
   */
  const handleSubmit = (event) => {
    event.preventDefault();
    createMutation.mutate(formData);
  };

  if (fields.length === 0) {
    return <p>Los campos de esta entidad todavía no están configurados.</p>;
  }

  return (
    <section className="create-entity">
      <h2>Crear {entidad}</h2>

      <form onSubmit={handleSubmit}>
        {fields.map((field) => (
          <div key={field.name} className="form-group">
            <label htmlFor={field.name}>{field.label}</label>

            {field.type === "textarea" ? (
              <textarea
                id={field.name}
                value={formData[field.name] ?? ""}
                onChange={(event) =>
                  handleChange(field.name, event.target.value)
                }
                required={field.required ?? true}
              />
            ) : (
              <input
                id={field.name}
                type={field.type || "text"}
                value={formData[field.name] ?? ""}
                onChange={(event) =>
                  handleChange(field.name, event.target.value)
                }
                required={field.required ?? true}
              />
            )}
          </div>
        ))}

        <button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? "Creando..." : "Crear entidad"}
        </button>
      </form>

      {createMutation.isError && (
        <p className="error-message">
          Error al crear:{" "}
          {createMutation.error.response?.data?.message ||
            createMutation.error.message}
        </p>
      )}

      {createMutation.isSuccess && (
        <p>Entidad creada correctamente.</p>
      )}
    </section>
  );
}

export default CrearEntidad;
