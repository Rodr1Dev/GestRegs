import { useEffect, useState } from 'react';
import { Save, X } from 'lucide-react';

const INITIAL_VALUES = {
  studentCode: '',
  firstName: '',
  lastName: '',
  email: '',
  career: '',
  phone: '',
  active: true,
};

function validateValues(values) {
  const errors = {};
  if (!values.studentCode.trim()) {
    errors.studentCode = 'El código de estudiante es obligatorio.';
  }
  if (!values.firstName.trim()) {
    errors.firstName = 'El nombre es obligatorio.';
  }
  if (!values.lastName.trim()) {
    errors.lastName = 'El apellido es obligatorio.';
  }
  if (!values.email.trim()) {
    errors.email = 'El correo electrónico es obligatorio.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Ingresa un correo electrónico válido.';
  }
  if (!values.career.trim()) {
    errors.career = 'La carrera es obligatoria.';
  }
  return errors;
}

export function StudentForm({
  initialStudent = null,
  submitting = false,
  serverFieldErrors = null,
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});

  const isEditing = Boolean(initialStudent);

  useEffect(() => {
    if (initialStudent) {
      setValues({
        studentCode: initialStudent.studentCode || '',
        firstName: initialStudent.firstName || '',
        lastName: initialStudent.lastName || '',
        email: initialStudent.email || '',
        career: initialStudent.career || '',
        phone: initialStudent.phone || '',
        active: initialStudent.active ?? true,
      });
    } else {
      setValues(INITIAL_VALUES);
    }
    setErrors({});
  }, [initialStudent]);

  useEffect(() => {
    if (serverFieldErrors) {
      setErrors((prev) => ({ ...prev, ...serverFieldErrors }));
    }
  }, [serverFieldErrors]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setValues((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateValues(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const success = await onSubmit({
      studentCode: values.studentCode.trim(),
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim(),
      career: values.career.trim(),
      phone: values.phone.trim() || null,
      active: values.active,
    });

    if (success && !isEditing) {
      setValues(INITIAL_VALUES);
      setErrors({});
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="form-field">
          <label htmlFor="studentCode" className="form-label">
            Código de estudiante<span className="form-required">*</span>
          </label>
          <input
            id="studentCode"
            name="studentCode"
            type="text"
            className={`form-input ${errors.studentCode ? 'input-error' : ''}`}
            placeholder="Ej. STU-2026-001"
            value={values.studentCode}
            onChange={handleChange}
            disabled={submitting}
            aria-invalid={Boolean(errors.studentCode)}
            aria-describedby={errors.studentCode ? 'studentCode-error' : undefined}
          />
          {errors.studentCode && (
            <span id="studentCode-error" className="field-error">
              {errors.studentCode}
            </span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="career" className="form-label">
            Carrera profesional<span className="form-required">*</span>
          </label>
          <input
            id="career"
            name="career"
            type="text"
            className={`form-input ${errors.career ? 'input-error' : ''}`}
            placeholder="Ej. Ingeniería de Sistemas"
            value={values.career}
            onChange={handleChange}
            disabled={submitting}
            aria-invalid={Boolean(errors.career)}
            aria-describedby={errors.career ? 'career-error' : undefined}
          />
          {errors.career && (
            <span id="career-error" className="field-error">
              {errors.career}
            </span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="firstName" className="form-label">
            Nombres<span className="form-required">*</span>
          </label>
          <input
            id="firstName"
            name="firstName"
            type="text"
            className={`form-input ${errors.firstName ? 'input-error' : ''}`}
            placeholder="Nombres del estudiante"
            value={values.firstName}
            onChange={handleChange}
            disabled={submitting}
            aria-invalid={Boolean(errors.firstName)}
            aria-describedby={errors.firstName ? 'firstName-error' : undefined}
          />
          {errors.firstName && (
            <span id="firstName-error" className="field-error">
              {errors.firstName}
            </span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="lastName" className="form-label">
            Apellidos<span className="form-required">*</span>
          </label>
          <input
            id="lastName"
            name="lastName"
            type="text"
            className={`form-input ${errors.lastName ? 'input-error' : ''}`}
            placeholder="Apellidos del estudiante"
            value={values.lastName}
            onChange={handleChange}
            disabled={submitting}
            aria-invalid={Boolean(errors.lastName)}
            aria-describedby={errors.lastName ? 'lastName-error' : undefined}
          />
          {errors.lastName && (
            <span id="lastName-error" className="field-error">
              {errors.lastName}
            </span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="email" className="form-label">
            Correo institucional<span className="form-required">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            className={`form-input ${errors.email ? 'input-error' : ''}`}
            placeholder="nombre.apellido@unmsm.edu.pe"
            value={values.email}
            onChange={handleChange}
            disabled={submitting}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : undefined}
          />
          {errors.email && (
            <span id="email-error" className="field-error">
              {errors.email}
            </span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="phone" className="form-label">
            Teléfono
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            className={`form-input ${errors.phone ? 'input-error' : ''}`}
            placeholder="Ej. 987654321"
            value={values.phone}
            onChange={handleChange}
            disabled={submitting}
          />
          {errors.phone && <span className="field-error">{errors.phone}</span>}
        </div>

        {isEditing && (
          <div className="form-field full-width">
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <input
                type="checkbox"
                name="active"
                checked={values.active}
                onChange={handleChange}
                disabled={submitting}
              />
              <span className="form-label">Estudiante activo</span>
            </label>
          </div>
        )}
      </div>

      <div className="form-actions">
        {onCancel && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={submitting}
          >
            <X size={16} />
            <span>Cancelar</span>
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          <Save size={16} />
          <span>
            {submitting
              ? 'Guardando...'
              : isEditing
                ? 'Actualizar estudiante'
                : 'Registrar estudiante'}
          </span>
        </button>
      </div>
    </form>
  );
}
