import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api, { AUTH_STORAGE_KEY, readSavedSession } from "../services/api";

const AuthContext = createContext(null);

function AuthProviderWrapper({ children }) {
  // Start from the saved session so a page refresh keeps you logged in.
  const [session, setSession] = useState(readSavedSession);

  const saveSession = useCallback((next) => {
    if (next) localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next));
    else localStorage.removeItem(AUTH_STORAGE_KEY);
    setSession(next);
  }, []);

  useEffect(() => {
    // Older versions stored the full user record (with password) under these keys.
    localStorage.removeItem("tokens");
    localStorage.removeItem("user");

    // Check the saved token in the background; log out only if the server rejects it.
    const saved = readSavedSession();
    if (saved?.token) {
      api
        .get("/auth/me")
        .then(({ data }) => saveSession({ token: saved.token, user: data.user }))
        .catch(() => {}); // a 401 is handled by the auth:expired listener below
    }

    const onExpired = () => saveSession(null);
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, [saveSession]);

  const login = useCallback(
    async (email, password) => {
      const { data } = await api.post("/auth/login", { email, password });
      saveSession(data);
      return data.user;
    },
    [saveSession]
  );

  const signup = useCallback(
    async (fields) => {
      const { data } = await api.post("/auth/signup", fields);
      saveSession(data);
      return data.user;
    },
    [saveSession]
  );

  const logout = useCallback(() => saveSession(null), [saveSession]);

  const value = useMemo(
    () => ({ user: session?.user ?? null, isLoggedIn: Boolean(session?.user), login, signup, logout }),
    [session, login, signup, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

export { AuthProviderWrapper, AuthContext };
