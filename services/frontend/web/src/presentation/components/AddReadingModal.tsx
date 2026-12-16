import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { CreateGlucosePayload } from '../../application/readings';
import type { MealPeriod, Source } from '../../domain/glucose';
import { ALL_MEAL_PERIODS, ALL_SOURCES } from '../../domain/glucoseStatistics';
import { MEAL_META, SOURCE_META } from '../glucoseFormatter';
import { CloseIcon } from './Icons';

interface AddReadingModalProps {
  onClose: () => void;
  onSubmit: (payload: CreateGlucosePayload) => Promise<void>;
}

export function AddReadingModal({ onClose, onSubmit }: AddReadingModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const mealRef = useRef<HTMLSelectElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog.showModal();
    mealRef.current?.focus();
    return () => {
      dialog.close();
      opener?.focus();
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const data = new FormData(event.currentTarget);
    const beforeMeal = data.get('beforeMeal') ? Number(data.get('beforeMeal')) : null;
    const afterMeal = data.get('afterMeal') ? Number(data.get('afterMeal')) : null;
    const insulin = String(data.get('insulinUnits') ?? '').trim().replace(',', '.');
    const insulinUnits = insulin ? Number(insulin) : null;
    const mealPeriod = data.get('mealPeriod') as MealPeriod;
    const source = data.get('source') as Source;
    const note = String(data.get('note') ?? '').trim();

    if (beforeMeal === null && afterMeal === null && insulinUnits === null) {
      setError('Preencha pelo menos um dos três campos.');
      return;
    }
    if (insulinUnits !== null && !/^\d{1,9}(\.\d{1,3})?$/.test(insulin)) {
      setError('Informe as unidades de insulina com até três casas decimais, por exemplo, 2,5.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({ beforeMeal, afterMeal, insulinUnits, mealPeriod, source, note: note || undefined });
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
        <h2 id="gluco-modal-title">Registrar glicemia</h2>
        <button type="button" className="gluco-close-btn" aria-label="Fechar" onClick={onClose} disabled={submitting}>
          <CloseIcon size={17} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="gluco-modal-form">
        <div className="reading-form-row">
          <div className="field-group">
            <label htmlFor="glucose-meal">Refeição</label>
            <select ref={mealRef} id="glucose-meal" name="mealPeriod" className="gluco-input" defaultValue="" required>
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

        <fieldset className="reading-fields" aria-describedby="reading-fields-hint">
          <legend>Medições da refeição</legend>
          <p id="reading-fields-hint">Preencha pelo menos um dos campos.</p>
          <div className="reading-form-row">
            <div className="field-group">
              <label htmlFor="glucose-before">Antes (mg/dL)</label>
              <input id="glucose-before" name="beforeMeal" type="number" inputMode="numeric" min={20} max={600} step={1} className="gluco-input" />
            </div>
            <div className="field-group">
              <label htmlFor="glucose-after">Depois (mg/dL)</label>
              <input id="glucose-after" name="afterMeal" type="number" inputMode="numeric" min={20} max={600} step={1} className="gluco-input" />
            </div>
          </div>
          <div className="field-group">
            <label htmlFor="glucose-insulin">Insulina aplicada (U)</label>
            <input id="glucose-insulin" name="insulinUnits" type="text" inputMode="decimal" className="gluco-input" />
          </div>
        </fieldset>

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
