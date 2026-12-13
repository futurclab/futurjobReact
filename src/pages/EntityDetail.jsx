import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "../services/apiClient";
import { fetchList } from "../services/entityService";
import { getEntityConfig } from "../config/entities";
import { buildValuesFromEntity } from "../utils/formValues";
import GetEntityCard from "../components/entities/GetEntityCard";
import EntityForm from "../components/entities/EntityForm";
import ErrorMessage from "../components/common/ErrorMessage";
import NotFound from "./NotFound";

/**
 * Página de detalle de un registro (/:entidad/:id). Consulta el registro con react-query y
 * muestra todos sus atributos con GetEntityCard. El botón "Editar" cambia la tarjeta por un
 * formulario precargado; al guardar se hace un PUT y se actualiza la vista. Si la entidad no
 * está configurada, muestra la página 404.
 * @param {object} props Propiedades del componente.
 * @param {string} props.entidad Nombre de la entidad (por ejemplo "centers").
 * @param {string} props.id Identificador del registro.
 * @returns {JSX.Element} Detalle y edición del registro.
 */
function EntityDetailContent({ entidad, id }) {
  const config = getEntityConfig(entidad);
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);

  const { data: entity, isLoading, error } = useQuery({
    queryKey: ["entity", entidad, id],
    queryFn: async () => {
      const { data } = await apiClient.get(`/${entidad}/${id}`);
      return data;
    },
    enabled: Boolean(config),
  });

  // Datos auxiliares que algunas entidades necesitan para editar (por ejemplo, los roles).
  const lookupDefs = config?.lookups ?? [];
  const lookupResults = useQueries({
    queries: lookupDefs.map((lookup) => ({
      queryKey: ["entities", "lookup", lookup.path],
      queryFn: () => fetchList(lookup.path),
    })),
  });
  const lookupsReady = lookupResults.every((result) => result.isSuccess);
  const lookups = Object.fromEntries(
    lookupDefs.map((lookup, index) => [lookup.key, lookupResults[index].data ?? []])
  );

  /** Mutación que guarda los cambios (PUT), actualiza la caché y recarga los listados. */
  const updateMutation = useMutation({
    mutationFn: (data) => apiClient.put(`/${entidad}/${id}`, data),
    onSuccess: (response) => {
      queryClient.setQueryData(["entity", entidad, id], response.data);
      queryClient.invalidateQueries({ queryKey: ["entities"] });
      setIsEditing(false);
    },
  });

  if (!config) return <NotFound />;

  /** Campos del formulario de edición (algunas entidades editan distinto de como crean). */
  const editFields = config.editFields ?? config.fields;

  /** Abre el formulario de edición limpiando mensajes de intentos anteriores. */
  const handleEdit = () => {
    updateMutation.reset();
    setIsEditing(true);
  };

  /** Valores actuales del registro para precargar el formulario. */
  const currentValues = !entity
    ? {}
    : config.toFormValues
      ? config.toFormValues(entity, lookups)
      : buildValuesFromEntity(editFields, entity);

  return (
    <section>
      <div className="page-header">
        <h1>Detalle de {config.singular.toLowerCase()}</h1>
        <div className="form-actions">
          {entity && !isEditing && (
            <button type="button" className="btn btn-primary" onClick={handleEdit}>
              Editar
            </button>
          )}
          <Link className="btn btn-outline" to={`/${entidad}`}>
            Volver al listado
          </Link>
        </div>
      </div>

      {isLoading && <p className="page-message">Cargando registro...</p>}
      <ErrorMessage error={error} />

      {updateMutation.isSuccess && !isEditing && (
        <p className="success-message">Cambios guardados correctamente.</p>
      )}

      {entity && isEditing && !lookupsReady && <p className="page-message">Cargando datos...</p>}

      {entity && isEditing && lookupsReady && (
        <div className="form-card">
          <h2>Editar {config.singular.toLowerCase()}</h2>
          <EntityForm
            fields={editFields}
            defaultValues={currentValues}
            onSubmit={(data) => updateMutation.mutate(data)}
            isSubmitting={updateMutation.isPending}
            error={updateMutation.error}
            submitLabel="Guardar cambios"
            onCancel={() => setIsEditing(false)}
          />
        </div>
      )}

      {entity && !isEditing && <GetEntityCard entity={entity} entidad={entidad} />}
    </section>
  );
}

/**
 * Página de detalle (/:entidad/:id). Usa entidad e id como `key`, de modo que al pasar a otro
 * registro se reinicia el formulario de edición y los mensajes del anterior.
 * @returns {JSX.Element} Detalle del registro indicado en la URL.
 */
function EntityDetail() {
  const { entidad, id } = useParams();
  return <EntityDetailContent key={`${entidad}/${id}`} entidad={entidad} id={id} />;
}

export default EntityDetail;