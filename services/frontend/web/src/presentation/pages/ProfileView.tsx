import { useState } from 'react';
import type { LocalProfile } from '../../application/profile';
import './ProfileView.css';

const AVATARS = [
  ['avatar-bowl', 'Mascote na tigela'],
  ['avatar-suit', 'Mascote de terno'],
  ['avatar-illustrated', 'Mascote ilustrado'],
  ['avatar-headset', 'Mascote com headset'],
  ['avatar-side', 'Mascote de lado'],
  ['avatar-melted', 'Mascote derretido'],
];

const CHANNELS = [
  { key: 'whatsapp', name: 'WhatsApp' },
  { key: 'telegram', name: 'Telegram' },
  { key: 'discord', name: 'Discord' },
] as const;

interface ProfileViewProps {
  email: string;
  profile: LocalProfile;
  onLogout: () => void;
}

function ProfileCover({ avatar }: { avatar: number }) {
  const [asset, alt] = AVATARS[avatar];
  return (
    <>
      <div className="profile-cover" aria-hidden="true">
        <picture>
          <source media="(max-width: 760px)" srcSet="/glucolog/cover-line-mobile.svg" />
          <img className="profile-cover-line" src="/glucolog/cover-line.svg" alt="" />
        </picture>
        <picture>
          <source media="(max-width: 760px)" srcSet="/glucolog/cover-drop-mobile.svg" />
          <img className="profile-cover-drop" src="/glucolog/cover-drop.svg" alt="" />
        </picture>
      </div>
      <img className="profile-avatar" src={`/glucolog/${asset}.png`} alt={alt} />
    </>
  );
}

export function ProfileView({ email, profile, onLogout }: ProfileViewProps) {
  const [channel, setChannel] = useState<(typeof CHANNELS)[number]['key'] | null>(null);

  return (
    <div className="diary-page profile-page">
      <header className="diary-page-heading"><h1>Meu perfil</h1></header>
      <div className="profile-grid">
        <section data-reveal className="diary-card profile-card" aria-labelledby="profile-name-heading">
          <ProfileCover avatar={profile.avatar} />
          <div className="profile-body">
            <div className="profile-identity">
              <div><h2 id="profile-name-heading">{profile.name}</h2><p>{email}</p></div>
            </div>
            <div className="profile-meta"><span>Perfil neste navegador</span><span className="diary-pill">Conta pessoal</span></div>
          </div>
        </section>
        <section data-reveal className="diary-card profile-channels">
          <h2>Contas vinculadas</h2>
          <p className="muted">Vincule uma conta para registrar medições pelo chat.</p>
          <ul className="profile-channel-list">
            {CHANNELS.map(({ key, name }) => (
              <li key={key}>
                <div className="profile-channel-row">
                  <span className={`channel-icon ${key}`}><img src={`/glucolog/${key}.svg`} alt="" /></span>
                  <div><strong>{name}</strong><span>Vínculo indisponível</span></div>
                  <button type="button" className="btn-secondary" aria-label={`Vincular ${name}`} aria-expanded={channel === key}
                    onClick={() => setChannel(channel === key ? null : key)}>Vincular</button>
                </div>
                {channel === key && <p className="channel-unavailable" role="status">O vínculo com {name} ainda não pode ser configurado pelo Gluco Log.</p>}
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="profile-session-actions">
        <button type="button" className="quiet-button" onClick={onLogout}>Sair da conta</button>
      </div>
    </div>
  );
}
