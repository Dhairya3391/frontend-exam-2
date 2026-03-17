import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import { authApi } from "../api/auth.api";
import { configureApiClient } from "../api/client";
import type { LoginRequest, Role, User } from "../api/types";

const STORAGE_KEY = "cms_auth_session";

type AuthSession = {
  token: string;
  user: User;
};

type AuthContextValue = {
  token: string | null;
  user: User | null;
  role: Role | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  login: (payload: LoginRequest) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const readStorage = (): AuthSession | null => {
  const raw = localStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as AuthSession;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const tokenRef = useRef<string | null>(null);

  const persistSession = useCallback((nextSession: AuthSession | null) => {
    setSession(nextSession);
    tokenRef.current = nextSession?.token ?? null;

    if (nextSession) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const logout = useCallback(() => {
    persistSession(null);
  }, [persistSession]);

  const login = useCallback(
    async (payload: LoginRequest) => {
      const data = await authApi.login(payload);
      persistSession({ token: data.token, user: data.user });
    },
    [persistSession],
  );

  useEffect(() => {
    const existingSession = readStorage();

    if (existingSession) {
      persistSession(existingSession);
    }

    setIsInitializing(false);
  }, [persistSession]);

  useEffect(() => {
    configureApiClient({
      getToken: () => tokenRef.current,
      onUnauthorized: () => {
        if (tokenRef.current) {
          persistSession(null);
        }
      },
    });
  }, [persistSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      token: session?.token ?? null,
      user: session?.user ?? null,
      role: session?.user.role ?? null,
      isAuthenticated: Boolean(session?.token),
      isInitializing,
      login,
      logout,
    }),
    [session, isInitializing, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuthContext = (): AuthContextValue => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuthContext must be used within AuthProvider");
  }

  return context;
};
