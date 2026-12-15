import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MealDetails } from '@/components/MealDetails';
import { useGluco } from '@/context/GlucoContext';
import type { GlucoseRecord, HeatmapMode } from '@/types/gluco';
import {
  GLUCO_COLORS,
  MEAL_META,
  SOURCE_META,
  computePeriodStats,
  formatMonthYear,
  formatTime,
  getGlucoseStatus,
  glucoseMeasurements,
  mealGlucose,
  toDayKey,
} from '@/utils/glucose';
import {
  GlucoIcon,
  mealPeriodIconName,
  sourceIconName,
} from '@/components/GlucoIcon';

const WEEKDAYS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];

export default function MonthlyScreen() {
  const { records, settings, streak } = useGluco();
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [mode, setMode] = useState<HeatmapMode>('frequency');
  const [selectedDayKey, setSelectedDayKey] = useState<string>(() =>
    toDayKey(new Date())
  );

  const recordsByDay = useMemo(() => {
    const map = new Map<string, GlucoseRecord[]>();
    for (const r of records) {
      const k = toDayKey(r.createdAt);
      const list = map.get(k);
      if (list) list.push(r);
      else map.set(k, [r]);
    }
    return map;
  }, [records]);

  const calendarCells = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startOffset = (firstDay.getDay() + 6) % 7;
    const totalDays = lastDay.getDate();
    const todayKey = toDayKey(new Date());

    const cells: Array<{
      key: string;
      dayNumber: number;
      isToday: boolean;
      count: number;
      average: number | null;
      inRangePercent: number | null;
    } | null> = [];

    for (let i = 0; i < startOffset; i++) cells.push(null);

    for (let d = 1; d <= totalDays; d++) {
      const date = new Date(year, month, d);
      const key = toDayKey(date);
      const dayRecs = recordsByDay.get(key) ?? [];
      const stats = computePeriodStats(
        dayRecs,
        settings.targetMin,
        settings.targetMax
      );
      cells.push({
        key,
        dayNumber: d,
        isToday: key === todayKey,
        count: stats.count,
        average: stats.count > 0 ? stats.average : null,
        inRangePercent: stats.count > 0 ? stats.inRangePercent : null,
      });
    }
    return cells;
  }, [currentMonth, recordsByDay, settings.targetMin, settings.targetMax]);

  const monthReadings = useMemo(() => {
    const y = currentMonth.getFullYear();
    const m = currentMonth.getMonth();
    return glucoseMeasurements(records.filter((r) => {
      const d = new Date(r.createdAt);
      return d.getFullYear() === y && d.getMonth() === m;
    }));
  }, [records, currentMonth]);

  const activeDays = useMemo(
    () => new Set(monthReadings.map((r) => toDayKey(r.createdAt))).size,
    [monthReadings]
  );

  const selectedRecords = (recordsByDay.get(selectedDayKey) ?? []).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  function getCellColors(count: number, inRangePct: number | null) {
    if (count === 0) {
      return { bg: '#F8FAFC', border: '#E2E8F0', text: '#94A3B8' };
    }
    if (mode === 'frequency') {
      if (count === 1) return { bg: '#DBEAFE', border: '#93C5FD', text: '#1E3A8A' };
      if (count === 2) return { bg: '#93C5FD', border: '#60A5FA', text: '#0F172A' };
      if (count === 3) return { bg: '#2563EB', border: '#1D4ED8', text: '#FFFFFF' };
      return { bg: '#0B2C9F', border: '#081F73', text: '#FFFFFF' };
    }
    const pct = inRangePct ?? 0;
    if (pct >= 80) return { bg: '#16A34A', border: '#15803D', text: '#FFFFFF' };
    if (pct >= 50) return { bg: '#F59E0B', border: '#D97706', text: '#FFFFFF' };
    return { bg: '#DC2626', border: '#B91C1C', text: '#FFFFFF' };
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>HABIT TRACKER MENSAL</Text>
        <Text style={styles.title}>Visão Mensal</Text>

        {/* Month Switcher */}
        <View style={styles.monthNav}>
          <Pressable
            style={styles.navBtn}
            onPress={() =>
              setCurrentMonth(
                (p) => new Date(p.getFullYear(), p.getMonth() - 1, 1)
              )
            }
          >
            <GlucoIcon name="chevron_left" size={20} color={GLUCO_COLORS.text} />
          </Pressable>
          <Text style={styles.monthTitle}>{formatMonthYear(currentMonth)}</Text>
          <Pressable
            style={styles.navBtn}
            onPress={() =>
              setCurrentMonth(
                (p) => new Date(p.getFullYear(), p.getMonth() + 1, 1)
              )
            }
          >
            <GlucoIcon name="chevron_right" size={20} color={GLUCO_COLORS.text} />
          </Pressable>
        </View>

        {/* Mini KPIs */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Dias ativos</Text>
            <Text style={[styles.kpiVal, { color: GLUCO_COLORS.cobalt }]}>
              {activeDays}
            </Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Ofensiva</Text>
            <Text style={[styles.kpiVal, { color: GLUCO_COLORS.amber }]}>
              {streak.current}d
            </Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Leituras</Text>
            <Text style={[styles.kpiVal, { color: GLUCO_COLORS.text }]}>
              {monthReadings.length}
            </Text>
          </View>
        </View>

        {/* Mode Toggle */}
        <View style={styles.segmented}>
          <Pressable
            style={[styles.segBtn, mode === 'frequency' && styles.segActive]}
            onPress={() => setMode('frequency')}
          >
            <GlucoIcon
              name="calendar"
              size={15}
              color={mode === 'frequency' ? GLUCO_COLORS.cobalt : GLUCO_COLORS.textMuted}
            />
            <Text
              style={[
                styles.segText,
                mode === 'frequency' && styles.segTextActive,
              ]}
            >
              Frequência
            </Text>
          </Pressable>
          <Pressable
            style={[styles.segBtn, mode === 'quality' && styles.segActive]}
            onPress={() => setMode('quality')}
          >
            <GlucoIcon
              name="pulse"
              size={15}
              color={mode === 'quality' ? GLUCO_COLORS.cobalt : GLUCO_COLORS.textMuted}
            />
            <Text
              style={[styles.segText, mode === 'quality' && styles.segTextActive]}
            >
              Controle
            </Text>
          </Pressable>
        </View>

        {/* Calendar Card */}
        <View style={styles.calendarCard}>
          <View style={styles.weekdayRow}>
            {WEEKDAYS.map((w, i) => (
              <Text key={i} style={styles.weekdayText}>
                {w}
              </Text>
            ))}
          </View>

          <View style={styles.grid}>
            {calendarCells.map((cell, idx) => {
              if (!cell) {
                return <View key={`empty-${idx}`} style={styles.dayCellEmpty} />;
              }
              const colors = getCellColors(
                cell.count,
                cell.inRangePercent
              );
              const selected = cell.key === selectedDayKey;
              return (
                <Pressable
                  key={cell.key}
                  style={[
                    styles.dayCell,
                    {
                      backgroundColor: colors.bg,
                      borderColor: selected ? GLUCO_COLORS.cobalt : colors.border,
                      borderWidth: selected ? 2.5 : 1,
                    },
                  ]}
                  onPress={() => setSelectedDayKey(cell.key)}
                >
                  <Text style={[styles.dayNum, { color: colors.text }]}>
                    {cell.dayNumber}
                  </Text>
                  {cell.count > 0 && (
                    <Text style={[styles.dayMeta, { color: colors.text }]}>
                      {mode === 'frequency'
                        ? `${cell.count}x`
                        : `${cell.average}`}
                    </Text>
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Selected Day Details */}
        <View style={styles.detailCard}>
          <Text style={styles.detailTitle}>
            Dia {selectedDayKey.split('-').reverse().join('/')}
          </Text>
          {selectedRecords.length === 0 ? (
            <Text style={styles.detailEmpty}>
              Nenhum registro encontrado neste dia.
            </Text>
          ) : (
            selectedRecords.map((item) => {
              const { before, after } = mealGlucose(item);
              const value = after ?? before ?? item.value;
              const st = value != null
                ? getGlucoseStatus(value, settings.targetMin, settings.targetMax)
                : null;
              const meal = MEAL_META[item.mealPeriod] ?? MEAL_META.LUNCH;
              const src = SOURCE_META[item.source] ?? SOURCE_META.WEB;
              return (
                <View key={item.id} style={styles.detailRow}>
                  {st && <View
                    style={[
                      styles.detailVal,
                      { backgroundColor: st.bgColor, borderColor: st.borderColor },
                    ]}
                  >
                    <Text style={[styles.detailValText, { color: st.color }]}>
                      {value}
                    </Text>
                  </View>}
                  <View style={{ flex: 1, gap: 2 }}>
                    <View style={styles.iconRow}>
                      <GlucoIcon
                        name={mealPeriodIconName(item.mealPeriod)}
                        size={13}
                        color={GLUCO_COLORS.cobalt}
                      />
                      <Text style={styles.detailMeal}>
                        {meal.label} • {formatTime(item.createdAt)}
                      </Text>
                    </View>
                    <MealDetails measurement={item} />
                    {item.value != null && <Text style={styles.detailSrc}>Sem horário relativo à refeição · {item.value} mg/dL</Text>}
                    <View style={styles.iconRow}>
                      <GlucoIcon
                        name={sourceIconName(item.source)}
                        size={12}
                        color={src.color}
                      />
                      <Text style={[styles.detailSrc, { color: src.color }]}>
                        {src.label}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: GLUCO_COLORS.bg },
  content: { padding: 16, paddingBottom: 32, gap: 12 },
  eyebrow: {
    fontSize: 11,
    fontWeight: '900',
    color: GLUCO_COLORS.cobalt,
    letterSpacing: 0.8,
  },
  title: { fontSize: 24, fontWeight: '900', color: GLUCO_COLORS.text },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: GLUCO_COLORS.border,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitle: { fontSize: 16, fontWeight: '800', color: GLUCO_COLORS.text },
  kpiRow: { flexDirection: 'row', gap: 8 },
  kpiCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: GLUCO_COLORS.border,
    borderRadius: 14,
    padding: 10,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  kpiLabel: { fontSize: 11, fontWeight: '700', color: GLUCO_COLORS.textMuted },
  kpiVal: { fontSize: 21, fontWeight: '900' },
  segmented: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 12,
    padding: 3,
    gap: 4,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  segActive: { backgroundColor: '#FFFFFF' },
  segText: { fontSize: 13, fontWeight: '700', color: GLUCO_COLORS.textMuted },
  segTextActive: { color: GLUCO_COLORS.cobalt, fontWeight: '800' },
  calendarCard: {
    borderWidth: 1,
    borderColor: GLUCO_COLORS.border,
    borderRadius: 18,
    padding: 12,
    gap: 8,
    backgroundColor: '#FFFFFF',
  },
  weekdayRow: { flexDirection: 'row' },
  weekdayText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '800',
    color: GLUCO_COLORS.textMuted,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  dayCellEmpty: { width: '13%', aspectRatio: 1 },
  dayCell: {
    width: '13%',
    aspectRatio: 1,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNum: { fontSize: 12, fontWeight: '800' },
  dayMeta: { fontSize: 9, fontWeight: '800' },
  detailCard: {
    borderWidth: 1,
    borderColor: GLUCO_COLORS.border,
    borderRadius: 16,
    padding: 14,
    gap: 10,
    backgroundColor: '#FFFFFF',
  },
  detailTitle: { fontSize: 15, fontWeight: '800', color: GLUCO_COLORS.text },
  detailEmpty: { fontSize: 13, fontWeight: '600', color: GLUCO_COLORS.textMuted },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  detailVal: {
    width: 52,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  detailValText: { fontSize: 15, fontWeight: '900' },
  iconRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  detailMeal: { fontSize: 13, fontWeight: '800', color: GLUCO_COLORS.text },
  detailSrc: { fontSize: 11, fontWeight: '700' },
});
