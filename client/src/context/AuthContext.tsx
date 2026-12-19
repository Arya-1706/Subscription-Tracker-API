import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';

import api from '../api/axios';
import { signIn, signUp } from '../api/auth';
import type { User } from '../types/user';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (data: Parameters<typeof signIn>[0]) => Promise<void>;
  register: (data: Parameters<typeof signUp>[0]) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Restore the existing session when the app loads.
  useEffect(() => {
    const fetchCurrentUser = async () => {
      const token = localStorage.getItem('token');

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get<{ success: boolean; data: User }>(
          '/users/me'
        );

        setUser(response.data.data);
      } catch {
        localStorage.removeItem('token');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentUser();
  }, []);

  // Handle unauthorized API responses globally.
  useEffect(() => {
    const handleUnauthorized = () => {
      localStorage.removeItem('token');
      setUser(null);
      navigate('/sign-in', { replace: true });
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);

    return () => {
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, [navigate]);

  // Log in an existing user.
  const login = async (data: Parameters<typeof signIn>[0]) => {
    const result = await signIn(data);

    localStorage.setItem('token', result.token);
    setUser(result.user);
  };

  // Register a new user.
  const register = async (data: Parameters<typeof signUp>[0]) => {
    const result = await signUp(data);

    localStorage.setItem('token', result.token);
    setUser(result.user);
  };

  // Log out the current user.
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    navigate('/sign-in', { replace: true });
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout }}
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