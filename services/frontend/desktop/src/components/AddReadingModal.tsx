import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { CreateGlucosePayload, MealPeriod, Source } from '../types/gluco';
import { ALL_MEAL_PERIODS, ALL_SOURCES, MEAL_META, SOURCE_META } from '../utils/glucose';
import { CloseIcon } from './Icons';

interface AddReadingModalProps {
  onClose: () => void;
  onSubmit: (payload: CreateGlucosePayload) => Promise<void>;
}

export function AddReadingModal({ onClose, onSubmit }: AddReadingModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const valueRef = useRef<HTMLInputElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog.showModal();
    valueRef.current?.focus();
    return () => {
      dialog.close();
      opener?.focus();
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const data = new FormData(event.currentTarget);
    const value = Number(data.get('value'));
    const mealPeriod = data.get('mealPeriod') as MealPeriod;
    const source = data.get('source') as Source;
    const note = String(data.get('note') ?? '').trim();

    if (!Number.isInteger(value) || value < 20 || value > 600) {
      setError('Informe um valor inteiro entre 20 e 600 mg/dL.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({ value, mealPeriod, source, note: note || undefined });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao salvar a leitura.');
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="gluco-modal"
      aria-labelledby="gluco-modal-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!submitting) onClose();
      }}
    >
      <div className="gluco-modal-header">
        <h2 id="gluco-modal-title">Nova leitura</h2>
        <button type="button" className="gluco-close-btn" aria-label="Fechar" onClick={onClose} disabled={submitting}>
          <CloseIcon size={17} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="gluco-modal-form">
        <div className="field-group">
          <label htmlFor="glucose-value">Glicemia (mg/dL)</label>
          <input id="glucose-value" name="value" type="number" inputMode="numeric" min={20} max={600} step={1} required ref={valueRef} className="gluco-input" />
        </div>

        <div className="reading-form-row">
          <div className="field-group">
            <label htmlFor="glucose-meal">Refeição</label>
            <select id="glucose-meal" name="mealPeriod" className="gluco-input" defaultValue="" required>
              <option value="" disabled>Selecione</option>
              {ALL_MEAL_PERIODS.map((meal) => <option key={meal} value={meal}>{MEAL_META[meal].label}</option>)}
            </select>
          </div>
          <div className="field-group">
            <label htmlFor="glucose-source">Origem</label>
            <select id="glucose-source" name="source" className="gluco-input" defaultValue="WEB">
              {ALL_SOURCES.map((source) => <option key={source} value={source}>{SOURCE_META[source].label}</option>)}
            </select>
          </div>
        </div>

        <div className="field-group">
          <label htmlFor="glucose-note">Observação (opcional)</label>
          <input id="glucose-note" name="note" type="text" className="gluco-input" />
        </div>

        {error && <p className="gluco-error-box" role="alert">{error}</p>}

        <div className="gluco-modal-actions">
          <button type="button" className="btn-secondary" onClick={onClose} disabled={submitting}>Cancelar</button>
          <button type="submit" className="btn-primary save-reading-btn" disabled={submitting}>
            {submitting ? 'Salvando…' : 'Salvar'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
