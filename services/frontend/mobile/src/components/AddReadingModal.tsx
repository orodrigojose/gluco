import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { CreateGlucosePayload, MealPeriod, Source } from '@/types/gluco';
import {
  ALL_MEAL_PERIODS,
  ALL_SOURCES,
  GLUCO_COLORS,
  MEAL_META,
  SOURCE_META,
  getGlucoseStatus,
} from '@/utils/glucose';
import { GlucoIcon, mealPeriodIconName, sourceIconName } from './GlucoIcon';

interface AddReadingModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateGlucosePayload) => Promise<void>;
  targetMin: number;
  targetMax: number;
  initialMealPeriod?: MealPeriod;
}

export function AddReadingModal({
  visible,
  onClose,
  onSubmit,
  targetMin,
  targetMax,
  initialMealPeriod = 'LUNCH',
}: AddReadingModalProps) {
  const [valueStr, setValueStr] = useState('120');
  const [mealPeriod, setMealPeriod] = useState<MealPeriod>(initialMealPeriod);
  const [source, setSource] = useState<Source>('WEB');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMealPeriod(initialMealPeriod);
  }, [initialMealPeriod, visible]);

  const numericValue = Number(valueStr);
  const isValid =
    !Number.isNaN(numericValue) && numericValue >= 20 && numericValue <= 600;
  const status = isValid
    ? getGlucoseStatus(numericValue, targetMin, targetMax)
    : null;

  const handleSave = async () => {
    if (!isValid) {
      setError('Informe um valor entre 20 e 600 mg/dL.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({
        value: Math.round(numericValue),
        mealPeriod,
        source,
        note: note.trim() || undefined,
      });
      setNote('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View>
              <Text style={styles.eyebrow}>NOVO REGISTRO</Text>
              <Text style={styles.title}>Registrar Glicemia</Text>
            </View>
            <Pressable style={styles.closeBtn} onPress={onClose}>
              <GlucoIcon name="close" size={18} color={GLUCO_COLORS.textMuted} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.lcdCard}>
              <Text style={styles.labelUpper}>Leitura do Glicosímetro</Text>
              <View style={styles.valueRow}>
                <TextInput
                  style={styles.valueInput}
                  keyboardType="numeric"
                  value={valueStr}
                  onChangeText={setValueStr}
                  maxLength={3}
                />
                <Text style={styles.unit}>mg/dL</Text>
              </View>
              {status && (
                <View
                  style={[
                    styles.statusPill,
                    {
                      backgroundColor: status.bgColor,
                      borderColor: status.borderColor,
                    },
                  ]}
                >
                  <Text style={[styles.statusText, { color: status.color }]}>
                    {status.label} (Meta {targetMin}–{targetMax})
                  </Text>
                </View>
              )}
            </View>

            <Text style={styles.fieldLabel}>Período da Refeição</Text>
            <View style={styles.chipRow}>
              {ALL_MEAL_PERIODS.map((mp) => {
                const meta = MEAL_META[mp];
                const active = mealPeriod === mp;
                return (
                  <Pressable
                    key={mp}
                    style={[styles.choiceChip, active && styles.choiceChipActive]}
                    onPress={() => setMealPeriod(mp)}
                  >
                    <GlucoIcon
                      name={mealPeriodIconName(mp)}
                      size={18}
                      color={active ? GLUCO_COLORS.cobalt : GLUCO_COLORS.textMuted}
                    />
                    <Text
                      style={[
                        styles.chipText,
                        active && styles.chipTextActive,
                      ]}
                    >
                      {meta.short}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.fieldLabel}>Plataforma</Text>
            <View style={styles.chipRow}>
              {ALL_SOURCES.map((src) => {
                const meta = SOURCE_META[src];
                const active = source === src;
                return (
                  <Pressable
                    key={src}
                    style={[styles.choiceChip, active && styles.choiceChipActive]}
                    onPress={() => setSource(src)}
                  >
                    <GlucoIcon
                      name={sourceIconName(src)}
                      size={18}
                      color={active ? meta.color : GLUCO_COLORS.textMuted}
                    />
                    <Text
                      style={[
                        styles.chipText,
                        active && styles.chipTextActive,
                      ]}
                    >
                      {meta.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.fieldLabel}>Observação (opcional)</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Ex: 2h após almoço..."
              placeholderTextColor="#94A3B8"
              value={note}
              onChangeText={setNote}
            />

            {error && <Text style={styles.errorText}>{error}</Text>}

            <View style={styles.actionsRow}>
              <Pressable style={styles.cancelBtn} onPress={onClose}>
                <Text style={styles.cancelText}>Cancelar</Text>
              </Pressable>
              <Pressable
                style={[styles.saveBtn, (!isValid || submitting) && styles.disabled]}
                onPress={handleSave}
                disabled={!isValid || submitting}
              >
                <Text style={styles.saveText}>
                  {submitting ? 'Salvando...' : 'Salvar'}
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '900',
    color: GLUCO_COLORS.cobalt,
    letterSpacing: 0.8,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: GLUCO_COLORS.text,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: GLUCO_COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: GLUCO_COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lcdCard: {
    backgroundColor: GLUCO_COLORS.lcdBg,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: GLUCO_COLORS.lcdBorder,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  labelUpper: {
    fontSize: 11,
    fontWeight: '800',
    color: GLUCO_COLORS.lcdText,
    textTransform: 'uppercase',
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginVertical: 4,
  },
  valueInput: {
    fontSize: 40,
    fontWeight: '900',
    color: GLUCO_COLORS.lcdText,
    minWidth: 90,
    textAlign: 'center',
  },
  unit: {
    fontSize: 16,
    fontWeight: '800',
    color: GLUCO_COLORS.lcdText,
  },
  statusPill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '800',
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 8,
    marginTop: 6,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  choiceChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: GLUCO_COLORS.border,
    backgroundColor: '#FFFFFF',
    gap: 5,
  },
  choiceChipActive: {
    backgroundColor: GLUCO_COLORS.iceBlue,
    borderColor: GLUCO_COLORS.cobalt,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '700',
    color: GLUCO_COLORS.text,
  },
  chipTextActive: {
    color: GLUCO_COLORS.cobalt,
    fontWeight: '800',
  },
  textInput: {
    borderWidth: 1,
    borderColor: GLUCO_COLORS.border,
    borderRadius: 12,
    backgroundColor: GLUCO_COLORS.surfaceMuted,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    fontWeight: '600',
    color: GLUCO_COLORS.text,
    marginBottom: 14,
  },
  errorText: {
    color: '#B91C1C',
    fontWeight: '700',
    fontSize: 13,
    marginBottom: 10,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
    marginBottom: 12,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: GLUCO_COLORS.border,
    alignItems: 'center',
  },
  cancelText: {
    fontWeight: '700',
    color: GLUCO_COLORS.text,
    fontSize: 15,
  },
  saveBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: GLUCO_COLORS.cobalt,
    alignItems: 'center',
  },
  saveText: {
    fontWeight: '800',
    color: '#FFFFFF',
    fontSize: 15,
  },
  disabled: {
    opacity: 0.55,
  },
});
