import { LogOut } from 'lucide-react';
import { PlatformIcon } from '../components/Icons';
import { PageHeader } from '../components/PageHeader';
import './ProfileView.css';

interface ProfileViewProps {
  email: string;
  onLogout: () => void;
}

const CHANNELS = [
  { source: 'TELEGRAM', name: 'Telegram', description: 'ID da conta para usar o bot' },
  { source: 'WHATSAPP', name: 'WhatsApp', description: 'Número para registrar leituras' },
] as const;

export function ProfileView({ email, onLogout }: ProfileViewProps) {
  return (
    <div className="page-stack">
      <PageHeader title="Perfil" />

      <section className="card-surface profile-card" aria-labelledby="profile-account">
        <div className="profile-cover" aria-hidden="true" />
        <div className="profile-body">
          <img
            className="profile-avatar"
            src="/mascots/3.png"
            alt="Avatar padrão do Glucolog"
            width={112}
            height={112}
          />
          <div className="profile-identity">
            <h2 id="profile-account">Conta</h2>
            <dl className="profile-details">
              <dt>E-mail da conta</dt>
              <dd>{email}</dd>
            </dl>
          </div>
        </div>
      </section>

      <div className="profile-panels">
        <section className="card-surface profile-channels" aria-labelledby="profile-channels">
          <header className="profile-panel-heading">
            <h2 id="profile-channels">Canais de registro</h2>
            <span className="profile-channel-status">Em breve</span>
          </header>
          <ul className="profile-channel-list">
            {CHANNELS.map(({ source, name, description }) => (
              <li key={source}>
                <span className="profile-channel-icon" aria-hidden="true">
                  <PlatformIcon source={source} />
                </span>
                <div>
                  <strong>{name}</strong>
                  <p>{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="card-surface profile-session" aria-labelledby="profile-session">
          <div>
            <h2 id="profile-session">Sessão</h2>
            <p>Encerra a sessão neste navegador.</p>
          </div>
          <button type="button" className="btn-danger profile-logout" onClick={onLogout}>
            <LogOut aria-hidden="true" size={18} />
            Sair da conta
          </button>
        </section>
      </div>
    </div>
  );
}
