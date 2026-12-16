import type { GlucoseRecord, MealMeasurements, MealPeriod, Source } from '../domain/glucose';
import { DEFAULT_API_URL } from './settings';
import type { ApiConnection } from './settings';

export interface CreateGlucosePayload extends MealMeasurements {
  source: Source;
  mealPeriod: MealPeriod;
  message?: string;
  note?: string;
  recommendation?: string;
}

export interface ReadingsRequest {
  signal?: AbortSignal;
  onResponse?: () => void;
}

export interface GlucoseRepository {
  getAll(connection: ApiConnection, request?: ReadingsRequest): Promise<GlucoseRecord[]>;
  create(connection: ApiConnection, payload: CreateGlucosePayload): Promise<GlucoseRecord>;
  remove(connection: ApiConnection, id: string): Promise<void>;
}

export async function listReadings(
  repository: GlucoseRepository,
  connection: ApiConnection,
  request?: ReadingsRequest,
): Promise<GlucoseRecord[]> {
  const records = await repository.getAll(connection, request);
  return [...records].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function testReadingsConnection(
  repository: GlucoseRepository,
  apiBaseUrl: string,
  token?: string | null,
): Promise<{ ok: true; latencyMs: number; count: number } | { ok: false; latencyMs: number; error: string }> {
  const start = performance.now();
  try {
    const records = await repository.getAll({
      apiBaseUrl: apiBaseUrl.trim() || DEFAULT_API_URL,
      token: token ?? null,
    });
    return { ok: true, latencyMs: Math.round(performance.now() - start), count: records.length };
  } catch (error) {
    return {
      ok: false,
      latencyMs: Math.round(performance.now() - start),
      error: error instanceof Error ? error.message : 'Falha de conexão',
    };
  }
}
