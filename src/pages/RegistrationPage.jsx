import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import FormField from '../components/ui/FormField.jsx';
import Button from '../components/ui/Button.jsx';
import { useToast } from '../components/ui/Toast.jsx';

/**
 * Email validation regex.
 * @type {RegExp}
 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Username validation regex — alphanumeric, 3-20 characters.
 * @type {RegExp}
 */
const USERNAME_REGEX = /^[a-zA-Z0-9]{3,20}$/;

/**
 * Validates the registration form fields.
 *
 * @param {{ displayName: string, email: string, username: string, password: string, confirmPassword: string }} fields
 * @returns {Object} errors — keyed by field name; empty object means valid.
 */
function validateForm(fields) {
  const errors = {};

  if (!fields.displayName.trim()) {
    errors.displayName = 'Display name is required.';
  }

  if (!fields.email.trim()) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_REGEX.test(fields.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!fields.username.trim()) {
    errors.username = 'Username is required.';
  } else if (!USERNAME_REGEX.test(fields.username.trim())) {
    errors.username = 'Username must be 3-20 alphanumeric characters.';
  }

  if (!fields.password) {
    errors.password = 'Password is required.';
  } else if (fields.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  if (!fields.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (fields.password && fields.confirmPassword !== fields.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

/**
 * RegistrationPage — account creation form for FlavorVault.
 */
function RegistrationPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { addToast } = useToast();

  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  /**
   * Handle input change — update form data and clear field error.
   * @param {React.ChangeEvent<HTMLInputElement>} e
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  /**
   * Handle form submission — validate, call register, handle result.
   * @param {React.FormEvent<HTMLFormElement>} e
   */
  const handleSubmit = (e) => {
    e.preventDefault();

    const validationErrors = validateForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});

    try {
      const result = register({
        displayName: formData.displayName.trim(),
        email: formData.email.trim(),
        username: formData.username.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      });

      if (result.success) {
        addToast('Registration successful!', 'success');
        navigate('/login');
      } else {
        // Map server errors to field-level or general errors
        const serverErrors = result.errors || ['Registration failed.'];
        const fieldErrors = {};
        const generalErrors = [];

        serverErrors.forEach((err) => {
          const lowerErr = err.toLowerCase();
          if (lowerErr.includes('email')) {
            fieldErrors.email = err;
          } else if (lowerErr.includes('username')) {
            fieldErrors.username = err;
          } else if (lowerErr.includes('password')) {
            fieldErrors.password = err;
          } else if (lowerErr.includes('display') || lowerErr.includes('name')) {
            fieldErrors.displayName = err;
          } else {
            generalErrors.push(err);
          }
        });

        if (generalErrors.length > 0) {
          fieldErrors._general = generalErrors.join(' ');
        }

        setErrors(fieldErrors);
      }
    } catch {
      setErrors({ _general: 'An unexpected error occurred. Please try again.' });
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
          <h1 className="text-2xl font-bold text-slate-900">Create Account</h1>
          <p className="text-sm text-slate-500 mt-1">
            Join <span className="font-semibold text-orange-600">FlavorVault</span> and start sharing recipes
          </p>
        </div>

        {/* General error */}
        {errors._general && (
          <div
            role="alert"
            aria-live="assertive"
            className="mb-4 flex items-start gap-3 border border-red-200 bg-red-50 text-red-800 rounded-lg px-4 py-3 text-sm"
          >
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
              className="w-5 h-5 text-red-600 shrink-0 mt-0.5"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
            <p className="flex-1">{errors._general}</p>
          </div>
        )}

        {/* Registration form */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <FormField
            label="Display Name"
            name="displayName"
            type="text"
            value={formData.displayName}
            onChange={handleChange}
            error={errors.displayName}
            required
            placeholder="Your display name"
          />

          <FormField
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
            required
            placeholder="you@example.com"
          />

          <FormField
            label="Username"
            name="username"
            type="text"
            value={formData.username}
            onChange={handleChange}
            error={errors.username}
            required
            placeholder="3-20 alphanumeric characters"
          />

          <FormField
            label="Password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
            required
            placeholder="Minimum 6 characters"
          />

          <FormField
            label="Confirm Password"
            name="confirmPassword"
            type="password"
            value={formData.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            required
            placeholder="Re-enter your password"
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
                Creating Account…
              </span>
            ) : (
              'Create Account'
            )}
          </Button>
        </form>

        {/* Login link */}
        <p className="text-center text-sm text-slate-500 mt-6">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium text-orange-600 hover:text-orange-700 transition-colors duration-150"
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default RegistrationPage;
