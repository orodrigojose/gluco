import React from 'react';
import {
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGluco } from '@/context/GlucoContext';
import {
  ALL_MEAL_PERIODS,
  ALL_SOURCES,
  GLUCO_COLORS,
  MEAL_META,
  SOURCE_META,
  computePeriodStats,
  formatTime,
  formatTodayHeader,
  getGlucoseStatus,
  getMascotSource,
  toDayKey,
} from '@/utils/glucose';
import {
  GlucoIcon,
  mealPeriodIconName,
  sourceIconName,
} from '@/components/GlucoIcon';

export default function TodayScreen() {
  const {
    records,
    settings,
    streak,
    loading,
    refresh,
    openAddModal,
    deleteReading,
  } = useGluco();

  const today = new Date();
  const todayKey = toDayKey(today);
  const todayRecords = records
    .filter((r) => toDayKey(r.createdAt) === todayKey)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

  const stats = computePeriodStats(
    todayRecords,
    settings.targetMin,
    settings.targetMax
  );
  const latest = todayRecords[0] ?? null;
  const latestStatus = latest
    ? getGlucoseStatus(latest.value, settings.targetMin, settings.targetMax)
    : null;

  const mascotImg = getMascotSource(
    latest?.value ?? null,
    settings.targetMin,
    settings.targetMax
  );

  const goalPct = Math.min(
    100,
    Math.round((todayRecords.length / Math.max(1, settings.dailyGoal)) * 100)
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refresh} />
        }
      >
        {/* Top Gluco Brand & Telemetry Header */}
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <View style={styles.logoBadge}>
              <Image
                source={require('../../assets/images/gluco.png')}
                style={styles.logoImg}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.brandText}>Gluco Log</Text>
          </View>
          <View style={styles.topPills}>
            <View style={styles.statPill}>
              <GlucoIcon name="flame" size={15} color="#EA580C" />
              <Text style={styles.statNum}>{streak.current}d</Text>
            </View>
            <View style={styles.statPill}>
              <GlucoIcon name="drop" size={15} color={GLUCO_COLORS.cobalt} />
              <Text style={styles.statNum}>{todayRecords.length}</Text>
            </View>
            <View style={styles.statPill}>
              <GlucoIcon name="pulse" size={15} color={GLUCO_COLORS.green} />
              <Text style={styles.statNum}>
                {todayRecords.length > 0 ? `${stats.inRangePercent}%` : '--'}
              </Text>
            </View>
          </View>
        </View>

        {/* Cobalt Blue Hero + LCD Meter Readout */}
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.heroEyebrow}>
                HOJE • {formatTodayHeader(today).toUpperCase()}
              </Text>
              <Text style={styles.heroTitle}>
                {latest ? 'Resumo Glicêmico' : 'Pronto para começar'}
              </Text>
              <Text style={styles.heroSub}>
                {latest && latestStatus
                  ? `${latestStatus.label} • Média ${stats.average} mg/dL`
                  : 'Registre sua primeira leitura do dia.'}
              </Text>
            </View>
            <View style={styles.meterMiniBox}>
              <Image
                source={mascotImg}
                style={styles.heroMascot}
                resizeMode="contain"
              />
              <View style={styles.lcdBox}>
                <Text style={styles.lcdVal}>
                  {latest ? latest.value : '---'}
                </Text>
                <Text style={styles.lcdUnit}>mg/dL</Text>
              </View>
            </View>
          </View>

          <Pressable
            style={styles.heroBtn}
            onPress={() => openAddModal()}
          >
            <GlucoIcon name="add" size={16} color={GLUCO_COLORS.cobalt} />
            <Text style={styles.heroBtnText}>Registrar Glicemia</Text>
          </Pressable>
        </View>

        {/* Daily Goal Progress */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.iconLabelRow}>
              <GlucoIcon name="bolt" size={16} color={GLUCO_COLORS.cobalt} />
              <Text style={styles.cardTitle}>Meta Diária de Registros</Text>
            </View>
            <Text style={styles.goalCount}>
              {todayRecords.length}/{settings.dailyGoal} ({goalPct}%)
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${goalPct}%` }]} />
          </View>
        </View>

        {/* Platforms Registered Today */}
        <Text style={styles.sectionTitle}>Plataformas Registradas Hoje</Text>
        <View style={styles.platformsRow}>
          {ALL_SOURCES.map((src) => {
            const meta = SOURCE_META[src];
            const srcRecs = todayRecords.filter((r) => r.source === src);
            const active = srcRecs.length > 0;
            return (
              <View
                key={src}
                style={[
                  styles.platformCard,
                  active && { borderColor: meta.border },
                  !active && { opacity: 0.72 },
                ]}
              >
                <GlucoIcon
                  name={sourceIconName(src)}
                  size={20}
                  color={active ? meta.color : '#94A3B8'}
                />
                <Text style={styles.platformName}>{meta.label}</Text>
                <View
                  style={[
                    styles.platformBadge,
                    { backgroundColor: active ? meta.bg : '#F1F5F9' },
                  ]}
                >
                  <Text
                    style={[
                      styles.platformBadgeText,
                      { color: active ? meta.color : '#94A3B8' },
                    ]}
                  >
                    {active ? `${srcRecs.length} reg.` : 'Pendente'}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Meal Slots */}
        <Text style={styles.sectionTitle}>Refeições do Dia</Text>
        <View style={styles.mealsGrid}>
          {ALL_MEAL_PERIODS.map((mp) => {
            const meta = MEAL_META[mp];
            const mRecs = todayRecords.filter((r) => r.mealPeriod === mp);
            const done = mRecs.length > 0;
            const avg = done
              ? Math.round(
                  mRecs.reduce((a, b) => a + b.value, 0) / mRecs.length
                )
              : null;
            const status = avg
              ? getGlucoseStatus(avg, settings.targetMin, settings.targetMax)
              : null;
            return (
              <Pressable
                key={mp}
                style={[styles.mealCard, done && styles.mealCardDone]}
                onPress={() => openAddModal(mp)}
              >
                <View
                  style={[
                    styles.mealIconBox,
                    {
                      backgroundColor: done ? GLUCO_COLORS.iceBlue : '#F1F5F9',
                    },
                  ]}
                >
                  <GlucoIcon
                    name={mealPeriodIconName(mp)}
                    size={20}
                    color={done ? GLUCO_COLORS.cobalt : '#64748B'}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.mealName}>{meta.short}</Text>
                  <Text
                    style={[
                      styles.mealSub,
                      status ? { color: status.color, fontWeight: '800' } : undefined,
                    ]}
                  >
                    {avg ? `${avg} mg/dL` : 'Registrar'}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Today's Readings */}
        <Text style={styles.sectionTitle}>
          Registros de Hoje ({todayRecords.length})
        </Text>
        {todayRecords.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Nenhum registro hoje ainda</Text>
            <Text style={styles.emptySub}>
              Toque em Registrar Glicemia ou envie uma medição pelo WhatsApp ou Telegram.
            </Text>
          </View>
        ) : (
          todayRecords.map((item) => {
            const status = getGlucoseStatus(
              item.value,
              settings.targetMin,
              settings.targetMax
            );
            const meal = MEAL_META[item.mealPeriod] ?? MEAL_META.LUNCH;
            const src = SOURCE_META[item.source] ?? SOURCE_META.WEB;
            return (
              <View key={item.id} style={styles.readingCard}>
                <View
                  style={[
                    styles.readingValBox,
                    {
                      backgroundColor: status.bgColor,
                      borderColor: status.borderColor,
                    },
                  ]}
                >
                  <Text style={[styles.readingValNum, { color: status.color }]}>
                    {item.value}
                  </Text>
                  <Text style={[styles.readingUnit, { color: status.color }]}>
                    mg/dL
                  </Text>
                </View>

                <View style={styles.readingBody}>
                  <View style={styles.readingHeader}>
                    <View style={styles.iconLabelRow}>
                      <GlucoIcon
                        name={mealPeriodIconName(item.mealPeriod)}
                        size={14}
                        color={GLUCO_COLORS.cobalt}
                      />
                      <Text style={styles.readingMeal}>{meal.label}</Text>
                    </View>
                    <Text style={styles.readingTime}>
                      {formatTime(item.createdAt)}
                    </Text>
                  </View>

                  <View style={styles.tagsRow}>
                    <View
                      style={[
                        styles.tagPill,
                        { backgroundColor: status.bgColor },
                      ]}
                    >
                      <Text style={[styles.tagText, { color: status.color }]}>
                        {status.label}
                      </Text>
                    </View>
                    <View
                      style={[styles.tagPill, { backgroundColor: src.bg }]}
                    >
                      <GlucoIcon
                        name={sourceIconName(item.source)}
                        size={12}
                        color={src.color}
                      />
                      <Text style={[styles.tagText, { color: src.color }]}>
                        {src.label}
                      </Text>
                    </View>
                  </View>

                  {(item.note || item.message) && (
                    <Text style={styles.readingNote}>
                      {item.note || item.message}
                    </Text>
                  )}
                </View>

                <Pressable
                  style={styles.deleteBtn}
                  onPress={() => deleteReading(item.id)}
                >
                  <GlucoIcon name="trash" size={16} color="#94A3B8" />
                </Pressable>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: GLUCO_COLORS.bg },
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 32, gap: 14 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  logoBadge: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: GLUCO_COLORS.cobalt,
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#081F73',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 0,
    elevation: 3,
  },
  logoImg: { width: 30, height: 30 },
  brandText: {
    fontSize: 20,
    fontWeight: '900',
    color: GLUCO_COLORS.cobalt,
    letterSpacing: -0.4,
  },
  topPills: { flexDirection: 'row', gap: 6 },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: GLUCO_COLORS.border,
  },
  statNum: { fontSize: 12, fontWeight: '800', color: GLUCO_COLORS.text },
  heroCard: {
    backgroundColor: GLUCO_COLORS.cobalt,
    borderRadius: 20,
    padding: 18,
    gap: 14,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  heroEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.85)',
    letterSpacing: 0.7,
  },
  heroTitle: { fontSize: 21, fontWeight: '900', color: '#FFFFFF' },
  heroSub: { fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.9)' },
  meterMiniBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 8,
    alignItems: 'center',
    gap: 6,
  },
  heroMascot: { width: 58, height: 58 },
  lcdBox: {
    backgroundColor: GLUCO_COLORS.lcdBg,
    borderWidth: 1,
    borderColor: GLUCO_COLORS.lcdBorder,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignItems: 'center',
  },
  lcdVal: { fontSize: 18, fontWeight: '900', color: GLUCO_COLORS.lcdText },
  lcdUnit: { fontSize: 9, fontWeight: '800', color: GLUCO_COLORS.lcdText },
  heroBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  heroBtnText: {
    color: GLUCO_COLORS.cobalt,
    fontWeight: '800',
    fontSize: 14,
  },
  card: {
    borderWidth: 1,
    borderColor: GLUCO_COLORS.border,
    borderRadius: 16,
    padding: 14,
    gap: 10,
    backgroundColor: '#FFFFFF',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cardTitle: { fontSize: 14, fontWeight: '800', color: GLUCO_COLORS.text },
  goalCount: { fontSize: 13, fontWeight: '800', color: GLUCO_COLORS.cobalt },
  progressTrack: {
    height: 10,
    backgroundColor: '#E2E8F0',
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: GLUCO_COLORS.cobalt,
    borderRadius: 999,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: GLUCO_COLORS.text,
    marginTop: 2,
  },
  platformsRow: { flexDirection: 'row', gap: 8 },
  platformCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: GLUCO_COLORS.border,
    borderRadius: 14,
    padding: 10,
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
  },
  platformName: { fontSize: 12, fontWeight: '800', color: GLUCO_COLORS.text },
  platformBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  platformBadgeText: { fontSize: 11, fontWeight: '800' },
  mealsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  mealCard: {
    width: '48.5%',
    borderWidth: 1,
    borderColor: GLUCO_COLORS.border,
    borderRadius: 14,
    padding: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
  },
  mealCardDone: { borderColor: GLUCO_COLORS.iceBorder },
  mealIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealName: { fontSize: 13, fontWeight: '800', color: GLUCO_COLORS.text },
  mealSub: { fontSize: 12, fontWeight: '600', color: GLUCO_COLORS.textMuted },
  emptyCard: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: GLUCO_COLORS.border,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
  },
  emptyTitle: { fontSize: 15, fontWeight: '800', color: GLUCO_COLORS.text },
  emptySub: {
    fontSize: 13,
    fontWeight: '600',
    color: GLUCO_COLORS.textMuted,
    textAlign: 'center',
  },
  readingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: GLUCO_COLORS.border,
    borderRadius: 16,
    padding: 12,
    backgroundColor: '#FFFFFF',
  },
  readingValBox: {
    width: 64,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  readingValNum: { fontSize: 19, fontWeight: '900' },
  readingUnit: { fontSize: 10, fontWeight: '800' },
  readingBody: { flex: 1, gap: 4 },
  readingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  readingMeal: { fontSize: 13, fontWeight: '800', color: GLUCO_COLORS.text },
  readingTime: { fontSize: 12, fontWeight: '700', color: GLUCO_COLORS.textMuted },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  tagText: { fontSize: 11, fontWeight: '800' },
  readingNote: { fontSize: 12, fontWeight: '600', color: '#475569' },
  deleteBtn: { padding: 6 },
});
