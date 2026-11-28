import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

const ICON_BY_TYPE = {
  success: CheckCircle2,
  error: AlertTriangle,
  info: Info,
};

export function Toast({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) {
    return null;
  }

  return (
    <div className="toast-container" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => {
        const Icon = ICON_BY_TYPE[toast.type] || Info;
        return (
          <div key={toast.id} className={`toast toast-${toast.type || 'info'}`} role="status">
            <Icon size={18} aria-hidden="true" />
            <div className="toast-body">{toast.message}</div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              aria-label="Cerrar notificación"
              onClick={() => onDismiss(toast.id)}
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
