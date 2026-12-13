import { useQuery } from "@tanstack/react-query";
import { fetchList } from "../../services/entityService";

/**
 * Carga las opciones de un desplegable o de un selector múltiple: pueden ser fijas (`options`) o
 * venir de otro endpoint de la API (`optionsFrom`), que se consulta con react-query.
 * @param {object} field Campo definido en config/entities.js.
 * @returns {{options: Array<{value: string, label: string}>, isLoading: boolean, error: unknown}}
 *   Opciones listas para pintar, estado de carga y error.
 */
function useFieldOptions(field) {
  const source = field.optionsFrom;
  const query = useQuery({
    queryKey: ["entities", "options", source?.path],
    queryFn: () => fetchList(source.path),
    enabled: Boolean(source),
  });

  if (!source) return { options: field.options ?? [], isLoading: false, error: null };

  const options = (query.data ?? []).map((item) => ({
    value: String(item[source.valueField]),
    label: source.getLabel ? source.getLabel(item) : String(item[source.labelField]),
  }));
  return { options, isLoading: query.isPending, error: query.error };
}

/**
 * Un campo de formulario genérico. Según `field.type` pinta un input de texto/email/contraseña/
 * número/fecha, un área de texto, una casilla, un desplegable o un grupo de casillas
 * (selector múltiple). Se conecta a React Hook Form mediante `register`.
 *
 * @param {object} props Propiedades del componente.
 * @param {object} props.field Definición del campo (name, label, type, rules, options...).
 * @param {Function} props.register Función `register` de React Hook Form.
 * @param {{message?: string}} [props.error] Error de validación de este campo.
 * @returns {JSX.Element} Campo con su etiqueta y su mensaje de error.
 */
function FormField({ field, register, error }) {
  const { options, isLoading, error: optionsError } = useFieldOptions(field);
  const type = field.type ?? "text";
  const errorText = error && <span className="field-error">{error.message}</span>;

  if (type === "checkbox") {
    return (
      <label className="field field-checkbox">
        <input type="checkbox" {...register(field.name, field.rules)} />
        {field.label}
        {errorText}
      </label>
    );
  }

  if (type === "multiselect") {
    return (
      <fieldset className="field field-group">
        <legend>{field.label}</legend>
        {isLoading && <span className="page-subtitle">Cargando opciones...</span>}
        {optionsError && <span className="field-error">No se pudieron cargar las opciones</span>}
        <div className="checkbox-group">
          {options.map((option) => (
            <label key={option.value} className="field-checkbox">
              <input type="checkbox" value={option.value} {...register(field.name, field.rules)} />
              {option.label}
            </label>
          ))}
        </div>
        {errorText}
      </fieldset>
    );
  }

  return (
    <label className="field">
      {field.label}
      {type === "textarea" && <textarea rows={4} {...register(field.name, field.rules)} />}

      {type === "select" && (
        <select {...register(field.name, field.rules)}>
          <option value="">{isLoading ? "Cargando..." : "Selecciona una opción"}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}

      {type !== "textarea" && type !== "select" && (
        <input type={type} step={field.step} {...register(field.name, field.rules)} />
      )}

      {optionsError && <span className="field-error">No se pudieron cargar las opciones</span>}
      {errorText}
    </label>
  );
}

export default FormField;