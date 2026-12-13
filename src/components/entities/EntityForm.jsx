import { useForm } from "react-hook-form";
import ErrorMessage from "../common/ErrorMessage";
import FormField from "./FormField";
import { normalizeValues } from "../../utils/formValues";

/**
 * Formulario genérico de una entidad, reutilizado para crear y para editar. Pinta un campo por
 * cada elemento de `fields` (definidos en config/entities.js) y valida con React Hook Form
 * usando las reglas (`rules`) de cada campo. Antes de enviar, convierte los valores al formato
 * que espera la API (números, listas...). Los errores de validación aparecen bajo cada campo y
 * el error de la API (`error`) se muestra en rojo encima de los botones.
 *
 * @param {object} props Propiedades del componente.
 * @param {Array} props.fields Campos del formulario.
 * @param {object} props.defaultValues Valores iniciales (vacíos al crear, los actuales al editar).
 * @param {Function} props.onSubmit Función que recibe los datos ya validados y normalizados.
 * @param {boolean} [props.isSubmitting=false] Indica si se está enviando (desactiva el botón).
 * @param {unknown} [props.error] Error devuelto por la API al enviar.
 * @param {string} [props.submitLabel="Guardar"] Texto del botón de envío.
 * @param {Function} [props.onCancel] Si se indica, muestra un botón "Cancelar".
 * @returns {JSX.Element} Formulario.
 */
function EntityForm({
  fields,
  defaultValues,
  onSubmit,
  isSubmitting = false,
  error,
  submitLabel = "Guardar",
  onCancel,
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues });

  return (
    <form
      className="entity-form"
      onSubmit={handleSubmit((data) => onSubmit(normalizeValues(fields, data)))}
      noValidate
    >
      {fields.map((field) => (
        <FormField key={field.name} field={field} register={register} error={errors[field.name]} />
      ))}

      <ErrorMessage
        error={error}
        labels={Object.fromEntries(fields.map((field) => [field.name, field.label]))}
      />

      <div className="form-actions">
        <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Guardando..." : submitLabel}
        </button>
        {onCancel && (
          <button className="btn btn-outline" type="button" onClick={onCancel}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}

export default EntityForm;