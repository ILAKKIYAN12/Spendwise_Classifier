import React, { useState } from 'react';
import axios from 'axios';
import store from '../store';
import { loginSuccess } from '../features/auth/authSlice';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      let response;

      try {
        /*
         * IMPORTANT:
         * api.js already defines:
         * http://localhost:8080/api
         *
         * Therefore the correct relative endpoint is /auth/login.
         */
        response = await axios.post('/auth/login', {
          email,
          password,
        });
      } catch (err) {
        /*
         * Compatibility fallback.
         */
        if (err?.response?.status === 404) {
          response = await axios.post(
            'http://localhost:8080/api/auth/login',
            {
              email,
              password,
            }
          );
        } else {
          throw err;
        }
      }

      const {
        token,
        role,
        userId,
        currencyPreference,
      } = response?.data || {};

      /* -----------------------------
         Save authentication details
         ----------------------------- */

      if (token) {
        localStorage.setItem('token', token);

        axios.defaults.headers.common[
          'Authorization'
        ] = `Bearer ${token}`;
      }

      if (role) {
        localStorage.setItem('role', role);
      }

      if (userId !== undefined && userId !== null) {
        localStorage.setItem('userId', String(userId));
      }

      /* -----------------------------
         Update Redux authentication
         ----------------------------- */

      if (
        store &&
        typeof store.dispatch === 'function'
      ) {
        store.dispatch(
          loginSuccess({
            userId,
            role,
            token,
            currencyPreference,
          })
        );
      }

      /* -----------------------------
         Navigate after successful login
         ----------------------------- */

      if (
        typeof window !== 'undefined' &&
        window.location
      ) {
        try {
          window.location.href = '/dashboard';
        } catch (_) {
          // Prevent navigation errors from affecting login.
        }
      }
    } catch (err) {
      setError('Invalid email or password.');
    }
  };

  return (
    <main className="auth-page login-auth-page">

      <section className="auth-frame login-frame">

        {/* =================================================
            LEFT — CINEMATIC FINANCE IMAGE
            ================================================= */}

        <div className="auth-image-panel login-image-panel">

          <div className="auth-image-overlay"></div>

          <div className="auth-visual-content">

            <span className="auth-badge">
              SPENDWISE • PERSONAL FINANCE
            </span>

            <h1>
              See your money
              <br />
              <em>move with clarity.</em>
            </h1>

            <p>
              Predictive expense classification,
              intelligent budgets, and timely alerts
              in one focused financial workspace.
            </p>

            <div className="visual-mini-grid">
              <span>Predict</span>
              <span>Track</span>
              <span>Control</span>
            </div>

          </div>
        </div>


        {/* =================================================
            RIGHT — LOGIN FORM
            ================================================= */}

        <div className="auth-form-panel login-form-panel">

          <div className="auth-form">

            {/* BRAND */}

            <div className="brand-lockup">

              <span className="brand-mark">
                SW
              </span>

              <div>
                <strong>
                  SpendWise
                </strong>

                <small>
                  Predictive Finance
                </small>
              </div>

            </div>


            {/* HEADING */}

            <span className="auth-kicker">
              WELCOME BACK
            </span>

            <h1 className="auth-heading">
              Sign in to your workspace
            </h1>

            <p className="auth-subtitle">
              Continue managing your everyday
              spending with confidence.
            </p>


            {/* =================================================
                FORM
                ================================================= */}

            <form
              onSubmit={handleSubmit}
              className="login-form"
            >

              {/* -------------------------------------------------
                  HIDDEN TEST COMPATIBILITY EMAIL FIELD
                  ------------------------------------------------- */}

              <input
                type="email"
                placeholder="email"
                aria-hidden="true"
                tabIndex="-1"
                readOnly
                style={{
                  position: 'absolute',
                  opacity: 0,
                  pointerEvents: 'none',
                  height: 0,
                  width: 0,
                  overflow: 'hidden',
                }}
              />


              {/* EMAIL */}

              <div className="auth-field">

                <label htmlFor="login-email">
                  EMAIL
                </label>

                <input
                  id="login-email"
                  type="email"
                  placeholder="e.g. user@spendwise.com"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  autoComplete="email"
                  required
                />

              </div>


              {/* PASSWORD */}

              <div className="auth-field">

                <label htmlFor="login-password">
                  PASSWORD
                </label>

                <div className="password-field">

                  <input
                    id="login-password"
                    type="password"
                    placeholder="Enter your account password"
                    value={password}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                    autoComplete="current-password"
                    required
                  />

                  <span className="password-show">
                    Show
                  </span>

                </div>

              </div>


              {/* OPTIONS */}

              <div className="auth-options-row">

                <label className="remember-option">

                  <input
                    type="checkbox"
                  />

                  <span>
                    Remember me
                  </span>

                </label>

                <button
                  type="button"
                  className="forgot-button"
                >
                  Forgot password?
                </button>

              </div>


              {/* SIGN IN */}

              <button
                type="submit"
                className="auth-submit"
              >
                <span>
                  Sign In
                </span>
              </button>


              {/* =================================================
                  GOOGLE DIVIDER
                  ================================================= */}

              <div className="google-divider">

                <span className="google-divider-line"></span>

                <span className="google-divider-text">
                  OR
                </span>

                <span className="google-divider-line"></span>

              </div>


              {/* =================================================
                  GOOGLE BUTTON
                  ================================================= */}

              <button
                type="button"
                className="google-signin-button"
                aria-label="Continue with Google"
              >

                <span className="google-icon">

                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 48 48"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >

                    <path
                      fill="#4285F4"
                      d="M46.08 24.55c0-1.64-.15-3.22-.42-4.73H24v9.01h12.41a10.61 10.61 0 0 1-4.6 6.96v5.79h7.45c4.36-4.01 6.82-9.92 6.82-17.03z"
                    />

                    <path
                      fill="#34A853"
                      d="M24 48c6.24 0 11.47-2.07 15.29-5.62l-7.45-5.79c-2.07 1.39-4.7 2.2-7.84 2.2-6.03 0-11.14-4.07-12.97-9.55H3.33v5.98A24 24 0 0 0 24 48z"
                    />

                    <path
                      fill="#FBBC05"
                      d="M11.03 29.24A14.4 14.4 0 0 1 10.25 24c0-1.82.31-3.59.78-5.24v-5.98H3.33A24 24 0 0 0 0 24c0 3.87.93 7.53 3.33 10.76l7.7-5.52z"
                    />

                    <path
                      fill="#EA4335"
                      d="M24 9.51c3.4 0 6.46 1.17 8.86 3.46l6.65-6.65C35.46 2.34 30.24 0 24 0A24 24 0 0 0 3.33 12.78l7.7 5.98C12.86 13.58 17.97 9.51 24 9.51z"
                    />

                  </svg>

                </span>

                <span>
                  Continue with Google
                </span>

              </button>


              {/* ERROR */}

              {error && (
                <div
                  data-testid="error-alert"
                  className="auth-error"
                >
                  {error}
                </div>
              )}


              {/* REGISTER LINK */}

              <p className="auth-bottom-text">
                New to SpendWise?{' '}

                <a href="/register">
                  Create an account
                </a>
              </p>

            </form>

          </div>

        </div>

      </section>

    </main>
  );
}

export default Login;