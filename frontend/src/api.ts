import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios';
import { toast } from 'react-toastify';

import { Token } from './utils';
import { ApiRoute, HttpCode } from './const';

const REQUEST_TIMEOUT = 5000;

type ApiError = {
  message?: string;
  details?: { property: string; messages: string[] }[];
};

export const createAPI = (onSessionExpired: () => void): AxiosInstance => {
  const api = axios.create({
    timeout: REQUEST_TIMEOUT,
  });

  api.interceptors.request.use(
    (config: AxiosRequestConfig) => {
      const token = Token.get();

      if (token && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      return config;
    }
  );

  api.interceptors.response.use(
    (response) => response,
    (error: AxiosError<ApiError>) => {
      const unauthorized = error.response?.status === HttpCode.NoAuth;
      const token = Token.get();
      if (unauthorized && token && error.config.headers.Authorization === `Bearer ${token}`) {
        Token.drop();
        onSessionExpired();
      }

      const isAuthCheck = error.config.url === ApiRoute.Login && error.config.method === 'get';
      if (!unauthorized || !isAuthCheck) {
        const data = error.response?.data;
        const details = data?.details?.flatMap(({ property, messages }) =>
          messages.map((message) => `${property}: ${message}`)) ?? [];
        toast.warn(details.length ? details.join('\n') : (data?.message ?? error.message));
      }

      return Promise.reject(error);
    }
  );

  return api;
};
