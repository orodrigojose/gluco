import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGluco } from '@/context/GlucoContext';
import type { MetricsPeriod } from '@/types/gluco';
import {
  ALL_MEAL_PERIODS,
  GLUCO_COLORS,
  MEAL_META,
  averageGlucoseForMeal,
  computeDiabetesTrend,
  summarizeGlucoseMeasurements,
  glucoseMeasurements,
  formatShortWeekday,
  formatTime,
  readingPhase,
  toDayKey,
} from '@/utils/glucose';
import { GlucoIcon, mealPeriodIconName } from '@/components/GlucoIcon';

interface BarPoint {
  label: string;
  value: number | null;
  phase?: string | null;
}

export default function MetricsScreen() {
  const { records, settings } = useGluco();
  const [period, setPeriod] = useState<MetricsPeriod>('weekly');

  const { currentRecords, previousRecords, barPoints, periodLabel, prevLabel } =
    useMemo(() => {
      const measurements = glucoseMeasurements(records);
      const now = new Date();
      const todayStart = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
      );

      if (period === 'daily') {
        const yStart = new Date(todayStart);
        yStart.setDate(todayStart.getDate() - 1);
        const curr = measurements
          .filter((r) => toDayKey(r.createdAt) === toDayKey(todayStart))
          .sort(
            (a, b) =>
              new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        const prev = measurements.filter(
          (r) => toDayKey(r.createdAt) === toDayKey(yStart)
        );
        const pts: BarPoint[] = curr.map((r) => ({
          label: formatTime(r.createdAt),
          value: r.value,
          phase: readingPhase(r.mealPeriod),
        }));
        return {
          currentRecords: curr,
          previousRecords: prev,
          barPoints: pts,
          periodLabel: 'Hoje',
          prevLabel: 'dia anterior',
        };
      }

      if (period === 'weekly') {
        const currStart = new Date(todayStart);
        currStart.setDate(todayStart.getDate() - 6);
        const prevStart = new Date(currStart);
        prevStart.setDate(currStart.getDate() - 7);

        const curr = measurements.filter(
          (r) => new Date(r.createdAt).getTime() >= currStart.getTime()
        );
        const prev = measurements.filter((r) => {
          const t = new Date(r.createdAt).getTime();
          return t >= prevStart.getTime() && t < currStart.getTime();
        });

        const pts: BarPoint[] = [];
        for (let i = 6; i >= 0; i--) {
          const d = new Date(todayStart);
          d.setDate(todayStart.getDate() - i);
          const key = toDayKey(d);
          const dayRecs = curr.filter((r) => toDayKey(r.createdAt) === key);
          const avg =
            dayRecs.length > 0
              ? Math.round(
                  dayRecs.reduce((a, b) => a + b.value, 0) / dayRecs.length
                )
              : null;
          pts.push({ label: formatShortWeekday(d), value: avg });
        }
        return {
          currentRecords: curr,
          previousRecords: prev,
          barPoints: pts,
          periodLabel: '7 dias',
          prevLabel: '7 dias anteriores',
        };
      }

      const currStart = new Date(todayStart);
      currStart.setDate(todayStart.getDate() - 27);
      const prevStart = new Date(currStart);
      prevStart.setDate(currStart.getDate() - 28);

      const curr = measurements.filter(
        (r) => new Date(r.createdAt).getTime() >= currStart.getTime()
      );
      const prev = measurements.filter((r) => {
        const t = new Date(r.createdAt).getTime();
        return t >= prevStart.getTime() && t < currStart.getTime();
      });

      const pts: BarPoint[] = [];
      for (let w = 0; w < 4; w++) {
        const wStart = new Date(currStart);
        wStart.setDate(currStart.getDate() + w * 7);
        const wEnd = new Date(wStart);
        wEnd.setDate(wStart.getDate() + 7);
        const wRecs = curr.filter((r) => {
          const t = new Date(r.createdAt).getTime();
          return t >= wStart.getTime() && t < wEnd.getTime();
        });
        const avg =
          wRecs.length > 0
            ? Math.round(wRecs.reduce((a, b) => a + b.value, 0) / wRecs.length)
            : null;
        pts.push({ label: `Sem ${w + 1}`, value: avg });
      }
      return {
        currentRecords: curr,
        previousRecords: prev,
        barPoints: pts,
        periodLabel: '28 dias',
        prevLabel: 'mês anterior',
      };
    }, [records, period]);

  const hasReadingsWithoutPhase = currentRecords.some((record) => record.meal && !readingPhase(record.mealPeriod));
  const hasChartPhases = barPoints.some((point) => point.phase != null);
  const currentStats = useMemo(
    () =>
      summarizeGlucoseMeasurements(currentRecords, settings.targetMin, settings.targetMax),
    [currentRecords, settings.targetMin, settings.targetMax]
  );
  const previousStats = useMemo(
    () =>
      summarizeGlucoseMeasurements(
        previousRecords,
        settings.targetMin,
        settings.targetMax
      ),
    [previousRecords, settings.targetMin, settings.targetMax]
  );

  const trend = useMemo(
    () =>
      computeDiabetesTrend(
        currentStats,
        previousStats,
        settings.targetMax,
        prevLabel
      ),
    [currentStats, previousStats, settings.targetMax, prevLabel]
  );

  const trendColors =
    trend.tone === 'danger'
      ? { bg: '#FEF2F2', border: '#FECACA', text: '#991B1B' }
      : trend.tone === 'success'
        ? { bg: '#F0FDF4', border: '#BBF7D0', text: '#166534' }
        : { bg: GLUCO_COLORS.iceBlue, border: GLUCO_COLORS.iceBorder, text: GLUCO_COLORS.cobalt };

  const trendIconName =
    trend.direction === 'rising'
      ? 'rising'
      : trend.direction === 'falling'
        ? 'falling'
        : 'stable';

  const totalCount = Math.max(1, currentStats.count);
  const pctHypo = Math.round((currentStats.hypoCount / totalCount) * 100);
  const pctNormal = Math.round((currentStats.normalCount / totalCount) * 100);
  const pctElevated = Math.round((currentStats.elevatedCount / totalCount) * 100);
  const pctHigh = Math.max(0, 100 - pctHypo - pctNormal - pctElevated);

  const maxChartVal = Math.max(
    240,
    settings.targetMax + 30,
    ...barPoints.map((p) => p.value ?? 0)
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>ANÁLISE DE TENDÊNCIA</Text>
        <Text style={styles.title}>Métricas & Evolução</Text>

        {/* Period Switcher */}
        <View style={styles.segmented}>
          {(['daily', 'weekly', 'monthly'] as MetricsPeriod[]).map((p) => (
            <Pressable
              key={p}
              style={[styles.segBtn, period === p && styles.segActive]}
              onPress={() => setPeriod(p)}
            >
              <Text
                style={[styles.segText, period === p && styles.segTextActive]}
              >
                {p === 'daily' ? 'Diário' : p === 'weekly' ? 'Semanal' : 'Mensal'}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Diabetes Trend Banner */}
        <View
          style={[
            styles.trendBanner,
            {
              backgroundColor: trendColors.bg,
              borderColor: trendColors.border,
            },
          ]}
        >
          <View style={styles.trendIconBox}>
            <GlucoIcon
              name={trendIconName}
              size={22}
              color={trendColors.text}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.trendTitle, { color: trendColors.text }]}>
              {trend.title}
            </Text>
            <Text style={[styles.trendDesc, { color: trendColors.text }]}>
              {trend.description}
            </Text>
          </View>
        </View>

        {/* KPIs */}
        <View style={styles.kpiGrid}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Média</Text>
            <Text style={[styles.kpiVal, { color: GLUCO_COLORS.cobalt }]}>
              {currentStats.count > 0 ? currentStats.average : '--'}
            </Text>
            <Text style={styles.kpiSub}>mg/dL</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Na Faixa</Text>
            <Text style={[styles.kpiVal, { color: GLUCO_COLORS.green }]}>
              {currentStats.count > 0 ? `${currentStats.inRangePercent}%` : '--'}
            </Text>
            <Text style={styles.kpiSub}>
              {settings.targetMin}–{settings.targetMax}
            </Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Mín / Máx</Text>
            <Text style={styles.kpiVal}>
              {currentStats.count > 0
                ? `${currentStats.min}/${currentStats.max}`
                : '--'}
            </Text>
            <Text style={styles.kpiSub}>{currentStats.count} reg.</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>A1C Est.</Text>
            <Text style={[styles.kpiVal, { color: GLUCO_COLORS.cobalt }]}>
              {currentStats.count > 0 ? `${currentStats.a1c}%` : '--'}
            </Text>
            <Text style={styles.kpiSub}>estimada</Text>
          </View>
        </View>

        {/* Bar Chart */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            Evolução Glicêmica ({periodLabel})
          </Text>
          {barPoints.every((p) => p.value === null) ? (
            <Text style={styles.emptyChart}>
              Sem leituras suficientes neste período.
            </Text>
          ) : (
            <View style={styles.chartBox}>
              {barPoints.map((pt, i) => {
                const val = pt.value ?? 0;
                const heightPct =
                  val > 0
                    ? Math.max(8, Math.round((val / maxChartVal) * 100))
                    : 0;
                const barColor =
                  val === 0
                    ? '#E2E8F0'
                    : val > settings.targetMax
                      ? GLUCO_COLORS.amber
                      : val < settings.targetMin
                        ? GLUCO_COLORS.red
                        : GLUCO_COLORS.cobalt;
                return (
                  <View key={i} style={styles.barCol}>
                    <Text style={styles.barValueText}>
                      {val > 0 ? val : ''}
                    </Text>
                    <View style={styles.barTrack}>
                      <View
                        style={[
                          styles.barFill,
                          {
                            height: `${heightPct}%`,
                            backgroundColor: barColor,
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.barLabel}>{pt.label}</Text>
                    {hasChartPhases && <Text style={[styles.barLabel, styles.barPhase]} numberOfLines={1}>{pt.phase}</Text>}
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* Time in Range */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Distribuição na Faixa (TIR)</Text>
          {currentStats.count === 0 ? (
            <Text style={styles.emptyChart}>Sem dados neste período.</Text>
          ) : (
            <>
              <View style={styles.tirBar}>
                {pctHypo > 0 && (
                  <View
                    style={[
                      styles.tirSeg,
                      { width: `${pctHypo}%`, backgroundColor: GLUCO_COLORS.red },
                    ]}
                  />
                )}
                {pctNormal > 0 && (
                  <View
                    style={[
                      styles.tirSeg,
                      { width: `${pctNormal}%`, backgroundColor: GLUCO_COLORS.green },
                    ]}
                  />
                )}
                {pctElevated > 0 && (
                  <View
                    style={[
                      styles.tirSeg,
                      { width: `${pctElevated}%`, backgroundColor: GLUCO_COLORS.amber },
                    ]}
                  />
                )}
                {pctHigh > 0 && (
                  <View
                    style={[
                      styles.tirSeg,
                      { width: `${pctHigh}%`, backgroundColor: '#991B1B' },
                    ]}
                  />
                )}
              </View>
              <View style={styles.tirLegend}>
                <View style={styles.tirLegendItem}>
                  <View style={[styles.dot, { backgroundColor: GLUCO_COLORS.green }]} />
                  <Text style={styles.tirItem}>Na Faixa: {pctNormal}%</Text>
                </View>
                <View style={styles.tirLegendItem}>
                  <View style={[styles.dot, { backgroundColor: GLUCO_COLORS.amber }]} />
                  <Text style={styles.tirItem}>Elevada: {pctElevated}%</Text>
                </View>
                <View style={styles.tirLegendItem}>
                  <View style={[styles.dot, { backgroundColor: '#991B1B' }]} />
                  <Text style={styles.tirItem}>Alta: {pctHigh}%</Text>
                </View>
                <View style={styles.tirLegendItem}>
                  <View style={[styles.dot, { backgroundColor: GLUCO_COLORS.red }]} />
                  <Text style={styles.tirItem}>Hipo: {pctHypo}%</Text>
                </View>
              </View>
            </>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Média por refeição (mg/dL)</Text>
          <View style={styles.mealRow}>
            <Text style={[styles.mealLabel, { flex: 1.7 }]}>Refeição</Text>
            <Text style={styles.mealValue}>Antes</Text>
            <Text style={styles.mealValue}>Depois</Text>
            {hasReadingsWithoutPhase && <Text style={styles.mealValue}>Avulsa</Text>}
          </View>
          {ALL_MEAL_PERIODS.map((meal) => (
            <View key={meal} style={styles.mealRow}>
              <View style={styles.mealLabelRow}>
                <GlucoIcon name={mealPeriodIconName(meal)} size={14} color={GLUCO_COLORS.cobalt} />
                <Text style={styles.mealLabel}>{MEAL_META[meal].short}</Text>
              </View>
              <Text style={styles.mealValue}>{averageGlucoseForMeal(currentRecords, `${meal}_BEFORE`) ?? '—'}</Text>
              <Text style={styles.mealValue}>{averageGlucoseForMeal(currentRecords, `${meal}_AFTER`) ?? '—'}</Text>
              {hasReadingsWithoutPhase && <Text style={styles.mealValue}>{averageGlucoseForMeal(currentRecords, meal) ?? '—'}</Text>}
            </View>
          ))}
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
  segmented: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 12,
    padding: 3,
    gap: 4,
  },
  segBtn: { flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: 'center' },
  segActive: { backgroundColor: '#FFFFFF' },
  segText: { fontSize: 13, fontWeight: '700', color: GLUCO_COLORS.textMuted },
  segTextActive: { color: GLUCO_COLORS.cobalt, fontWeight: '800' },
  trendBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  trendIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trendTitle: { fontSize: 15, fontWeight: '800' },
  trendDesc: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  kpiCard: {
    width: '48.5%',
    borderWidth: 1,
    borderColor: GLUCO_COLORS.border,
    borderRadius: 14,
    padding: 12,
    backgroundColor: '#FFFFFF',
  },
  kpiLabel: { fontSize: 11, fontWeight: '700', color: GLUCO_COLORS.textMuted },
  kpiVal: { fontSize: 22, fontWeight: '900', color: GLUCO_COLORS.text },
  kpiSub: { fontSize: 11, fontWeight: '600', color: GLUCO_COLORS.textMuted },
  card: {
    borderWidth: 1,
    borderColor: GLUCO_COLORS.border,
    borderRadius: 16,
    padding: 14,
    gap: 10,
    backgroundColor: '#FFFFFF',
  },
  cardTitle: { fontSize: 15, fontWeight: '800', color: GLUCO_COLORS.text },
  emptyChart: {
    textAlign: 'center',
    color: GLUCO_COLORS.textMuted,
    fontWeight: '600',
    paddingVertical: 16,
  },
  chartBox: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 150,
    gap: 6,
    paddingTop: 12,
  },
  barCol: { flex: 1, alignItems: 'center', height: '100%', gap: 4 },
  barValueText: { fontSize: 10, fontWeight: '800', color: '#334155', height: 14 },
  barTrack: {
    flex: 1,
    width: '100%',
    maxWidth: 26,
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: { width: '100%', borderRadius: 8 },
  barLabel: { fontSize: 10, fontWeight: '700', color: GLUCO_COLORS.textMuted },
  barPhase: { height: 14 },
  tirBar: {
    height: 16,
    borderRadius: 999,
    overflow: 'hidden',
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
  },
  tirSeg: { height: '100%' },
  tirLegend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  tirLegendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dot: { width: 9, height: 9, borderRadius: 999 },
  tirItem: { fontSize: 12, fontWeight: '700', color: '#334155' },
  mealRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  mealLabelRow: { flex: 1.7, flexDirection: 'row', alignItems: 'center', gap: 6 },
  mealLabel: { fontSize: 12, fontWeight: '800', color: GLUCO_COLORS.text },
  mealValue: { flex: 1, textAlign: 'right', fontSize: 12, fontWeight: '700', color: GLUCO_COLORS.text },
});
