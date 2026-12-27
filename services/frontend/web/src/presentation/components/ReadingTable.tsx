import type { AppSettings } from '../../application/settings';
import type { GlucoseRecord } from '../../domain/glucose';
import {
  MEAL_META,
  SOURCE_META,
  formatInsulinUnits,
  formatTime,
  getGlucoseStatus,
} from '../glucoseFormatter';
import { mealGlucose } from '../../domain/glucoseStatistics';
import { Trash2 } from 'lucide-react';
import { PlatformIcon } from './Icons';

interface ReadingTableProps {
  records: GlucoseRecord[];
  labelledBy: string;
  range?: Pick<AppSettings, 'targetMin' | 'targetMax'>;
  onDelete?: (id: string) => void;
  featuredRecommendationId?: string;
}

export function ReadingTable({ records, labelledBy, range, onDelete, featuredRecommendationId }: ReadingTableProps) {
  return (
    <table className={onDelete ? 'reading-table has-actions' : 'reading-table'} aria-labelledby={labelledBy}>
      <thead>
        <tr>
          <th scope="col">Hora</th>
          <th scope="col">Registro</th>
          <th scope="col">Origem</th>
          {onDelete && <th scope="col"><span className="visually-hidden">Ações</span></th>}
        </tr>
      </thead>
      <tbody>
        {records.map((record) => {
          const time = formatTime(record.createdAt);
          const source = record.source ? SOURCE_META[record.source] : null;
          const { before, after } = mealGlucose(record);
          const value = after ?? before ?? record.value;
          const context = range && value != null ? getGlucoseStatus(value, range.targetMin, range.targetMax) : null;
          const meal = record.mealPeriod ? MEAL_META[record.mealPeriod] : null;
          const note = record.note || record.message;

          return (
            <tr key={record.id}>
              <td><time dateTime={record.createdAt}>{time}</time></td>
              <td>
                {meal && <strong>{meal.label}</strong>}
                {record.value != null && <p className="reading-table-note">Glicemia avulsa · {record.value} mg/dL</p>}
                {before != null && <p className="reading-table-note">Antes · {before} mg/dL</p>}
                {after != null && <p className="reading-table-note">Depois · {after} mg/dL</p>}
                {record.insulinUnits != null && <p className="reading-table-note">Insulina · {formatInsulinUnits(record.insulinUnits)}</p>}
                {context && <p className="reading-table-note" style={{ color: context.color }}>{context.label}</p>}
                {note && <p className="reading-table-note">{note}</p>}
                {record.recommendation?.trim() && record.id !== featuredRecommendationId && (
                  <p className="reading-table-note">{record.recommendation}</p>
                )}
              </td>
              <td>
                <span className="reading-table-source">
                  {record.source && <PlatformIcon source={record.source} />}
                  <span>{source?.label ?? 'Não informada'}</span>
                </span>
              </td>
              {onDelete && (
                <td>
                  <button
                    type="button"
                    className="reading-delete-btn"
                    aria-label={`Excluir registro de ${meal?.label ?? 'glicemia'} às ${time}`}
                    title="Excluir leitura"
                    onClick={() => onDelete(record.id)}
                  >
                    <Trash2 aria-hidden="true" size={16} />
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
