import { useRef, useState, useSyncExternalStore } from 'react';
import { ArrowDownToLine, MonitorDown, Smartphone, X } from 'lucide-react';
import { isInstalled, requestInstall, subscribeInstall } from '../installApp';
import './InstallApp.css';

function InstallInstructions() {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  if (!window.isSecureContext) {
    return <p>Abra o Gluco Log em uma conexão HTTPS para instalar o aplicativo.</p>;
  }
  if (ios) {
    return <ol>
      <li>Abra o Gluco Log no Safari e toque em <strong>Compartilhar</strong>.</li>
      <li>Escolha <strong>Adicionar à Tela de Início</strong>.</li>
      <li>Ative <strong>Abrir como App</strong>, se disponível, e toque em <strong>Adicionar</strong>.</li>
    </ol>;
  }
  if (/Android/.test(navigator.userAgent)) {
    return <ol>
      <li>Abra o menu do Chrome no canto superior direito.</li>
      <li>Toque em <strong>Adicionar à tela inicial</strong> e escolha <strong>Instalar</strong>, se disponível.</li>
    </ol>;
  }
  return <p>No Chrome ou Edge, procure o ícone de instalação na barra de endereço ou a opção de instalar no menu do navegador. No Safari do Mac, use <strong>Arquivo → Adicionar ao Dock</strong>.</p>;
}

const DISMISSED_KEY = 'glucolog-install-dismissed';

function wasDismissed() {
  try {
    return localStorage.getItem(DISMISSED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function InstallApp({ mobile = false }: { mobile?: boolean }) {
  const installButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [dismissed, setDismissed] = useState(wasDismissed);
  const installed = useSyncExternalStore(subscribeInstall, isInstalled);
  if (installed) return null;

  function dismiss() {
    installButton.current?.focus({ preventScroll: true });
    setDismissed(true);
    try {
      localStorage.setItem(DISMISSED_KEY, 'true');
    } catch {
      // Keep the card closed for this visit when storage is unavailable.
    }
  }

  async function install() {
    const prompted = await requestInstall();
    if (!prompted) dialog.current?.showModal();
  }

  return (
    <>
      {mobile ? (
        <button type="button" className="install-mobile" aria-label="Instalar aplicativo" onClick={install}>
          <ArrowDownToLine size={20} aria-hidden />
        </button>
      ) : (
        <section className="install-invite" data-dismissed={dismissed} aria-label="Aplicativo Gluco Log">
          <div className="install-details" inert={dismissed}>
            <div className="install-card">
              <button type="button" className="install-close" aria-label="Fechar convite de instalação" onClick={dismiss}>
                <X size={16} strokeWidth={2} aria-hidden />
              </button>
              <img className="install-mascot" src="/mascots/3.png" alt="" />
              <h2>Gluco Log para desktop</h2>
              <p>Abra seu diário direto da área de trabalho.</p>
            </div>
          </div>
          <button ref={installButton} type="button" className={dismissed ? 'install-link' : 'install-action'} onClick={install}>
            {dismissed ? <MonitorDown size={16} aria-hidden /> : <ArrowDownToLine size={16} strokeWidth={2.5} aria-hidden />}
            Instalar aplicativo
          </button>
        </section>
      )}
      <dialog className="gluco-modal install-guide" ref={dialog} aria-label="Instalar o Gluco Log">
        <header className="gluco-modal-header">
          {mobile ? <Smartphone aria-hidden /> : <MonitorDown aria-hidden />}
          <h2>Instalar o Gluco Log</h2>
          <button type="button" className="gluco-close-btn" aria-label="Fechar" onClick={() => dialog.current?.close()}>
            <X size={18} aria-hidden />
          </button>
        </header>
        <div className="install-steps">
          <InstallInstructions />
          <p className="muted">O diário precisa de internet. Ao abrir o aplicativo, entre com sua conta.</p>
        </div>
      </dialog>
    </>
  );
}
