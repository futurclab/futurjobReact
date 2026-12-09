import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { ENTITIES } from "../../config/entities";

/**
 * @returns {JSX.Element}
 */
function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const linkClass = ({ isActive }) => (isActive ? "nav-link active" : "nav-link");

  return (
    <header className="app-header">
      <Link to="/" className="app-brand">
        Futurclab Admin
      </Link>

      <nav className="app-nav" aria-label="Navegación principal">
        <NavLink to="/" end className={linkClass}>
          Inicio
        </NavLink>
        {Object.values(ENTITIES).map((entity) => (
          <NavLink key={entity.path} to={`/${entity.path}`} className={linkClass}>
            {entity.label}
          </NavLink>
        ))}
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