import { useEffect, useSyncExternalStore } from 'react';
import { Sparkle, X } from 'lucide-react';
import { dismissThanks, shouldThankInstaller, subscribeInstall } from '../installApp';
import './InstallThanks.css';

export function InstallThanks() {
  const visible = useSyncExternalStore(subscribeInstall, shouldThankInstaller);

  useEffect(() => {
    if (!visible) return;
    const timeout = window.setTimeout(dismissThanks, 6000);
    return () => window.clearTimeout(timeout);
  }, [visible]);

  return (
    <div role="status" aria-atomic="true">
      {visible && (
        <div className="install-thanks">
          <div className="thanks-mascot" aria-hidden="true">
            <img src="/mascots/3.png" alt="" />
            <Sparkle size={15} fill="currentColor" />
            <Sparkle size={11} fill="currentColor" />
          </div>
          <div>
            <strong>Obrigado por instalar o Gluco Log!</strong>
            <p>Agora seu diário está a um toque de distância.</p>
          </div>
          <button type="button" className="icon-button" aria-label="Fechar agradecimento" onClick={dismissThanks}>
            <X size={18} aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
