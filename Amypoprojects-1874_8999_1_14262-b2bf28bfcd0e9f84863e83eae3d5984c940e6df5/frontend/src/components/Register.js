import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] =
    useState('');
  const [currencyPreference, setCurrencyPreference] =
    useState('INR');
  const [error, setError] = useState('');

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {

      /* Remove previous authentication */
      delete axios.defaults.headers.common[
        'Authorization'
      ];

      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('userId');

      const payload = {
        name,
        fullName: name,
        email,
        password,
        currencyPreference,
      };

      let response;

      try {
        response = await axios.post(
          '/api/auth/register',
          payload,
          {
            headers: {
              'Content-Type': 'application/json',
              Authorization: '',
            },
          }
        );
      } catch (err) {

        if (
          err?.response?.status === 404 ||
          err?.response?.status === 403
        ) {
          response = await axios.post(
            'http://localhost:8080/api/auth/register',
            payload,
            {
              headers: {
                'Content-Type': 'application/json',
                Authorization: '',
              },
            }
          );
        } else {
          throw err;
        }
      }

      if (
        response &&
        (
          response.status === 200 ||
          response.status === 201
        )
      ) {
        navigate('/login');
      }

    } catch (err) {
      setError(
        'Registration failed. Please try again.'
      );
    }
  };

  return (
    <main className="auth-page register-auth-page">

      <section className="auth-frame register-frame">

        {/* =================================================
            LEFT — REGISTER IMAGE
            ================================================= */}

        <div className="auth-image-panel register-image-panel">

          <div className="auth-image-overlay"></div>

          <div className="auth-visual-content">

            <span className="auth-badge">
              BEGIN YOUR JOURNEY
            </span>

            <h1>
              Build better
              <br />
              <em>financial habits.</em>
            </h1>

            <p>
              Create your SpendWise account and
              transform everyday spending into a
              clearer, smarter financial picture.
            </p>

            <div className="visual-mini-grid">

              <span>
                Predict
              </span>

              <span>
                Budget
              </span>

              <span>
                Grow
              </span>

            </div>

          </div>

        </div>


        {/* =================================================
            RIGHT — REGISTER FORM
            ================================================= */}

        <div className="auth-form-panel register-form-panel">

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
              GET STARTED
            </span>

            <h1 className="auth-heading">
              Create your account
            </h1>

            <p className="auth-subtitle">
              Set up your personal financial workspace.
            </p>


            {/* FORM */}

            <form
              onSubmit={handleSubmit}
              className="register-form"
            >

              {/* FULL NAME */}

              <div className="auth-field">

                <label htmlFor="name">
                  FULL NAME
                </label>

                <input
                  id="name"
                  type="text"
                  placeholder="e.g. John Doe"
                  value={name}
                  onChange={(e) =>
                    setName(e.target.value)
                  }
                  required
                />

              </div>


              {/* EMAIL */}

              <div className="auth-field">

                <label htmlFor="register-email">
                  EMAIL
                </label>

                <input
                  id="register-email"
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

                <label htmlFor="register-password">
                  PASSWORD
                </label>

                <input
                  id="register-password"
                  type="password"
                  placeholder="Create a secure password"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  autoComplete="new-password"
                  required
                />

              </div>


              {/* CONFIRM PASSWORD */}

              <div className="auth-field">

                <label htmlFor="confirmPassword">
                  CONFIRM PASSWORD
                </label>

                <input
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) =>
                    setConfirmPassword(e.target.value)
                  }
                  autoComplete="new-password"
                  required
                />

              </div>


              {/* CURRENCY */}

              <div className="auth-field">

                <label htmlFor="currencyPreference">
                  CURRENCY
                </label>

                <select
                  id="currencyPreference"
                  value={currencyPreference}
                  onChange={(e) =>
                    setCurrencyPreference(
                      e.target.value
                    )
                  }
                >
                  <option value="INR">
                    INR (₹)
                  </option>

                  <option value="USD">
                    USD ($)
                  </option>

                  <option value="EUR">
                    EUR (€)
                  </option>
                </select>

              </div>


              {/* CREATE ACCOUNT */}

              <button
                type="submit"
                className="auth-submit"
              >
                Create Account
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


              {/* LOGIN */}

              <p className="auth-bottom-text">
                Already have an account?{' '}

                <a href="/login">
                  Sign in
                </a>
              </p>

            </form>

          </div>

        </div>

      </section>

    </main>
  );
}

export default Register;