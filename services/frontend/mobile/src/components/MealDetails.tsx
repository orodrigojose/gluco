import { Text, View } from 'react-native';
import type { GlucoseRecord } from '@/types/gluco';
import { formatInsulinUnits, GLUCO_COLORS, mealGlucose } from '@/utils/glucose';

export function MealDetails({ measurement, showEmpty = false }: {
  measurement?: GlucoseRecord;
  showEmpty?: boolean;
}) {
  const { before, after } = mealGlucose(measurement);
  const values = [
    ['Antes', before == null ? null : `${before} mg/dL`],
    ['Depois', after == null ? null : `${after} mg/dL`],
    ['Insulina', measurement?.insulinUnits == null ? null : formatInsulinUnits(measurement.insulinUnits)],
  ];
  return (
    <View>
      {values.map(([label, value]) => (value != null || showEmpty) && (
        <Text key={label} style={{ color: GLUCO_COLORS.textMuted, fontSize: 12 }}>
          {label} · {value ?? '—'}
        </Text>
      ))}
    </View>
  );
}
