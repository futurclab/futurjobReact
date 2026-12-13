import { Link } from "react-router-dom";
import { useQueries } from "@tanstack/react-query";
import apiClient from "../services/apiClient";
import { useAuth } from "../hooks/useAuth";
import { ENTITIES } from "../config/entities";
import ErrorMessage from "../components/common/ErrorMessage";

/** Lista de entidades configuradas en el panel. */
const entityList = Object.values(ENTITIES);

/**
 * Obtiene cuántos registros tiene una entidad. Funciona tanto si la API devuelve una lista
 * completa como si devuelve un Page de Spring (usa totalElements).
 * @param {string} path Endpoint de la entidad (por ejemplo "centers").
 * @returns {Promise<number>} Número total de registros.
 */
async function fetchCount(path) {
  const { data } = await apiClient.get(`/${path}`, { params: { page: 0, size: 1 } });
  if (Array.isArray(data)) return data.length;
  return data.totalElements ?? data.page?.totalElements ?? 0;
}

/**
 * Página principal (/): mensaje de bienvenida y resumen general con el número de registros de
 * cada entidad, cada uno con un enlace a su panel de administración.
 * @returns {JSX.Element} Dashboard de bienvenida.
 */
function Dashboard() {
  const { user } = useAuth();

  const results = useQueries({
    queries: entityList.map((entity) => ({
      // La clave empieza por "entities" para que se actualice al crear o borrar registros.
      queryKey: ["entities", "count", entity.path],
      queryFn: () => fetchCount(entity.path),
    })),
  });

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Bienvenido, {user?.username}</h1>
          <span className="page-subtitle">Resumen general del panel de administración</span>
        </div>
      </div>

      <div className="dashboard-grid">
        {entityList.map((entity, index) => {
          const { data, isLoading, error } = results[index];
          return (
            <article className="stat-card" key={entity.path}>
              <h2>{entity.label}</h2>
              {isLoading ? (
                <p className="stat-number">...</p>
              ) : (
                <p className="stat-number">{data ?? "—"}</p>
              )}
              <ErrorMessage error={error} />
              <Link className="btn btn-outline" to={`/${entity.path}`}>
                Gestionar
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default Dashboard;