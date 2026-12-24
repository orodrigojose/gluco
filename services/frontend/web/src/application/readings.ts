import type { GlucoseRecord, MealMeasurements, MealPeriod, Source } from '../domain/glucose';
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
