import type {
  ApiConnection,
  ApiResponse,
  AppSettings,
  CreateGlucosePayload,
  GlucoseRecord,
  RegisterResponseDTO,
  TokenResponseDTO,
} from '../types/gluco';

const SETTINGS_KEY = 'gluco_desktop_settings_v1';

export const DEFAULT_API_URL = '/api';

export const DEFAULT_SETTINGS: AppSettings = {
  apiBaseUrl: DEFAULT_API_URL,
  targetMin: 70,
  targetMax: 180,
  dailyGoal: 4,
  userEmail: 'admin@gluco.local',
  token: null,
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const saved = JSON.parse(raw) as Partial<AppSettings>;
    return {
      apiBaseUrl: saved.apiBaseUrl === 'http://localhost:8080'
        ? DEFAULT_API_URL
        : saved.apiBaseUrl || DEFAULT_API_URL,
      targetMin: saved.targetMin ?? DEFAULT_SETTINGS.targetMin,
      targetMax: saved.targetMax ?? DEFAULT_SETTINGS.targetMax,
      dailyGoal: saved.dailyGoal ?? DEFAULT_SETTINGS.dailyGoal,
      userEmail: saved.userEmail ?? DEFAULT_SETTINGS.userEmail,
      token: saved.token ?? null,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

async function apiFetch<T>(
  settings: ApiConnection,
  path: string,
  options: RequestInit = {},
  onResponse?: () => void,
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

export const glucoApi = {
  async getAll(
    settings: ApiConnection,
    { signal, onResponse }: { signal?: AbortSignal; onResponse?: () => void } = {},
  ): Promise<GlucoseRecord[]> {
    const resp = await apiFetch<ApiResponse<GlucoseRecord[]>>(
      settings, '/v1/glico/', { signal }, onResponse,
    );
    if (!resp.success || !Array.isArray(resp.data)) {
      throw new Error(resp.message || 'A API retornou uma lista de leituras inválida.');
    }
    return resp.data.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  async create(
    settings: AppSettings,
    payload: CreateGlucosePayload
  ): Promise<GlucoseRecord> {
    const resp = await apiFetch<ApiResponse<GlucoseRecord>>(settings, '/v1/glico/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return resp.data;
  },

  async remove(settings: AppSettings, id: string): Promise<void> {
    await apiFetch<ApiResponse<string>>(settings, `/v1/glico/${id}`, {
      method: 'DELETE',
    });
  },

  async login(
    settings: AppSettings,
    email: string,
    password: string
  ): Promise<TokenResponseDTO> {
    const resp = await apiFetch<ApiResponse<TokenResponseDTO>>(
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
    settings: AppSettings,
    username: string,
    email: string,
    password: string
  ): Promise<RegisterResponseDTO> {
    const resp = await apiFetch<ApiResponse<RegisterResponseDTO>>(
      settings,
      '/v1/auth/register',
      {
        method: 'POST',
        body: JSON.stringify({ username, email, password }),
      }
    );
    return resp.data;
  },

  async testConnection(
    apiBaseUrl: string,
    token?: string | null
  ): Promise<{ ok: boolean; latencyMs: number; count?: number; error?: string }> {
    const start = performance.now();
    try {
      const records = await glucoApi.getAll({
        apiBaseUrl: apiBaseUrl.trim() || DEFAULT_API_URL,
        token: token ?? null,
      });
      return {
        ok: true,
        latencyMs: Math.round(performance.now() - start),
        count: records.length,
      };
    } catch (err) {
      const latencyMs = Math.round(performance.now() - start);
      return {
        ok: false,
        latencyMs,
        error: err instanceof Error ? err.message : 'Falha de conexão',
      };
    }
  },
};
