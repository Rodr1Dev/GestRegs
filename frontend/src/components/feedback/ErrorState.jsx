import { AlertCircle, RefreshCw } from 'lucide-react';

export function ErrorState({
  title = 'No se pudo cargar la información',
  message = 'Ocurrió un error al comunicarse con el servidor.',
  onRetry,
}) {
  return (
    <div className="state-panel" role="alert">
      <div className="state-icon error" aria-hidden="true">
        <AlertCircle size={22} />
      </div>
      <h3 className="state-title">{title}</h3>
      <p className="state-message">{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          <RefreshCw size={16} />
          Reintentar
        </button>
      )}
    </div>
  );
}
