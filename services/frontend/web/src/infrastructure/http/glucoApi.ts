import type { AccountGateway, AuthSession, RegisteredAccount } from '../../application/account';
import type { GlucoseRepository } from '../../application/readings';
import type { ApiConnection } from '../../application/settings';
import type { GlucoseRecord } from '../../domain/glucose';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string | null;
}

interface ApiFetchOptions extends RequestInit {
  onResponse?: () => void;
  onUnauthorized?: () => void;
}

async function apiFetch<T>(
  settings: ApiConnection,
  path: string,
  { onResponse, onUnauthorized, ...options }: ApiFetchOptions = {},
): Promise<T> {
  const base = settings.apiBaseUrl.replace(/\/+$/, '');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (settings.token) {
    headers['Authorization'] = `Bearer ${settings.token}`;
  }

  const res = await fetch(`${base}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    if (res.status === 401 && settings.token) onUnauthorized?.();
    let errMsg = res.status >= 500
      ? `Servidor indisponível ou falha ao processar a solicitação (HTTP ${res.status})`
      : `HTTP ${res.status}`;
    try {
      const body = await res.json();
      errMsg = body?.message || body?.error || errMsg;
    } catch {
      // ignore
    }
    throw new Error(errMsg);
  }

  onResponse?.();
  return res.json() as Promise<T>;
}

export function createGlucoseRepository(onUnauthorized: () => void): GlucoseRepository {
  return {
    async getAll(settings, { signal, onResponse } = {}) {
      const resp = await apiFetch<ApiResponse<GlucoseRecord[]>>(
        settings, '/v1/glico/', { signal, onResponse, onUnauthorized },
      );
      if (!resp.success || !Array.isArray(resp.data)) {
        throw new Error(resp.message || 'A API retornou uma lista de leituras inválida.');
      }
      return resp.data;
    },

    async create(settings, payload) {
      const resp = await apiFetch<ApiResponse<GlucoseRecord>>(settings, '/v1/glico/', {
        method: 'POST',
        body: JSON.stringify(payload),
        onUnauthorized,
      });
      return resp.data;
    },

    async remove(settings, id) {
      await apiFetch<ApiResponse<string>>(settings, `/v1/glico/${id}`, {
        method: 'DELETE',
        onUnauthorized,
      });
    },
  };
}

export const accountGateway: AccountGateway = {
  async login(
    settings: ApiConnection,
    email: string,
    password: string
  ): Promise<AuthSession> {
    const resp = await apiFetch<ApiResponse<AuthSession>>(
      settings,
      '/v1/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }
    );
    return resp.data;
  },

  async register(
    settings: ApiConnection,
    username: string,
    email: string,
    password: string
  ): Promise<RegisteredAccount> {
    const resp = await apiFetch<ApiResponse<RegisteredAccount>>(
      settings,
      '/v1/auth/register',
      {
        method: 'POST',
        body: JSON.stringify({ username, email, password }),
      }
    );
    return resp.data;
  },
};
