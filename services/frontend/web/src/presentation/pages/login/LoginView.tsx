import { useState } from 'react';
import { LoginIcon } from './LoginIcon';
import './LoginView.css';

export function LoginView() {
  const [showPassword, setShowPassword] = useState(false);
  const [mascotLoaded, setMascotLoaded] = useState(false);

  return (
    <main className="login-page">
      <div className="login-layout">
        <header className="login-brand">
          <a className="app-brand" href="/">
            <span className="app-brand-icon">
              <img src="/gluco.png" alt="" width={34} height={34} />
            </span>
            <span>Glucolog</span>
          </a>
        </header>

        <div className="login-illustration" aria-hidden="true">
          <span className="login-illustration-orbit" />
          <img
            src="/avatar.png"
            alt=""
            width={1200}
            height={1200}
            onLoad={() => setMascotLoaded(true)}
            data-ready={mascotLoaded || undefined}
          />
        </div>

        <section className="login-card" aria-labelledby="login-heading">
          <header className="login-heading">
            <h1 id="login-heading">Entrar no Glucolog</h1>
            <p>Acompanhe suas leituras de glicose.</p>
          </header>

          <form className="login-form" method="post" onSubmit={(event) => event.preventDefault()}>
            <div className="field-group">
              <label htmlFor="login-email">E-mail</label>
              <div className="login-field">
                <span className="login-field-icon"><LoginIcon name="email" /></span>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  className="gluco-input"
                  autoComplete="username"
                  autoCapitalize="none"
                  required
                />
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="login-password">Senha</label>
              <div className="login-field login-password">
                <span className="login-field-icon"><LoginIcon name="lock" /></span>
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className="gluco-input"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="login-password-toggle"
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  aria-controls="login-password"
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  <LoginIcon name={showPassword ? 'eyeOff' : 'eye'} />
                </button>
              </div>
            </div>

            <button type="submit" className="btn-primary">Entrar</button>
          </form>
        </section>
      </div>
    </main>
  );
}
