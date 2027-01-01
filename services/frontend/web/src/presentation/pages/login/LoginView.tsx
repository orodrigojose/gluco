import { sessionExpiresAt } from '../../../application/account';
import type { AccountGateway } from '../../../application/account';
import type { AppSettings, SettingsStore } from '../../../application/settings';
import { Link, useSearchParams } from 'react-router-dom';
import { EyeOff } from 'lucide-react';
import { Brand } from '../../components/Brand';
import { HOME_PATH, SIGN_UP_PARAM } from '../../routes';
import type { FormEvent } from 'react';
import { useState } from 'react';
import './LoginView.css';

interface LoginViewProps {
  accountGateway: AccountGateway;
  settingsStore: SettingsStore;
  onLogin: (settings: AppSettings) => void;
}

export function LoginView({ accountGateway, settingsStore, onLogin }: LoginViewProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [searchParams] = useSearchParams();
  const [notice, setNotice] = useState<'recover' | 'signup' | null>(() =>
    searchParams.has(SIGN_UP_PARAM) ? 'signup' : null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [issue, setIssue] = useState<'email' | 'password' | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const fields = event.currentTarget.elements;
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') ?? '').trim();
    const password = String(form.get('password') ?? '');

    setError(null);
    const emailField = fields.namedItem('email') as HTMLInputElement;
    if (!emailField.validity.valid) {
      setIssue('email');
      emailField.focus();
      return;
    }
    if (!password) {
      setIssue('password');
      (fields.namedItem('password') as HTMLInputElement).focus();
      return;
    }
    setIssue(null);
    setSubmitting(true);

    try {
      const settings = settingsStore.load();
      const session = await accountGateway.login(
        { apiBaseUrl: settings.apiBaseUrl, token: null },
        email,
        password
      );

      if (sessionExpiresAt(session.token) <= Date.now()) {
        throw new Error('A API retornou uma sessão inválida.');
      }

      onLogin({ ...settings, token: session.token, userEmail: email });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível entrar.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-layout">
        <Link className="login-home" to={HOME_PATH} aria-label="Gluco Log, início"><Brand /></Link>
        <section className="login-card" aria-labelledby="login-heading">
          <h1 id="login-heading">Entre na sua conta</h1>
          <p className="login-description">Seu diário está aqui.</p>
          <form className="login-form" method="post" onSubmit={handleSubmit} noValidate>
            <div className="field-group">
              <label htmlFor="login-email">E-mail</label>
              <div className="login-field">
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  placeholder="seu@email.com"
                  className="gluco-input"
                  autoComplete="username"
                  autoCapitalize="none"
                  required
                  aria-invalid={issue === 'email' || undefined}
                  aria-describedby={issue === 'email' ? 'login-email-error' : undefined}
                  onChange={() => { if (issue === 'email') setIssue(null); }}
                />
              </div>
              {issue === 'email' && <p id="login-email-error" className="field-error" role="alert">Informe um e-mail válido.</p>}
            </div>

            <div className="field-group">
              <label htmlFor="login-password">Senha</label>
              <div className="login-field login-password">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Digite sua senha"
                  className="gluco-input"
                  autoComplete="current-password"
                  required
                  aria-invalid={issue === 'password' || undefined}
                  aria-describedby={issue === 'password' ? 'login-password-error' : undefined}
                  onChange={() => { if (issue === 'password') setIssue(null); }}
                />
                <button
                  type="button"
                  className="login-password-toggle"
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  aria-controls="login-password"
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword ? <EyeOff aria-hidden="true" size={18} /> : <img src="/glucolog/password-eye.svg" alt="" />}
                </button>
              </div>
              {issue === 'password' && <p id="login-password-error" className="field-error" role="alert">Informe sua senha.</p>}
            </div>

            <button type="button" className="login-link login-recover" aria-expanded={notice === 'recover'}
              onClick={() => setNotice(notice === 'recover' ? null : 'recover')}>Esqueci minha senha</button>
            {notice === 'recover' && <p className="login-notice" role="status">A recuperação de senha ainda não está disponível. Para redefinir seu acesso, fale com quem administra sua conta.</p>}
            {error && <p className="gluco-error-box" role="alert">{error}</p>}
            <button type="submit" className="btn-primary login-submit" disabled={submitting}>
              <span>{submitting ? 'Entrando…' : 'Entrar'}</span>
            </button>
          </form>
          <p className="login-signup">Novo por aqui? <button type="button" className="login-link" aria-expanded={notice === 'signup'}
            onClick={() => setNotice(notice === 'signup' ? null : 'signup')}>Crie sua conta</button></p>
          {notice === 'signup' && <p className="login-notice" role="status">O cadastro público está indisponível. Entre com uma conta existente.</p>}
        </section>
      </div>
      <div className="login-art" aria-hidden="true">
        <picture>
          <source media="(max-width: 760px)" srcSet="/glucolog/login-circle-mobile.svg" />
          <img className="login-circle" src="/glucolog/login-circle.svg" alt="" />
        </picture>
        <img className="login-mascot" src="/glucolog/mascot-surprised.png" alt="" />
      </div>
    </main>
  );
}
