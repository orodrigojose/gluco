import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  AppSettings,
  CreateGlucosePayload,
  GlucoseRecord,
  MealPeriod,
} from '@/types/gluco';
import { glucoApi, loadSettings, resetDemoRecords, saveSettings } from '@/services/api';
import { calculateStreak } from '@/utils/glucose';
import { AddReadingModal } from '@/components/AddReadingModal';

interface GlucoContextValue {
  records: GlucoseRecord[];
  settings: AppSettings;
  loading: boolean;
  apiError: string | null;
  streak: { current: number; best: number };
  refresh: () => Promise<void>;
  updateSettings: (next: AppSettings) => void;
  addReading: (payload: CreateGlucosePayload) => Promise<void>;
  deleteReading: (id: string) => Promise<void>;
  openAddModal: (meal?: MealPeriod) => void;
  restoreDemo: () => Promise<void>;
}

const GlucoContext = createContext<GlucoContextValue | null>(null);

export function GlucoProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [records, setRecords] = useState<GlucoseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [initialMeal, setInitialMeal] = useState<MealPeriod>('LUNCH');

  const refresh = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const data = await glucoApi.getAll(settings);
      setRecords(data);
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : 'Erro ao conectar à API'
      );
    } finally {
      setLoading(false);
    }
  }, [settings]);

  useEffect(() => {
    refresh();
  }, [settings.demoMode, settings.apiBaseUrl, settings.token]);

  const updateSettings = useCallback((next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
  }, []);

  const addReading = useCallback(
    async (payload: CreateGlucosePayload) => {
      const created = await glucoApi.create(settings, payload);
      setRecords((prev) => [created, ...prev]);
    },
    [settings]
  );

  const deleteReading = useCallback(
    async (id: string) => {
      await glucoApi.remove(settings, id);
      setRecords((prev) => prev.filter((r) => r.id !== id));
    },
    [settings]
  );

  const openAddModal = useCallback((meal?: MealPeriod) => {
    if (meal) setInitialMeal(meal);
    setModalVisible(true);
  }, []);

  const restoreDemo = useCallback(async () => {
    const fresh = resetDemoRecords();
    setRecords(fresh);
  }, []);

  const streak = useMemo(() => calculateStreak(records), [records]);

  return (
    <GlucoContext.Provider
      value={{
        records,
        settings,
        loading,
        apiError,
        streak,
        refresh,
        updateSettings,
        addReading,
        deleteReading,
        openAddModal,
        restoreDemo,
      }}
    >
      {children}
      <AddReadingModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSubmit={addReading}
        targetMin={settings.targetMin}
        targetMax={settings.targetMax}
        initialMealPeriod={initialMeal}
      />
    </GlucoContext.Provider>
  );
}

export function useGluco(): GlucoContextValue {
  const ctx = useContext(GlucoContext);
  if (!ctx) throw new Error('useGluco must be used inside GlucoProvider');
  return ctx;
}
