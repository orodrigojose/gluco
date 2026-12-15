import { toDayKey } from '@/utils/glucose';
import { Platform } from 'react-native';
import type {
  ApiResponse,
  AppSettings,
  CreateGlucosePayload,
  GlucoseRecord,
  MealPeriod,
  RegisterResponseDTO,
  Source,
  TokenResponseDTO,
} from '@/types/gluco';

const SETTINGS_KEY = 'gluco_mobile_settings_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  apiBaseUrl: Platform.OS === 'android' ? 'http://10.0.2.2:8080' : 'http://localhost:8080',
  demoMode: true,
  targetMin: 70,
  targetMax: 180,
  dailyGoal: 4,
  userEmail: 'admin@gluco.local',
  token: null,
};

let memorySettings: AppSettings | null = null;
let memoryDemoRecords: GlucoseRecord[] | null = null;

export function loadSettings(): AppSettings {
  if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch {
      // ignore
    }
  }
  return memorySettings ?? DEFAULT_SETTINGS;
}

export function saveSettings(settings: AppSettings): void {
  memorySettings = settings;
  if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function generateInitialDemoRecords(): GlucoseRecord[] {
  const records: GlucoseRecord[] = [];
  const now = new Date();
  const sources: Source[] = ['WHATSAPP', 'TELEGRAM', 'WEB'];
  const meals: { period: MealPeriod; hour: number; base: number }[] = [
    { period: 'BREAKFAST', hour: 7, base: 108 },
    { period: 'LUNCH', hour: 12, base: 148 },
    { period: 'SNACK', hour: 16, base: 132 },
    { period: 'DINNER', hour: 20, base: 155 },
  ];

  for (let daysAgo = 45; daysAgo >= 1; daysAgo--) {
    const date = new Date(now);
    date.setDate(now.getDate() - daysAgo);
    const seedBase = daysAgo * 17 + date.getDate();

    const skipRoll = seededRandom(seedBase);
    if (skipRoll < 0.1) continue;

    const countForDay =
      skipRoll < 0.25 ? 1 : skipRoll < 0.5 ? 2 : skipRoll < 0.78 ? 3 : 4;
    const trendOffset = daysAgo <= 6 ? 18 : 0;

    for (let i = 0; i < countForDay; i++) {
      const meal = meals[i % meals.length];
      const r = seededRandom(seedBase + i * 31);
      const value = Math.max(
        58,
        Math.min(295, Math.round(meal.base + trendOffset + (r - 0.42) * 75))
      );
      const recordDate = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
        meal.hour,
        Math.floor(r * 45)
      );
      const source = sources[Math.floor(seededRandom(seedBase + i * 7) * sources.length)];

      records.push({
        id: `demo-${daysAgo}-${i}`,
        value,
        source,
        mealPeriod: meal.period,
        note: i % 2 === 0 ? 'Registro automático' : null,
        message: `${value} mg/dL`,
        recommendation:
          value > 180
            ? 'Hidrate-se e faça uma caminhada leve.'
            : value < 70
              ? 'Consuma 15g de carboidrato rápido.'
              : 'Excelente controle!',
        createdAt: recordDate.toISOString(),
        updatedAt: recordDate.toISOString(),
      });
    }
  }

  const today = new Date();
  const todaySamples: Array<{
    hour: number;
    minute: number;
    value: number;
    source: Source;
    mealPeriod: MealPeriod;
    note: string;
    recommendation: string;
  }> = [
    {
      hour: 7,
      minute: 25,
      value: 104,
      source: 'WHATSAPP',
      mealPeriod: 'BREAKFAST',
      note: 'Jejum matinal via WhatsApp',
      recommendation: 'Ótimo começo de dia dentro da meta!',
    },
    {
      hour: 12,
      minute: 40,
      value: 162,
      source: 'TELEGRAM',
      mealPeriod: 'LUNCH',
      note: 'Pós-almoço via Telegram',
      recommendation: 'Dentro da faixa alvo!',
    },
    {
      hour: 16,
      minute: 15,
      value: 194,
      source: 'WEB',
      mealPeriod: 'SNACK',
      note: 'Lanche da tarde no app',
      recommendation: 'Levemente acima da meta. Beba água.',
    },
  ];

  todaySamples.forEach((sample, idx) => {
    const d = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
      sample.hour,
      sample.minute
    );
    records.push({
      id: `demo-today-${idx}`,
      value: sample.value,
      source: sample.source,
      mealPeriod: sample.mealPeriod,
      note: sample.note,
      message: `${sample.value} mg/dL`,
      recommendation: sample.recommendation,
      createdAt: d.toISOString(),
      updatedAt: d.toISOString(),
    });
  });

  return records.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

function getDemoRecords(): GlucoseRecord[] {
  if (!memoryDemoRecords) {
    memoryDemoRecords = generateInitialDemoRecords();
  }
  return memoryDemoRecords;
}

export function resetDemoRecords(): GlucoseRecord[] {
  memoryDemoRecords = generateInitialDemoRecords();
  return memoryDemoRecords;
}

async function apiFetch<T>(
  settings: AppSettings,
  path: string,
  options: RequestInit = {}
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
    let errMsg = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      errMsg = body?.message || body?.error || errMsg;
    } catch {
      // ignore
    }
    throw new Error(errMsg);
  }

  return res.json() as Promise<T>;
}

export const glucoApi = {
  async getAll(settings: AppSettings): Promise<GlucoseRecord[]> {
    if (settings.demoMode) {
      return [...getDemoRecords()];
    }
    const resp = await apiFetch<ApiResponse<GlucoseRecord[]>>(settings, '/v1/glico/');
    const list = Array.isArray(resp.data) ? resp.data : [];
    return list.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  async create(
    settings: AppSettings,
    payload: CreateGlucosePayload
  ): Promise<GlucoseRecord> {
    if (settings.demoMode) {
      const nowIso = new Date().toISOString();
      const records = getDemoRecords();
      const existing = records.find((record) =>
        record.mealPeriod === payload.mealPeriod && toDayKey(record.createdAt) === toDayKey(nowIso)
      );
      const { beforeMeal, afterMeal, insulinUnits } = payload;
      if (
        (existing?.beforeMeal != null && beforeMeal != null && existing.beforeMeal !== beforeMeal) ||
        (existing?.afterMeal != null && afterMeal != null && existing.afterMeal !== afterMeal) ||
        (existing?.insulinUnits != null && insulinUnits != null && existing.insulinUnits !== insulinUnits)
      ) {
        throw new Error('Já existe um valor diferente em um dos campos desta refeição.');
      }
      const created: GlucoseRecord = {
        id: existing?.id ?? `demo-${Date.now()}`,
        value: existing?.value ?? null,
        source: existing?.source ?? payload.source,
        mealPeriod: payload.mealPeriod,
        note: existing?.note ?? payload.note,
        message: existing?.message,
        recommendation: existing?.recommendation,
        beforeMeal: beforeMeal ?? existing?.beforeMeal,
        afterMeal: afterMeal ?? existing?.afterMeal,
        insulinUnits: insulinUnits ?? existing?.insulinUnits,
        createdAt: existing?.createdAt ?? nowIso,
        updatedAt: nowIso,
      };
      memoryDemoRecords = [created, ...records.filter((record) => record.id !== created.id)];
      return created;
    }

    const resp = await apiFetch<ApiResponse<GlucoseRecord>>(settings, '/v1/glico/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return resp.data;
  },

  async remove(settings: AppSettings, id: string): Promise<void> {
    if (settings.demoMode) {
      memoryDemoRecords = getDemoRecords().filter((r) => r.id !== id);
      return;
    }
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
    const start = Date.now();
    try {
      const base = apiBaseUrl.replace(/\/+$/, '');
      const headers: Record<string, string> = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const res = await fetch(`${base}/v1/glico/`, { headers });
      const latencyMs = Date.now() - start;
      if (!res.ok) {
        return { ok: false, latencyMs, error: `HTTP ${res.status}` };
      }
      const json = (await res.json()) as ApiResponse<GlucoseRecord[]>;
      return {
        ok: true,
        latencyMs,
        count: Array.isArray(json.data) ? json.data.length : 0,
      };
    } catch (err) {
      return {
        ok: false,
        latencyMs: Date.now() - start,
        error: err instanceof Error ? err.message : 'Falha de conexão',
      };
    }
  },
};
