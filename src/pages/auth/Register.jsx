import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { register as registerRequest } from "../../services/authService";
import ErrorMessage from "../../components/common/ErrorMessage";

/**
 * Página de registro. Formulario con React Hook Form y reglas de validación; la petición se
 * hace con useMutation y cualquier error de la API se muestra en rojo. Las cuentas nuevas se
 * crean con rol USER, por lo que un administrador debe darles permisos para entrar al panel.
 * @returns {JSX.Element} Formulario de registro, o mensaje de éxito.
 */
function Register() {
  const mutation = useMutation({ mutationFn: registerRequest });
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm({ defaultValues: { username: "", email: "", password: "", confirmPassword: "" } });

  if (mutation.isSuccess) {
    return (
      <main className="auth-page">
        <div className="auth-card">
          <h1>Cuenta creada</h1>
          <p className="success-message">
            Tu cuenta se ha registrado correctamente. Un administrador debe darte permisos antes de
            que puedas acceder al panel.
          </p>
          <Link className="btn btn-primary" to="/login">
            Ir a iniciar sesión
          </Link>
        </div>
      </main>
    );
  }

  /** Envía a la API solo los campos que espera (sin la confirmación de contraseña). */
  const onSubmit = ({ username, email, password }) => {
    mutation.mutate({ username, email, password });
  };

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit(onSubmit)} noValidate>
        <h1>Crear cuenta</h1>
        <p className="auth-subtitle">Regístrate en Futurclab</p>

        <label className="field">
          Usuario
          <input
            type="text"
            autoComplete="username"
            {...register("username", {
              required: "El usuario es obligatorio",
              minLength: { value: 3, message: "Mínimo 3 caracteres" },
              maxLength: { value: 45, message: "Máximo 45 caracteres" },
            })}
          />
          {errors.username && <span className="field-error">{errors.username.message}</span>}
        </label>

        <label className="field">
          Correo electrónico
          <input
            type="email"
            autoComplete="email"
            {...register("email", {
              required: "El correo es obligatorio",
              pattern: { value: /^\S+@\S+\.\S+$/, message: "Introduce un correo válido" },
            })}
          />
          {errors.email && <span className="field-error">{errors.email.message}</span>}
        </label>

        <label className="field">
          Contraseña
          <input
            type="password"
            autoComplete="new-password"
            {...register("password", {
              required: "La contraseña es obligatoria",
              minLength: { value: 8, message: "Mínimo 8 caracteres" },
            })}
          />
          {errors.password && <span className="field-error">{errors.password.message}</span>}
        </label>

        <label className="field">
          Repite la contraseña
          <input
            type="password"
            autoComplete="new-password"
            {...register("confirmPassword", {
              required: "Repite la contraseña",
              validate: (value) => value === getValues("password") || "Las contraseñas no coinciden",
            })}
          />
          {errors.confirmPassword && (
            <span className="field-error">{errors.confirmPassword.message}</span>
          )}
        </label>

        <ErrorMessage error={mutation.error} />

        <button className="btn btn-primary" type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Creando cuenta..." : "Registrarme"}
        </button>

        <p className="auth-footer">
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </form>
    </main>
  );
}

export default Register;