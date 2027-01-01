import './MetricNumber.css';

export function MetricNumber({ value }: { value: number }) {
  return (
    <span key={value} className="metric-number" data-metric-motion>
      <span className="metric-digits">{value}</span>
    </span>
  );
}
