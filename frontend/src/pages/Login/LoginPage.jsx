import { useState } from 'react';
import { Eye, EyeOff, LogIn, AlertCircle } from 'lucide-react';
import sguLogo from '../../assets/sgu-logo.png';

export function LoginPage({ onSubmitLogin, authError, submitting = false }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setValidationError('');

    if (!email.trim() || !password) {
      setValidationError('Ingresa tu correo institucional y contraseña.');
      return;
    }

    if (onSubmitLogin) {
      await onSubmitLogin({ email: email.trim(), password });
    }
  };

  const displayError = validationError || authError;

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div className="brand-mark brand-mark-logo login-brand-logo" aria-hidden="true">
            <img src={sguLogo} alt="" className="brand-logo-img" />
          </div>
          <h1 className="page-heading" style={{ fontSize: 22 }}>
            GestRegs
          </h1>
          <p className="page-description">Inicia sesión con tu cuenta institucional</p>
        </div>

        {displayError && (
          <div className="alert-banner alert-danger" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{displayError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-field" style={{ marginBottom: 14 }}>
            <label htmlFor="login-email" className="form-label">
              Correo electrónico<span className="form-required">*</span>
            </label>
            <input
              id="login-email"
              type="email"
              className="form-input"
              placeholder="usuario@unmsm.edu.pe"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div className="form-field" style={{ marginBottom: 20 }}>
            <label htmlFor="login-password" className="form-label">
              Contraseña<span className="form-required">*</span>
            </label>
            <div className="password-field">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                style={{ paddingRight: 40 }}
                placeholder="Ingresa tu contraseña"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={submitting}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={submitting}
          >
            <LogIn size={16} />
            <span>{submitting ? 'Verificando acceso...' : 'Iniciar sesión'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
