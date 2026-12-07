import { useForm } from "react-hook-form";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import ErrorMessage from "../../components/common/ErrorMessage";

/**
 * Página de inicio de sesión. Formulario con React Hook Form; el error de la API (credenciales
 * incorrectas, usuario sin rol admin, servidor caído...) se muestra en rojo. Si el usuario ya
 * tiene sesión, redirige a la página que quería abrir (o al dashboard).
 * @returns {JSX.Element} Formulario de login.
 */
function Login() {
  const { isAuthenticated, login, isLoggingIn, loginError } = useAuth();
  const location = useLocation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { username: "", password: "" } });

  if (isAuthenticated) {
    return <Navigate to={location.state?.from?.pathname ?? "/"} replace />;
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit((data) => login(data))} noValidate>
        <h1>Futurclab Admin</h1>
        <p className="auth-subtitle">Inicia sesión para acceder al panel</p>

        <label className="field">
          Usuario
          <input
            type="text"
            autoComplete="username"
            {...register("username", { required: "El usuario es obligatorio" })}
          />
          {errors.username && <span className="field-error">{errors.username.message}</span>}
        </label>

        <label className="field">
          Contraseña
          <input
            type="password"
            autoComplete="current-password"
            {...register("password", { required: "La contraseña es obligatoria" })}
          />
          {errors.password && <span className="field-error">{errors.password.message}</span>}
        </label>

        <ErrorMessage error={loginError} />

        <button className="btn btn-primary" type="submit" disabled={isLoggingIn}>
          {isLoggingIn ? "Entrando..." : "Iniciar sesión"}
        </button>

        <p className="auth-footer">
          ¿No tienes cuenta? <Link to="/register">Regístrate</Link>
        </p>
      </form>
    </main>
  );
}

export default Login;