import { useCallback, useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AuthContext } from "./authContextValue";
import { getCurrentUser, login as loginRequest } from "../services/authService";
import { LOGOUT_EVENT } from "../services/apiClient";
import { clearTokens, getAccessToken, saveTokens } from "../utils/tokenStorage";
import { ADMIN_ROLE } from "../utils/constants";

/** Clave de react-query bajo la que se guarda el usuario autenticado. */
const ME_KEY = ["auth", "me"];

/**
 * Flujo completo de inicio de sesión: pide los tokens, guarda en localStorage, consulta quién es
 * el usuario (`/auth/me`) y comprueba que sea administrador. Si algo falla, deja la sesión limpia.
 * @param {{username: string, password: string}} credentials Credenciales del formulario.
 * @returns {Promise<object>} El usuario autenticado (UserDto).
 * @throws {Error} Si las credenciales son incorrectas o el usuario no es administrador.
 */
async function loginAndCheckRole(credentials) {
  const tokens = await loginRequest(credentials);
  saveTokens(tokens);

  let me;
  try {
    me = await getCurrentUser();
  } catch (error) {
    clearTokens();
    throw error;
  }

  if (me.userRolName !== ADMIN_ROLE) {
    clearTokens();
    throw new Error("Esta cuenta no tiene permisos de administrador.");
  }
  return me;
}

/**
 * Proveedor del estado de autenticación. Debe envolver a la aplicación (dentro de
 * QueryClientProvider). Expone mediante el hook `useAuth`:
 * - `user`: usuario autenticado o null.
 * - `isAuthenticated`: true solo si hay sesión y el usuario es administrador.
 * - `isLoading`: true mientras se recupera la sesión guardada al recargar la página.
 * - `login(credentials)`, `isLoggingIn`, `loginError`: estado y acción del inicio de sesión.
 * - `logout()`: cierra la sesión.
 *
 * @param {{children: import("react").ReactNode}} props Componentes hijos.
 * @returns {JSX.Element} Proveedor del contexto.
 */
export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [hasToken, setHasToken] = useState(() => Boolean(getAccessToken()));

  // Al recargar la página, si hay token guardado se recupera el usuario desde la API.
  const meQuery = useQuery({
    queryKey: ME_KEY,
    queryFn: getCurrentUser,
    enabled: hasToken,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const loginMutation = useMutation({
    mutationFn: loginAndCheckRole,
    onSuccess: (me) => {
      queryClient.setQueryData(ME_KEY, me);
      setHasToken(true);
    },
  });

  /** Cierra la sesión: borra los tokens, el estado y toda la caché de react-query. */
  const logout = useCallback(() => {
    clearTokens();
    setHasToken(false);
    queryClient.clear();
  }, [queryClient]);

  // El cliente de API lanza este evento cuando no puede renovar el token caducado.
  useEffect(() => {
    window.addEventListener(LOGOUT_EVENT, logout);
    return () => window.removeEventListener(LOGOUT_EVENT, logout);
  }, [logout]);

  const user = hasToken ? (meQuery.data ?? null) : null;

  const value = {
    user,
    isAuthenticated: user?.userRolName === ADMIN_ROLE,
    isLoading: hasToken && meQuery.isPending,
    login: loginMutation.mutate,
    isLoggingIn: loginMutation.isPending,
    loginError: loginMutation.error,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}