import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';

import {
  getCurrentUser,
  signIn,
  signOut,
  signUp,
} from '../api/auth';
import { normalizeApiError } from '../lib/api';
import type { User } from '../types/user';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (data: Parameters<typeof signIn>[0]) => Promise<void>;
  register: (data: Parameters<typeof signUp>[0]) => Promise<void>;
  logout: () => Promise<void>;
  clearSession: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Restore the session using the HttpOnly cookie.
  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
      } catch (error) {
        const apiError = normalizeApiError(error);

        if (apiError.status !== 401) {
          console.error('Failed to restore session:', apiError);
        }

        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    void fetchCurrentUser();
  }, []);

  // Log in an existing user.
  const login = async (data: Parameters<typeof signIn>[0]) => {
    const currentUser = await signIn(data);
    setUser(currentUser);
  };

  // Register a new user.
  const register = async (data: Parameters<typeof signUp>[0]) => {
    const currentUser = await signUp(data);
    setUser(currentUser);
  };

  // Clear local authentication state without an API request.
  const clearSession = () => {
    setUser(null);
  };

  // Log out the current session.
  const logout = async () => {
    try {
      await signOut();
    } finally {
      clearSession();
      navigate('/sign-in', { replace: true });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        clearSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};