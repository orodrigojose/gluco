import React from 'react';
import type { ColorValue } from 'react-native';
import { SymbolView, type SFSymbol, type SymbolViewProps } from 'expo-symbols';
import type { MealPeriod, Source } from '@/types/gluco';

type PlatformSymbolMap = Exclude<SymbolViewProps['name'], SFSymbol>;
type MaterialSymbolName = NonNullable<PlatformSymbolMap['android']>;

export type GlucoIconName =
  | 'today'
  | 'calendar'
  | 'chart'
  | 'profile'
  | 'flame'
  | 'drop'
  | 'pulse'
  | 'bolt'
  | 'add'
  | 'close'
  | 'trash'
  | 'check'
  | 'refresh'
  | 'whatsapp'
  | 'telegram'
  | 'web'
  | 'breakfast'
  | 'lunch'
  | 'snack'
  | 'dinner'
  | 'rising'
  | 'falling'
  | 'stable'
  | 'spark'
  | 'chevron_left'
  | 'chevron_right';

const ICON_MAP: Record<
  GlucoIconName,
  { ios: SFSymbol; material: MaterialSymbolName }
> = {
  today: { ios: 'house.fill', material: 'home' },
  calendar: { ios: 'calendar', material: 'calendar_month' },
  chart: { ios: 'chart.xyaxis.line', material: 'bar_chart' },
  profile: { ios: 'person.crop.circle', material: 'person' },
  flame: { ios: 'flame.fill', material: 'local_fire_department' },
  drop: { ios: 'drop.fill', material: 'water_drop' },
  pulse: { ios: 'waveform.path.ecg', material: 'monitor_heart' },
  bolt: { ios: 'bolt.fill', material: 'bolt' },
  add: { ios: 'plus', material: 'add' },
  close: { ios: 'xmark', material: 'close' },
  trash: { ios: 'trash', material: 'delete' },
  check: { ios: 'checkmark', material: 'check' },
  refresh: { ios: 'arrow.clockwise', material: 'refresh' },
  whatsapp: { ios: 'message.fill', material: 'chat' },
  telegram: { ios: 'paperplane.fill', material: 'send' },
  web: { ios: 'globe', material: 'globe' },
  breakfast: { ios: 'cup.and.saucer.fill', material: 'coffee' },
  lunch: { ios: 'fork.knife', material: 'restaurant' },
  snack: { ios: 'takeoutbag.and.cup.and.straw.fill', material: 'cookie' },
  dinner: { ios: 'moon.fill', material: 'bedtime' },
  rising: { ios: 'chart.line.uptrend.xyaxis', material: 'trending_up' },
  falling: { ios: 'chart.line.downtrend.xyaxis', material: 'trending_down' },
  stable: { ios: 'arrow.right', material: 'trending_flat' },
  spark: { ios: 'lightbulb.fill', material: 'lightbulb' },
  chevron_left: { ios: 'chevron.left', material: 'chevron_left' },
  chevron_right: { ios: 'chevron.right', material: 'chevron_right' },
};

export function GlucoIcon({
  name,
  size = 20,
  color = '#0B2C9F',
}: {
  name: GlucoIconName;
  size?: number;
  color?: ColorValue;
}) {
  const entry = ICON_MAP[name];
  return (
    <SymbolView
      name={{
        ios: entry.ios,
        android: entry.material,
        web: entry.material,
      }}
      size={size}
      tintColor={color}
      resizeMode="scaleAspectFit"
    />
  );
}

export function mealPeriodIconName(period: MealPeriod): GlucoIconName {
  if (period === 'BREAKFAST') return 'breakfast';
  if (period === 'LUNCH') return 'lunch';
  if (period === 'SNACK') return 'snack';
  return 'dinner';
}

export function sourceIconName(source: Source): GlucoIconName {
  if (source === 'WHATSAPP') return 'whatsapp';
  if (source === 'TELEGRAM') return 'telegram';
  return 'web';
}
