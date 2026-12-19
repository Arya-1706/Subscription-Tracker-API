import api from './axios';
import type { User } from '../types/user';

interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: User;
  };
}

interface SignUpData {
  name: string;
  email: string;
  password: string;
}

interface SignInData {
  email: string;
  password: string;
}

// Register a new user
export const signUp = async (data: SignUpData) => {
  const response = await api.post<AuthResponse>(
    '/auth/sign-up',
    data
  );

  return response.data.data;
};

// Login an existing user
export const signIn = async (data: SignInData) => {
  const response = await api.post<AuthResponse>(
    '/auth/sign-in',
    data
  );

  return response.data.data;
};

// Logout the current user
export const signOut = async () => {
  const response = await api.post('/auth/sign-out');

  return response.data;
};