import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Brand } from '../components/Brand';
import { useContentReveal } from '../hooks/useContentReveal';
import { HOME_PATH, LOGIN_PATH, SIGN_UP_PARAM } from '../routes';
import './LandingView.css';

const links = [
  ['#features', 'Recursos'],
  ['#how-it-works', 'Como funciona'],
  ['#faq', 'Perguntas'],
];

const steps = [
  ['Anote a glicemia', 'Registre no diário ou mande uma mensagem ao bot.'],
  ['Adicione o contexto', 'Anote o horário e indique se foi antes ou depois da refeição.'],
  ['Veja o que mudou', 'Abra o histórico e compare suas médias ao longo dos dias.'],
];

const questions = [
  ['Preciso vincular uma conta de chat?', 'Não. Você pode anotar diretamente no aplicativo. O bot é outra forma de registrar.'],
  ['Quais canais posso usar com o bot?', 'O Gluco Log prevê integração com WhatsApp, Telegram e Discord. A disponibilidade depende da configuração de cada canal.'],
  ['O Gluco Log substitui orientação médica?', 'Não. O Gluco Log ajuda a organizar seus registros, mas não substitui o acompanhamento de um profissional de saúde.'],
];

const previewMeals = [
  { key: 'breakfast', name: 'Café da manhã', before: '07:10', after: '09:00', first: 96, last: 128 },
  { key: 'lunch', name: 'Almoço', before: '12:05', after: '14:00', first: 104, last: 128 },
  { key: 'dinner', name: 'Jantar', before: null, after: null, first: null, last: null },
];

function LandingAsset({ name, className, mobile = true }: { name: string; className?: string; mobile?: boolean }) {
  return (
    <picture className={className}>
      {mobile && <source media="(max-width: 760px)" srcSet={`/glucolog/${name}-mobile.svg`} />}
      <img src={`/glucolog/${name}.svg`} alt="" />
    </picture>
  );
}

function TrailExample({ variant }: { variant: 'phone' | 'feature' }) {
  return (
    <div className="landing-trail-example">
      <div className="preview-trail-heading">
        <div><strong>Trilha do dia</strong><span>Antes e depois das refeições</span></div>
        <span className="preview-pill">4 registros</span>
      </div>
      <div className="preview-trail-steps">
        <LandingAsset className="preview-trail-path" name={`landing-${variant}-trail`} />
        {previewMeals.map((meal) => (
          <div className={`preview-stop preview-stop-${meal.key}`} key={meal.key}>
            <div className="preview-mark">
              {['base', 'face', 'symbol'].map((part) => (
                <LandingAsset key={part} className={`preview-mark-${part}`} name={`landing-${variant}-${meal.key}-${part}`} />
              ))}
            </div>
            <div className="preview-meal">
              <div><strong>{meal.name}</strong>{meal.key === 'lunch' && <b>Mais recente</b>}</div>
              <p><span>Antes{meal.before && ` · ${meal.before}`}</span><strong>{meal.first ? `${meal.first} mg/dL` : 'Sem registro'}</strong></p>
              <p><span>Depois{meal.after && ` · ${meal.after}`}</span><strong>{meal.last ? `${meal.last} mg/dL` : 'Sem registro'}</strong></p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PhoneExample() {
  return (
    <div className="preview-phone">
      <div className="preview-phone-inner">
        <div className="preview-phone-brand"><LandingAsset name="landing-phone-drop" /> Gluco Log</div>
        <div className="preview-phone-content">
          <span className="preview-kicker">Qua, 24 jun</span><strong className="preview-hello">Olá, Ana!</strong>
          <div className="preview-phone-reading">
            <span className="preview-kicker">Última glicemia anotada</span>
            <p><strong>128</strong> mg/dL</p><span>14:00 · Depois do almoço</span>
            <div className="preview-phone-tip">
              <div><b>Sugestão da IA</b><p>Anote o que comeu no almoço para comparar seus registros.</p><LandingAsset name="landing-phone-bubble" /></div>
              <img src="/glucolog/mascot-thinking.png" alt="" />
            </div>
          </div>
          <TrailExample variant="phone" />
          <div className="preview-phone-note"><span className="preview-kicker">Nota do dia</span><p>“Caminhada depois do almoço.”</p></div>
          <div className="preview-phone-nav">
            {['today', 'history', 'add', 'metrics', 'profile'].map((tab, index) => (
              <span key={tab}><LandingAsset name={`landing-phone-${tab}`} />{['Hoje', 'Histórico', 'Anotar', 'Métricas', 'Perfil'][index]}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ChartExample() {
  return (
    <div className="landing-chart-example" aria-label="Exemplo de gráfico de médias diárias">
      <div>
        <h4>Glicemia ao longo do tempo</h4><p>Média diária dos registros · mg/dL</p>
        <div className="landing-chart-visual" aria-hidden="true">
          <div><span>150</span><span>115</span><span>80</span></div>
          <LandingAsset name="landing-chart-plot" />
        </div>
        <div className="landing-chart-days" aria-hidden="true">{[18, 19, 20, 21, 22, 23, 24].map((day) => <span key={day}>{day}</span>)}</div>
        <dl><div><dt>Menor média diária</dt><dd>109 mg/dL</dd></div><div><dt>Maior média diária</dt><dd>130 mg/dL</dd></div></dl>
      </div>
    </div>
  );
}

export function LandingView() {
  const content = useRef<HTMLElement>(null);
  useContentReveal(content);
  const createAccount = `${LOGIN_PATH}?${SIGN_UP_PARAM}=1`;

  return (
    <div className="landing-page">
      <a className="skip-link" href="#landing-content">Pular para o conteúdo</a>
      <header className="landing-header">
        <div className="landing-container">
          <Link to={HOME_PATH} aria-label="Gluco Log, início"><Brand /></Link>
          <nav aria-label="Navegação do site">{links.map(([href, label]) => <a href={href} key={href}>{label}</a>)}</nav>
          <Link className="landing-outline" to={LOGIN_PATH}>Entrar</Link>
        </div>
      </header>

      <main id="landing-content" ref={content}>
        <section className="landing-hero">
          <div className="landing-container">
            <div className="landing-hero-grid">
              <div className="landing-hero-copy">
                <p className="landing-kicker has-line">Diário de glicemia</p>
                <h1>Sua glicemia.<br />Seu ritmo.</h1>
                <p>Registre suas medições, acompanhe o dia e compare suas leituras sem se perder nas anotações.</p>
                <div className="landing-actions">
                  <Link className="btn-primary" to={createAccount}>Criar minha conta</Link>
                  <a className="landing-outline" href="#how-it-works">Como funciona</a>
                </div>
              </div>
              <figure className="landing-hero-art" aria-label="Exemplo do diário de glicemia">
                <LandingAsset className="landing-hero-planes" name="landing-hero-planes" />
                <figcaption>Um dia no Gluco Log</figcaption>
                <img className="landing-hero-mascot" src="/glucolog/mascot-surprised.png" alt="" />
                <PhoneExample />
                <span className="landing-reading-badge"><span><LandingAsset name="landing-chat-drop" mobile={false} /></span><strong>4 registros hoje</strong></span>
              </figure>
            </div>
            <div className="landing-channels"><strong>Registre também pelo chat</strong>
              <ul>{['WhatsApp', 'Telegram', 'Discord'].map((channel) => <li key={channel}><LandingAsset name={`landing-${channel.toLowerCase()}`} />{channel}</li>)}</ul>
            </div>
          </div>
        </section>

        <section className="landing-features landing-container" id="features">
          <header className="landing-section-heading" data-reveal>
            <p className="landing-kicker">O diário</p><h2>Veja seu dia com clareza.</h2>
            <p>Da última medição aos gráficos, encontre seus registros sem ter de procurar em vários lugares.</p>
          </header>
          <article className="landing-feature-trail" data-reveal>
            <div className="landing-feature-copy">
              <p className="landing-kicker">Hoje</p><h3>Sua última leitura, à vista</h3>
              <p>Veja a medição mais recente e o contexto de cada registro na trilha do dia.</p>
              <span className="landing-kicker">Antes e depois das refeições</span>
            </div>
            <div className="landing-trail-art" aria-label="Exemplo da trilha do dia">
              <LandingAsset className="landing-trail-plane" name="landing-trail-plane" />
              <div className="landing-trail-reading"><span>Última glicemia</span><p><strong>128</strong> mg/dL</p><small>14:00 · Depois do almoço</small></div>
              <TrailExample variant="feature" />
            </div>
          </article>
          <div className="landing-feature-pair">
            <article className="landing-feature-copy" data-reveal>
              <p className="landing-kicker">Métricas</p><h3>Entenda suas variações</h3>
              <p>Compare médias diárias e veja os registros antes e depois das refeições.</p>
              <ChartExample />
            </article>
            <article className="landing-feature-copy" data-reveal>
              <p className="landing-kicker">Contexto</p><h3>Uma sugestão para o diário</h3>
              <p>O mascote pode sugerir o que anotar para dar mais contexto às suas medições.</p>
              <div className="landing-context-art">
                <div><span className="landing-kicker">Sugestão da IA</span><p>Anote o que comeu no almoço para comparar com outros registros.</p></div>
                <img src="/glucolog/mascot-thinking.png" alt="" />
              </div>
            </article>
          </div>
        </section>

        <section className="landing-chat">
          <div className="landing-container">
            <div className="landing-chat-art" data-reveal aria-label="Exemplo de conversa com o bot">
              <div className="landing-chat-paper" />
              <div className="landing-chat-example">
                <div className="landing-bot"><span><LandingAsset name="landing-chat-drop" mobile={false} /></span><div><strong>Gluco Log</strong><small>Bot de registro</small></div></div>
                <p className="landing-chat-out">128 mg/dL depois do almoço.<small>14:00</small></p>
                <p className="landing-chat-in"><strong>Anotado no diário.</strong><small>128 mg/dL · 14:00 · Depois do almoço</small></p>
              </div>
              <span className="landing-chat-badge">✓ Medição registrada</span>
            </div>
            <div className="landing-section-heading" data-reveal>
              <p className="landing-kicker">Registro via chat</p><h2>Da conversa para o diário.</h2>
              <p>Com um canal configurado, envie a medição para o bot do Gluco Log e acompanhe o registro no diário.</p>
            </div>
          </div>
        </section>

        <section className="landing-how" id="how-it-works">
          <div className="landing-container">
            <header className="landing-section-heading" data-reveal><p className="landing-kicker">Como funciona</p><h2>Um registro de cada vez.</h2></header>
            <ol>{steps.map(([title, description], index) => <li key={title} data-reveal><span>{String(index + 1).padStart(2, '0')}</span><h3>{title}</h3><p>{description}</p></li>)}</ol>
          </div>
        </section>

        <section className="landing-faq landing-container" id="faq">
          <header className="landing-section-heading" data-reveal><p className="landing-kicker">Antes de começar</p><h2>Perguntas frequentes</h2></header>
          <dl data-reveal>{questions.map(([question, answer]) => <div key={question}><dt>{question}</dt><dd>{answer}</dd></div>)}</dl>
        </section>

        <section className="landing-invite">
          <div className="landing-container">
            <div className="landing-invite-card" data-reveal>
              <LandingAsset name="landing-invite-circle" className="landing-invite-circle" mobile={false} />
              <LandingAsset name="landing-invite-drop" className="landing-invite-drop" mobile={false} />
              <div><h2>O diário começa<br className="mobile-label" /> com<br className="desktop-label" /> um registro.</h2><p>Anote a próxima medição e deixe o histórico tomar forma.</p>
                <Link to={createAccount} className="landing-invite-button">Criar minha conta</Link></div>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-container">
          <Link to={HOME_PATH} aria-label="Gluco Log, início"><Brand /></Link>
          <nav aria-label="Links do rodapé"><a href="#features">Recursos</a><a href="#how-it-works">Como funciona</a><Link to={LOGIN_PATH}>Entrar</Link></nav>
          <p>Diário pessoal de glicemia</p>
        </div>
      </footer>
    </div>
  );
}
