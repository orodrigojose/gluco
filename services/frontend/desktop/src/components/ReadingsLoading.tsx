import mascot from '../assets/loading-mascot.png';
import type { ReadingsLoadingPhase } from '../hooks/useGlucoseReadings';

interface ReadingsLoadingProps {
  phase: ReadingsLoadingPhase | null;
  compact: boolean;
  loadedCount: number | null;
}

const loadingMessages: Record<ReadingsLoadingPhase, string> = {
  requesting: 'Consultando leituras de glicemia…',
  receiving: 'Recebendo leituras da API…',
};

export function ReadingsLoading({ phase, compact, loadedCount }: ReadingsLoadingProps) {
  const loadedMessage = loadedCount === null
    ? ''
    : `${loadedCount} ${loadedCount === 1 ? 'leitura carregada' : 'leituras carregadas'}.`;

  return (
    <div className={phase ? `readings-loading${compact ? ' is-compact' : ''}` : undefined}>
      {phase && <img src={mascot} alt="" width={400} height={400} />}
      <p role="status" className={phase ? undefined : 'visually-hidden'}>
        {phase ? loadingMessages[phase] : loadedMessage}
      </p>
    </div>
  );
}
