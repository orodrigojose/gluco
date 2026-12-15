import type { AppSettings, GlucoseRecord } from '../types/gluco';
import { MEAL_META, SOURCE_META, formatTime, getGlucoseStatus } from '../utils/glucose';
import { PlatformIcon, TrashIcon } from './Icons';

interface ReadingTableProps {
  records: GlucoseRecord[];
  labelledBy: string;
  range?: Pick<AppSettings, 'targetMin' | 'targetMax'>;
  onDelete?: (id: string) => void;
}

export function ReadingTable({ records, labelledBy, range, onDelete }: ReadingTableProps) {
  return (
    <table className={onDelete ? 'reading-table has-actions' : 'reading-table'} aria-labelledby={labelledBy}>
      <thead>
        <tr>
          <th scope="col">Hora</th>
          <th scope="col">Glicemia</th>
          <th scope="col">Origem</th>
          {onDelete && <th scope="col"><span className="visually-hidden">Ações</span></th>}
        </tr>
      </thead>
      <tbody>
        {records.map((record) => {
          const time = formatTime(record.createdAt);
          const source = record.source ? SOURCE_META[record.source] : null;
          const context = range ? getGlucoseStatus(record.value, range.targetMin, range.targetMax) : null;
          const meal = record.mealPeriod ? MEAL_META[record.mealPeriod] : null;
          const note = record.note || record.message;

          return (
            <tr key={record.id}>
              <td><time dateTime={record.createdAt}>{time}</time></td>
              <td>
                <strong>{record.value}</strong> <small>mg/dL</small>
                {context && <p className="reading-table-note" style={{ color: context.color }}>{context.label}</p>}
                {meal && <p className="reading-table-note">{meal.label}</p>}
                {note && <p className="reading-table-note">{note}</p>}
                {record.recommendation && <p className="reading-table-note">{record.recommendation}</p>}
              </td>
              <td>
                <span className="reading-table-source">
                  {record.source && <PlatformIcon source={record.source} size={16} />}
                  <span>{source?.label ?? 'Não informada'}</span>
                </span>
              </td>
              {onDelete && (
                <td>
                  <button
                    type="button"
                    className="reading-delete-btn"
                    aria-label={`Excluir leitura de ${record.value} mg/dL às ${time}`}
                    title="Excluir leitura"
                    onClick={() => onDelete(record.id)}
                  >
                    <TrashIcon size={16} />
                  </button>
                </td>
              )}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
