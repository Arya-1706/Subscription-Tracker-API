import axios, { AxiosError } from 'axios';

export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: unknown;
}

export interface ApiFailure {
  success: false;
  error: string;
  code: string;
  details?: Array<{
    path: string;
    message: string;
  }>;
  requestId: string;
}

export class ApiError extends Error {
  code: string;
  status: number;
  details?: ApiFailure['details'];
  requestId?: string;

  constructor(
    message: string,
    status: number,
    code: string,
    details?: ApiFailure['details'],
    requestId?: string,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.requestId = requestId;
  }
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiFailure>;
    const response = axiosError.response;
    const payload = response?.data;

    return new ApiError(
      payload?.error ?? axiosError.message ?? 'Something went wrong',
      response?.status ?? 0,
      payload?.code ?? 'NETWORK_ERROR',
      payload?.details,
      payload?.requestId,
    );
  }

  return new ApiError(
    error instanceof Error ? error.message : 'Something went wrong',
    0,
    'UNKNOWN_ERROR',
  );
}