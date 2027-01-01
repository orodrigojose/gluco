export function Brand({ className = '' }: { className?: string }) {
  return (
    <span className={`gluco-brand ${className}`}>
      <span className="gluco-brand-mark">
        <picture>
          <source media="(max-width: 760px)" srcSet="/glucolog/brand-drop-mobile.svg" />
          <img src="/glucolog/brand-drop.svg" alt="" />
        </picture>
      </span>
      <span>Gluco Log</span>
    </span>
  );
}
