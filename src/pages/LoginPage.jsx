import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import FormField from '../components/ui/FormField.jsx';
import Button from '../components/ui/Button.jsx';
import Alert from '../components/ui/Alert.jsx';

/**
 * LoginPage — authentication form for FlavorVault.
 */
function LoginPage() {
  const navigate = useNavigate();
  const { login, isLoggedIn } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loginError, setLoginError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Redirect already-authenticated users
  useEffect(() => {
    if (isLoggedIn) {
      navigate('/recipes', { replace: true });
    }
  }, [isLoggedIn, navigate]);

  /**
   * Handle form submission — validate, call login, handle result.
   * @param {React.FormEvent<HTMLFormElement>} e
   */
  const handleSubmit = (e) => {
    e.preventDefault();

    const validationErrors = {};
    if (!username.trim()) {
      validationErrors.username = 'Username is required.';
    }
    if (!password) {
      validationErrors.password = 'Password is required.';
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setLoginError('');
      return;
    }

    setSubmitting(true);
    setErrors({});
    setLoginError('');

    try {
      const result = login(username.trim(), password);

      if (result.success) {
        navigate('/recipes');
      } else {
        setLoginError('Invalid username or password.');
      }
    } catch {
      setLoginError('An unexpected error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gradient-to-br from-orange-50 to-teal-50 px-4 py-8">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-6">
          {/* FlavorVault brand icon */}
          <div className="flex items-center justify-center mb-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="w-10 h-10 text-orange-500"
            >
              <path d="M12 2C6.48 2 2 6 2 10c0 2.5 1.5 5 4 6.5V20a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-3.5c2.5-1.5 4-4 4-6.5 0-4-4.48-8-10-8z" />
              <path d="M10 13v3" />
              <path d="M14 13v3" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome Back</h1>
          <p className="text-sm text-slate-500 mt-1">
            Sign in to <span className="font-semibold text-orange-600">FlavorVault</span>
          </p>
        </div>

        {/* Login error alert */}
        {loginError && (
          <div className="mb-4">
            <Alert variant="error" onDismiss={() => setLoginError('')}>
              {loginError}
            </Alert>
          </div>
        )}

        {/* Login form */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <FormField
            label="Username"
            name="username"
            type="text"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              if (errors.username) {
                setErrors((prev) => {
                  const next = { ...prev };
                  delete next.username;
                  return next;
                });
              }
            }}
            error={errors.username}
            required
            placeholder="Enter your username"
          />

          <FormField
            label="Password"
            name="password"
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) {
                setErrors((prev) => {
                  const next = { ...prev };
                  delete next.password;
                  return next;
                });
              }
            }}
            error={errors.password}
            required
            placeholder="Enter your password"
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={submitting}
            className="w-full mt-2"
          >
            {submitting ? (
              <span className="flex items-center justify-center gap-2">
                <svg
                  className="animate-spin w-5 h-5"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Signing In…
              </span>
            ) : (
              'Sign In'
            )}
          </Button>
        </form>

        {/* Demo credentials hint */}
        <div className="mt-5 flex items-start gap-3 bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm text-blue-800">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="w-5 h-5 text-blue-600 shrink-0 mt-0.5"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
          <p>
            <span className="font-semibold">Demo:</span> username{' '}
            <code className="bg-blue-100 px-1.5 py-0.5 rounded text-xs font-mono">&quot;admin&quot;</code>, password{' '}
            <code className="bg-blue-100 px-1.5 py-0.5 rounded text-xs font-mono">&quot;admin123&quot;</code>
          </p>
        </div>

        {/* Register link */}
        <p className="text-center text-sm text-slate-500 mt-6">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-medium text-orange-600 hover:text-orange-700 transition-colors duration-150"
          >
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
