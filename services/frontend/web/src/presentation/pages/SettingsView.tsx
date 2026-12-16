import React, { useState } from 'react';
import type { AccountGateway } from '../../application/account';
import { testReadingsConnection } from '../../application/readings';
import type { GlucoseRepository } from '../../application/readings';
import { DEFAULT_API_URL, updatePreferences } from '../../application/settings';
import type { AppSettings } from '../../application/settings';
import { CheckIcon } from '../components/Icons';
import { PageHeader } from '../components/PageHeader';

interface SettingsViewProps {
  accountGateway: AccountGateway;
  repository: GlucoseRepository;
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  accountGateway,
  repository,
  settings,
  onUpdateSettings,
}) => {
  const [apiUrl, setApiUrl] = useState(settings.apiBaseUrl);
  const [targetMin, setTargetMin] = useState(String(settings.targetMin));
  const [targetMax, setTargetMax] = useState(String(settings.targetMax));
  const [dailyGoal, setDailyGoal] = useState(String(settings.dailyGoal));

  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState(settings.userEmail || '');
  const [password, setPassword] = useState('');

  const [testResult, setTestResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [testing, setTesting] = useState(false);
  const [authStatus, setAuthStatus] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSavePrefs = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(updatePreferences(settings, { apiUrl, targetMin, targetMax, dailyGoal }));
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    const res = await testReadingsConnection(repository, apiUrl, settings.token);
    setTesting(false);
    if (res.ok) {
      setTestResult({
        ok: true,
        text: `Conectado (${res.latencyMs}ms) — ${res.count} registro(s) na API.`,
      });
    } else {
      setTestResult({
        ok: false,
        text: `Falha (${res.latencyMs}ms): ${res.error}`,
      });
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthStatus(null);
    try {
      const targetSettings = {
        ...settings,
        apiBaseUrl: apiUrl.trim() || settings.apiBaseUrl,
      };
      if (authTab === 'login') {
        const res = await accountGateway.login(targetSettings, email, password);
        onUpdateSettings({
          ...targetSettings,
          token: res.token,
          userEmail: email,
        });
        setAuthStatus('Login realizado e token JWT armazenado.');
        setPassword('');
      } else {
        const reg = await accountGateway.register(
          targetSettings,
          username,
          email,
          password
        );
        setAuthStatus(
          `Conta criada para ${reg.username} (${reg.email}). Faça login.`
        );
        setAuthTab('login');
      }
    } catch (err) {
      setAuthStatus(
        err instanceof Error ? err.message : 'Erro de autenticação'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    onUpdateSettings({ ...settings, token: null });
    setAuthStatus('Sessão encerrada.');
  };

  return (
    <div className="page-stack">
      <PageHeader title="Perfil" />

      <div className="metrics-two-col">
        {/* API & Targets Form */}
        <section className="card-surface">
          <h2>Conexão e metas</h2>
          <form onSubmit={handleSavePrefs} className="settings-form">
            <div className="field-group">
              <label htmlFor="api-url">URL Base da API</label>
              <div className="input-with-btn">
                <input
                  id="api-url"
                  type="text"
                  className="gluco-input"
                  value={apiUrl}
                  onChange={(e) => setApiUrl(e.target.value)}
                  placeholder={DEFAULT_API_URL}
                />
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleTestConnection}
                  disabled={testing}
                >
                  {testing ? 'Testando...' : 'Testar'}
                </button>
              </div>
              {testResult && (
                <p role="status" className={`feedback-text ${testResult.ok ? 'ok' : 'err'}`}>
                  {testResult.text}
                </p>
              )}
            </div>

            <div className="targets-grid-3">
              <div className="field-group">
                <label htmlFor="t-min">Meta Mín (mg/dL)</label>
                <input
                  id="t-min"
                  type="number"
                  className="gluco-input"
                  value={targetMin}
                  onChange={(e) => setTargetMin(e.target.value)}
                />
              </div>
              <div className="field-group">
                <label htmlFor="t-max">Meta Máx (mg/dL)</label>
                <input
                  id="t-max"
                  type="number"
                  className="gluco-input"
                  value={targetMax}
                  onChange={(e) => setTargetMax(e.target.value)}
                />
              </div>
              <div className="field-group">
                <label htmlFor="d-goal">Meta Diária</label>
                <input
                  id="d-goal"
                  type="number"
                  className="gluco-input"
                  value={dailyGoal}
                  onChange={(e) => setDailyGoal(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="btn-primary">
              {savedBanner && <CheckIcon size={15} color="#FFFFFF" />}
              <span>{savedBanner ? 'Preferências Salvas' : 'Salvar Preferências'}</span>
            </button>
          </form>
        </section>

        {/* Auth Card */}
        <section className="card-surface">
          <div className="settings-row-between">
            <h2>Conta</h2>
            {settings.token ? (
              <span className="auth-pill active">Conectado</span>
            ) : (
              <span className="auth-pill">Desconectado</span>
            )}
          </div>

          {settings.token ? (
            <div className="logged-in-box">
              <p>
                Conectado como <strong>{settings.userEmail}</strong>
              </p>
              <button
                type="button"
                className="btn-danger"
                onClick={handleLogout}
              >
                Sair
              </button>
            </div>
          ) : (
            <form onSubmit={handleAuthSubmit} className="settings-form">
              <div className="segmented-control full" role="group" aria-label="Acesso à conta">
                <button
                  type="button"
                  className={authTab === 'login' ? 'active' : ''}
                  aria-pressed={authTab === 'login'}
                  onClick={() => setAuthTab('login')}
                >
                  Entrar
                </button>
                <button
                  type="button"
                  className={authTab === 'register' ? 'active' : ''}
                  aria-pressed={authTab === 'register'}
                  onClick={() => setAuthTab('register')}
                >
                  Criar Conta
                </button>
              </div>

              {authTab === 'register' && (
                <div className="field-group">
                  <label htmlFor="auth-user">Usuário</label>
                  <input
                    id="auth-user"
                    type="text"
                    className="gluco-input"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>
              )}

              <div className="field-group">
                <label htmlFor="auth-email">E-mail</label>
                <input
                  id="auth-email"
                  type="email"
                  className="gluco-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="field-group">
                <label htmlFor="auth-pass">Senha</label>
                <input
                  id="auth-pass"
                  type="password"
                  className="gluco-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn-primary"
                disabled={authLoading}
              >
                {authLoading
                  ? 'Enviando...'
                  : authTab === 'login'
                    ? 'Fazer Login'
                    : 'Registrar'}
              </button>
            </form>
          )}

          {authStatus && <p role="status" className="feedback-text">{authStatus}</p>}
        </section>
      </div>
    </div>
  );
};
