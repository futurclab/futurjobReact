
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../services/apiClient";

/**
 * @param {object} props
 * @param {string} props.entidad
 * @param {Array} props.fields
 * @returns {JSX.Element}
 */
function CrearEntidad({ entidad, fields = [] }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({});

  /**
   * @param {string} name
   * @param {string} value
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
   * @param {Event} event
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
