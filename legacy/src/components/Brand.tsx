import { Link } from 'react-router-dom';

export function Brand({ to = '/', compact = false }: { to?: string; compact?: boolean }) {
  return (
    <Link to={to} className="brand" aria-label="Атестатус — на главную">
      <span className="brand-mark">А</span>
      {!compact && (
        <span className="brand-text">
          <span className="brand-name">Атестатус</span>
          <br />
          <span className="brand-note">ассистирование экзамена</span>
        </span>
      )}
    </Link>
  );
}
