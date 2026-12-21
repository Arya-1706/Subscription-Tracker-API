import api from './axios';
import type { ApiSuccess } from '../lib/api';
import type { User } from '../types/user';

export interface SignUpData {
  name: string;
  email: string;
  password: string;
}

export interface SignInData {
  email: string;
  password: string;
}

// Register a new user
export const signUp = async (data: SignUpData): Promise<User> => {
  const response = await api.post<ApiSuccess<User>>(
    '/auth/sign-up',
    data,
  );

  return response.data.data;
};

// Login an existing user
export const signIn = async (data: SignInData): Promise<User> => {
  const response = await api.post<ApiSuccess<User>>(
    '/auth/sign-in',
    data,
  );

  return response.data.data;
};

// Get the currently authenticated user
export const getCurrentUser = async (): Promise<User> => {
  const response = await api.get<ApiSuccess<User>>('/auth/me');

  return response.data.data;
};

// Logout the current session
export const signOut = async (): Promise<void> => {
  await api.post('/auth/sign-out');
};

// Logout all sessions
export const signOutAll = async (): Promise<void> => {
  await api.post('/auth/sign-out-all');
};