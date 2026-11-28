import { Search, X } from 'lucide-react';

export function StudentSearch({ value, onChange, disabled = false }) {
  return (
    <div className="search-box">
      <Search size={16} className="search-icon" aria-hidden="true" />
      <label htmlFor="student-search-input" className="sr-only" style={{ display: 'none' }}>
        Buscar estudiante por nombre o código
      </label>
      <input
        id="student-search-input"
        type="search"
        className="search-input"
        placeholder="Buscar por nombre, apellido o código..."
        aria-label="Buscar estudiante por nombre, apellido o código"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
      />
      {value && (
        <button
          type="button"
          className="password-toggle"
          onClick={() => onChange('')}
          aria-label="Limpiar búsqueda"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}
