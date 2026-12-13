// Crea el contexto de autenticación y proporciona sus datos al resto de componentes de React.
import { useCallback, useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AuthContext } from "./authContextValue";
import { getCurrentUser, login as loginRequest } from "../services/authService";
import { LOGOUT_EVENT } from "../services/apiClient";
import { clearTokens, getAccessToken, saveTokens } from "../utils/tokenStorage";
import { ADMIN_ROLE } from "../utils/constants";

const ME_KEY = ["auth", "me"];

/**
 * @param {{username: string, password: string}} credentials
 * @returns {Promise<object>}
 * @throws {Error}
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
 * @param {{children: import("react").ReactNode}} props Componentes hijos.
 * @returns {JSX.Element} Proveedor del contexto.
 */
export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [hasToken, setHasToken] = useState(() => Boolean(getAccessToken()));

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

  const logout = useCallback(() => {
    clearTokens();
    setHasToken(false);
    queryClient.clear();
  }, [queryClient]);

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