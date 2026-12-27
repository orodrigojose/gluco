import { sessionExpiresAt } from '../../../application/account';
import type { AccountGateway } from '../../../application/account';
import type { SettingsStore } from '../../../application/settings';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import './LoginView.css';

interface LoginViewProps {
  accountGateway: AccountGateway;
  settingsStore: SettingsStore;
}

export function LoginView({ accountGateway, settingsStore }: LoginViewProps) {
  const [showPassword, setShowPassword] = useState(false);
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

      settingsStore.save({ ...settings, token: session.token, userEmail: email });
      window.location.replace('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível entrar.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-layout">
        <div className="login-mark">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width="32" height="32" />
          <span>Glucolog</span>
        </div>
        <header className="login-welcome">
          <div className="login-greeting">
            <p className="login-welcome-title">Bom te ver<br />de novo.</p>
            <p>Acesse seu diário de glicemia.</p>
          </div>
          <div className="login-illustration" aria-hidden="true">
            <img
              src={`${import.meta.env.BASE_URL}login-mascot.webp`}
              alt=""
              width="720"
              height="720"
              decoding="async"
            />
          </div>
        </header>

        <section className="login-card" aria-labelledby="login-heading">
          <h1 id="login-heading">
            <span className="login-heading-compact">Entrar na sua conta</span>
            <span className="login-heading-wide">Entrar no Glucolog</span>
          </h1>
          <p className="login-description">Acompanhe suas leituras de glicose.</p>
          <form className="login-form" method="post" onSubmit={handleSubmit} noValidate>
            <div className="field-group">
              <label htmlFor="login-email">E-mail</label>
              <div className="login-field">
                <span className="login-field-icon"><Mail aria-hidden="true" size={18} /></span>
                <input
                  id="login-email"
                  name="email"
                  type="email"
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
                <span className="login-field-icon"><LockKeyhole aria-hidden="true" size={18} /></span>
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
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
                  {showPassword ? <EyeOff aria-hidden="true" size={18} /> : <Eye aria-hidden="true" size={18} />}
                </button>
              </div>
              {issue === 'password' && <p id="login-password-error" className="field-error" role="alert">Informe sua senha.</p>}
            </div>

            {error && <p className="gluco-error-box" role="alert">{error}</p>}
            <button type="submit" className="btn-primary login-submit" disabled={submitting}>
              <span>{submitting ? 'Entrando…' : 'Entrar'}</span>
              <ArrowRight aria-hidden="true" size={18} />
            </button>
          </form>
          <p className="visually-hidden" role="status">{submitting ? 'Entrando no Glucolog.' : ''}</p>
        </section>
      </div>
    </main>
  );
}
