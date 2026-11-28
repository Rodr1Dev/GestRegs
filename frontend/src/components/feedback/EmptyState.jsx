import { Inbox } from 'lucide-react';

export function EmptyState({
  title = 'Sin registros disponibles',
  message = 'Aún no existen elementos para mostrar en esta sección.',
  action,
}) {
  return (
    <div className="state-panel">
      <div className="state-icon" aria-hidden="true">
        <Inbox size={22} />
      </div>
      <h3 className="state-title">{title}</h3>
      <p className="state-message">{message}</p>
      {action}
    </div>
  );
}
