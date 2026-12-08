import { useEffect, type ReactNode } from 'react';
import { CircleCheckBig, TriangleExclamationPoint, X } from 'lucide-react';
import { useApp } from '../store/AppStore';

export function Badge({
  tone = 'gray',
  plain = false,
  children,
}: {
  tone?: 'blue' | 'green' | 'amber' | 'red' | 'gray' | 'lime';
  plain?: boolean;
  children: ReactNode;
}) {
  return (
    <span className={`badge badge-${tone}${plain ? ' badge-plain' : ''}`}>
      {children}
    </span>
  );
}

export function StatCard({
  label,
  value,
  note,
  icon,
  tone = 'blue',
}: {
  label: string;
  value: ReactNode;
  note?: ReactNode;
  icon?: ReactNode;
  tone?: 'blue' | 'green' | 'amber' | 'red';
}) {
  return (
    <div className="card stat">
      <div className="between" style={{ alignItems: 'flex-start' }}>
        <div className="stat-label">{label}</div>
        {icon && <div className={`stat-icon ${tone}`}>{icon}</div>}
      </div>
      <div className="stat-value">{value}</div>
      {note && <div className="stat-delta">{note}</div>}
    </div>
  );
}

export function ProgressBar({ value, tone = 'blue' }: { value: number; tone?: 'blue' | 'green' | 'amber' }) {
  return (
    <div className={`progress ${tone === 'blue' ? '' : tone}`}>
      <span style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function Avatar({
  name,
  size,
  tone,
}: {
  name: string;
  size?: 'lg';
  tone?: 'green';
}) {
  const letters = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
  return (
    <span className={`avatar${size ? ` ${size}` : ''}${tone === 'green' ? ' green' : ''}`}>{letters}</span>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={`modal${wide ? ' wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <div>
            <h2>{title}</h2>
            {subtitle && <div className="card-sub">{subtitle}</div>}
          </div>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Закрыть">
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">
          {children}
          {footer && <div className="modal-actions">{footer}</div>}
        </div>
      </div>
    </div>
  );
}

export function Empty({ title, note, icon }: { title: string; note?: string; icon?: ReactNode }) {
  return (
    <div className="empty">
      {icon && <div className="empty-icon">{icon}</div>}
      <div className="semibold" style={{ color: 'var(--text)' }}>{title}</div>
      {note && <div className="small" style={{ marginTop: 4 }}>{note}</div>}
    </div>
  );
}

export function Toasts() {
  const { toast, dismissToast } = useApp();
  if (!toast) return null;
  return (
    <div className="toasts" aria-live="polite">
      <div className="toast">
        {toast.tone === 'warn' ? <TriangleExclamationPoint size={18} /> : <CircleCheckBig size={18} />}
        <div className="grow">{toast.text}</div>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Скрыть"
          style={{ border: 0, background: 'transparent', color: '#9fb4d8', padding: 0 }}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
