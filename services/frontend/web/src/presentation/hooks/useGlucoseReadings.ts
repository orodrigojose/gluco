import { useEffect, useMemo, useState } from 'react';
import { listReadings } from '../../application/readings';
import type { GlucoseRepository } from '../../application/readings';
import type { ApiConnection } from '../../application/settings';
import type { GlucoseRecord } from '../../domain/glucose';

interface ReadingsSnapshot {
  query: ApiConnection;
  records: GlucoseRecord[] | null;
  error: string | null;
}

const EMPTY_READINGS: GlucoseRecord[] = [];

export function useGlucoseReadings(repository: GlucoseRepository, { apiBaseUrl, token }: ApiConnection) {
  const [revision, setRevision] = useState(0);
  const [snapshot, setSnapshot] = useState<ReadingsSnapshot | null>(null);
  const query = useMemo(() => ({ apiBaseUrl, token, revision }), [apiBaseUrl, token, revision]);

  useEffect(() => {
    const request = new AbortController();
    const load = async () => {
      try {
        const records = await listReadings(repository, query, { signal: request.signal });
        if (!request.signal.aborted) {
          setSnapshot({ query, records, error: null });
        }
      } catch (error) {
        if (request.signal.aborted) return;
        setSnapshot((previous) => ({
          query,
          records: previous?.query.apiBaseUrl === query.apiBaseUrl && previous.query.token === query.token
            ? previous.records
            : null,
          error: error instanceof Error ? error.message : 'Erro ao carregar os registros.',
        }));
      }
    };

    void load();
    return () => request.abort();
  }, [repository, query]);

  const current = snapshot?.query.apiBaseUrl === apiBaseUrl && snapshot.query.token === token ? snapshot : null;
  const loading = current?.query !== query;

  return {
    records: current?.records ?? EMPTY_READINGS,
    hasLoaded: current?.records != null,
    loading,
    error: loading ? null : current?.error ?? null,
    refresh: () => setRevision((previous) => previous + 1),
  };
}
