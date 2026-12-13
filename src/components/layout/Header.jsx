import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { ENTITIES } from "../../config/entities";

/**
 * Agrupa las entidades por su propiedad `group` (Cuentas, Perfiles, Formación, Empleo),
 * respetando el orden en que aparecen en config/entities.js.
 * @returns {Array<[string, Array<object>]>} Lista de pares [nombre del grupo, entidades].
 */
function groupEntities() {
  const groups = {};
  Object.values(ENTITIES).forEach((entity) => {
    (groups[entity.group] ??= []).push(entity);
  });
  return Object.entries(groups);
}

/** Entidades agrupadas para los menús desplegables de la cabecera. */
const GROUPS = groupEntities();

/** Estado "ningún menú abierto". */
const CLOSED = { name: null, pathname: null };

/**
 * Cabecera del panel: nombre de la app a la izquierda, menús de navegación de cada grupo de
 * entidades en el centro y, a la derecha, el usuario logueado con el botón de cerrar sesión.
 *
 * Los menús se cierran solos al cambiar de página (se guarda en qué ruta se abrieron), al hacer
 * clic fuera de ellos o al pulsar Escape.
 * @returns {JSX.Element} Cabecera de navegación.
 */
function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const navRef = useRef(null);

  /** Menú abierto y ruta en la que se abrió. Si la ruta cambia, el menú deja de estar abierto. */
  const [menu, setMenu] = useState(CLOSED);
  const openName = menu.pathname === pathname ? menu.name : null;

  // Cierra el menú al hacer clic fuera de la navegación o al pulsar Escape.
  useEffect(() => {
    const handleClick = (event) => {
      if (!navRef.current?.contains(event.target)) setMenu(CLOSED);
    };
    const handleKey = (event) => {
      if (event.key === "Escape") setMenu(CLOSED);
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  /** Abre el menú de un grupo, o lo cierra si ya estaba abierto. */
  const toggleMenu = (groupName) => {
    setMenu(openName === groupName ? CLOSED : { name: groupName, pathname });
  };

  /** Cierra la sesión y lleva al usuario a la página de login. */
  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="app-header">
      <Link to="/" className="app-brand">
        Futurclab Admin
      </Link>

      <nav className="app-nav" aria-label="Navegación principal" ref={navRef}>
        <NavLink to="/" end className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
          Inicio
        </NavLink>

        {GROUPS.map(([groupName, entities]) => {
          const isOpen = openName === groupName;
          const isActive = entities.some((entity) => pathname.startsWith(`/${entity.path}`));
          return (
            <div className="nav-group" key={groupName}>
              <button
                type="button"
                className={isActive ? "nav-link active" : "nav-link"}
                aria-expanded={isOpen}
                onClick={() => toggleMenu(groupName)}
              >
                {groupName} ▾
              </button>
              {isOpen && (
                <div className="nav-menu">
                  {entities.map((entity) => (
                    <NavLink key={entity.path} to={`/${entity.path}`} onClick={() => setMenu(CLOSED)}>
                      {entity.label}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="app-user">
        <span>{user?.username}</span>
        <button type="button" className="btn btn-outline" onClick={handleLogout}>
          Cerrar sesión
        </button>
      </div>
    </header>
  );
}

export default Header;