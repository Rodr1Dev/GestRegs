import { GraduationCap } from 'lucide-react';

export function StudentCounter({ totalCount, filteredCount, isFiltered }) {
  return (
    <div className="counter-badge" role="status" aria-live="polite">
      <GraduationCap size={16} aria-hidden="true" />
      {isFiltered ? (
        <span>
          Mostrando {filteredCount} de {totalCount} estudiantes
        </span>
      ) : (
        <span>
          {totalCount} {totalCount === 1 ? 'estudiante registrado' : 'estudiantes registrados'}
        </span>
      )}
    </div>
  );
}
