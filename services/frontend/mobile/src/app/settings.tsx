import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGluco } from '@/context/GlucoContext';
import { glucoApi } from '@/services/api';
import { GLUCO_COLORS } from '@/utils/glucose';
import { GlucoIcon } from '@/components/GlucoIcon';

export default function SettingsScreen() {
  const { settings, updateSettings, refresh, restoreDemo } = useGluco();

  const [apiUrl, setApiUrl] = useState(settings.apiBaseUrl);
  const [targetMin, setTargetMin] = useState(String(settings.targetMin));
  const [targetMax, setTargetMax] = useState(String(settings.targetMax));
  const [dailyGoal, setDailyGoal] = useState(String(settings.dailyGoal));

  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState(settings.userEmail || '');
  const [password, setPassword] = useState('');

  const [testResult, setTestResult] = useState<string | null>(null);
  const [authMsg, setAuthMsg] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const handleSavePrefs = () => {
    updateSettings({
      ...settings,
      apiBaseUrl: apiUrl.trim() || settings.apiBaseUrl,
      targetMin: Math.max(40, Math.min(120, Number(targetMin) || 70)),
      targetMax: Math.max(120, Math.min(300, Number(targetMax) || 180)),
      dailyGoal: Math.max(1, Math.min(12, Number(dailyGoal) || 4)),
    });
    setSavedMsg('Preferências salvas!');
    setTimeout(() => setSavedMsg(null), 2500);
  };

  const handleToggleMode = async (demoMode: boolean) => {
    updateSettings({
      ...settings,
      demoMode,
      apiBaseUrl: apiUrl.trim() || settings.apiBaseUrl,
    });
  };

  const handleTest = async () => {
    setTestResult('Testando...');
    const res = await glucoApi.testConnection(apiUrl, settings.token);
    if (res.ok) {
      setTestResult(`Conectado (${res.latencyMs}ms) • ${res.count} registros`);
    } else {
      setTestResult(`Falha (${res.latencyMs}ms): ${res.error}`);
    }
  };

  const handleAuth = async () => {
    setAuthMsg('Enviando...');
    try {
      const target = {
        ...settings,
        apiBaseUrl: apiUrl.trim() || settings.apiBaseUrl,
      };
      if (authTab === 'login') {
        const res = await glucoApi.login(target, email, password);
        updateSettings({
          ...target,
          token: res.token,
          userEmail: email,
          demoMode: false,
        });
        setPassword('');
        setAuthMsg('Login realizado e token JWT salvo.');
      } else {
        const reg = await glucoApi.register(target, username, email, password);
        setAuthMsg(`Conta criada para ${reg.username}. Faça login.`);
        setAuthTab('login');
      }
    } catch (err) {
      setAuthMsg(
        err instanceof Error ? err.message : 'Erro de autenticação'
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>CONFIGURAÇÕES & CONTA</Text>
        <Text style={styles.title}>Perfil & Acesso</Text>

        {/* Data Mode */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Fonte de Dados</Text>
          <View style={styles.segmented}>
            <Pressable
              style={[styles.segBtn, !settings.demoMode && styles.segActive]}
              onPress={() => handleToggleMode(false)}
            >
              <GlucoIcon
                name="web"
                size={14}
                color={!settings.demoMode ? GLUCO_COLORS.cobalt : GLUCO_COLORS.textMuted}
              />
              <Text
                style={[
                  styles.segText,
                  !settings.demoMode && styles.segTextActive,
                ]}
              >
                API Real
              </Text>
            </Pressable>
            <Pressable
              style={[styles.segBtn, settings.demoMode && styles.segActive]}
              onPress={() => handleToggleMode(true)}
            >
              <Text
                style={[
                  styles.segText,
                  settings.demoMode && styles.segTextActive,
                ]}
              >
                Modo Demo
              </Text>
            </Pressable>
          </View>
          {settings.demoMode && (
            <Pressable style={styles.ghostBtn} onPress={restoreDemo}>
              <GlucoIcon name="refresh" size={14} color={GLUCO_COLORS.text} />
              <Text style={styles.ghostText}>Restaurar Dados Demo</Text>
            </Pressable>
          )}
        </View>

        {/* API & Targets */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Conexão & Metas</Text>
          <Text style={styles.label}>URL da API</Text>
          <View style={styles.rowGap}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              value={apiUrl}
              onChangeText={setApiUrl}
              autoCapitalize="none"
              placeholder="http://localhost:8080"
            />
            <Pressable style={styles.secondaryBtn} onPress={handleTest}>
              <Text style={styles.secondaryBtnText}>Testar</Text>
            </Pressable>
          </View>
          {testResult && <Text style={styles.feedback}>{testResult}</Text>}

          <View style={styles.rowGap}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Mín (mg/dL)</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={targetMin}
                onChangeText={setTargetMin}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Máx (mg/dL)</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={targetMax}
                onChangeText={setTargetMax}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Meta/dia</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={dailyGoal}
                onChangeText={setDailyGoal}
              />
            </View>
          </View>

          <Pressable style={styles.primaryBtn} onPress={handleSavePrefs}>
            <Text style={styles.btnTextWhite}>
              {savedMsg || 'Salvar Preferências'}
            </Text>
          </Pressable>
        </View>

        {/* Auth */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Autenticação JWT</Text>
          {settings.token ? (
            <View style={{ gap: 10 }}>
              <Text style={styles.feedback}>
                Conectado como {settings.userEmail}
              </Text>
              <Pressable
                style={styles.redBtn}
                onPress={() => updateSettings({ ...settings, token: null })}
              >
                <Text style={styles.btnTextWhite}>Sair</Text>
              </Pressable>
            </View>
          ) : (
            <>
              <View style={styles.segmented}>
                <Pressable
                  style={[styles.segBtn, authTab === 'login' && styles.segActive]}
                  onPress={() => setAuthTab('login')}
                >
                  <Text
                    style={[
                      styles.segText,
                      authTab === 'login' && styles.segTextActive,
                    ]}
                  >
                    Entrar
                  </Text>
                </Pressable>
                <Pressable
                  style={[
                    styles.segBtn,
                    authTab === 'register' && styles.segActive,
                  ]}
                  onPress={() => setAuthTab('register')}
                >
                  <Text
                    style={[
                      styles.segText,
                      authTab === 'register' && styles.segTextActive,
                    ]}
                  >
                    Criar Conta
                  </Text>
                </Pressable>
              </View>

              {authTab === 'register' && (
                <TextInput
                  style={styles.input}
                  placeholder="Usuário"
                  value={username}
                  onChangeText={setUsername}
                />
              )}
              <TextInput
                style={styles.input}
                placeholder="E-mail"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
              <TextInput
                style={styles.input}
                placeholder="Senha"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
              <Pressable style={styles.primaryBtn} onPress={handleAuth}>
                <Text style={styles.btnTextWhite}>
                  {authTab === 'login' ? 'Fazer Login' : 'Registrar'}
                </Text>
              </Pressable>
              {authMsg && <Text style={styles.feedback}>{authMsg}</Text>}
            </>
          )}
        </View>

        <Pressable style={styles.ghostBtn} onPress={refresh}>
          <GlucoIcon name="refresh" size={14} color={GLUCO_COLORS.text} />
          <Text style={styles.ghostText}>Sincronizar Leituras</Text>
        </Pressable>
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
  card: {
    borderWidth: 1,
    borderColor: GLUCO_COLORS.border,
    borderRadius: 16,
    padding: 14,
    gap: 10,
    backgroundColor: '#FFFFFF',
  },
  cardTitle: { fontSize: 15, fontWeight: '800', color: GLUCO_COLORS.text },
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
  label: { fontSize: 12, fontWeight: '700', color: '#334155', marginBottom: 4 },
  rowGap: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: {
    borderWidth: 1,
    borderColor: GLUCO_COLORS.border,
    borderRadius: 10,
    backgroundColor: GLUCO_COLORS.surfaceMuted,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontWeight: '600',
    color: GLUCO_COLORS.text,
  },
  primaryBtn: {
    backgroundColor: GLUCO_COLORS.cobalt,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: GLUCO_COLORS.border,
    backgroundColor: GLUCO_COLORS.surfaceMuted,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignItems: 'center',
  },
  secondaryBtnText: { color: GLUCO_COLORS.text, fontWeight: '800', fontSize: 13 },
  redBtn: {
    backgroundColor: GLUCO_COLORS.red,
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: 'center',
  },
  ghostBtn: {
    borderWidth: 1,
    borderColor: GLUCO_COLORS.border,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  ghostText: { fontWeight: '700', color: GLUCO_COLORS.text, fontSize: 13 },
  btnTextWhite: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  feedback: { fontSize: 13, fontWeight: '700', color: '#334155' },
});
