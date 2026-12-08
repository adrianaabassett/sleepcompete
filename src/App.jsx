import React, { useState, useEffect } from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import Home from './home/Home';
import { Login } from './login/Login';
import Dashboard from './dashboard/Dashboard';
import FriendsDropdown from './components/FriendsDropdown';
import { AuthState } from './login/authState';
import './styles.css';

export default function App() {
  const [userName, setUserName] = useState(localStorage.getItem('userName') || '');
  const [authState, setAuthState] = useState(
    userName ? AuthState.Authenticated : AuthState.Unauthenticated
  );
  const [friends, setFriends] = useState([]);
  const [theme, setTheme] = useState(localStorage.getItem('sleepTheme') || 'midnight');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('sleepTheme', theme);
  }, [theme]);

  return (
    <div className="app-container" data-theme={theme}>
      <header>
        <nav className="navbar navbar-expand-lg sleep-navbar px-3">
          <div className="container-fluid">
            <NavLink className="navbar-brand fw-bold" to="/">
              SleepCompete
            </NavLink>
            <div className="navbar-nav me-auto gap-2">
              <NavLink className="nav-link" to="/">
                Home
              </NavLink>
              <NavLink className="nav-link" to="/login">
                Login
              </NavLink>
              <NavLink className="nav-link" to="/dashboard">
                Dashboard
              </NavLink>
            </div>

            <div className="d-flex flex-wrap align-items-center gap-2 mt-2 mt-lg-0">
              <div className="btn-group btn-group-sm theme-switcher" role="group" aria-label="Color theme">
                <button
                  type="button"
                  className={`btn theme-btn ${theme === 'midnight' ? 'active' : ''}`}
                  onClick={() => setTheme('midnight')}
                >
                  Midnight
                </button>
                <button
                  type="button"
                  className={`btn theme-btn ${theme === 'night' ? 'active' : ''}`}
                  onClick={() => setTheme('night')}
                >
                  Night Light
                </button>
                <button
                  type="button"
                  className={`btn theme-btn ${theme === 'light' ? 'active' : ''}`}
                  onClick={() => setTheme('light')}
                >
                  High Contrast
                </button>
              </div>

              {authState === AuthState.Authenticated && (
                <FriendsDropdown friends={friends} setFriends={setFriends} />
              )}
            </div>
          </div>
        </nav>
      </header>

      <main className="container my-4">
        <Routes>
          <Route
            path="/"
            element={<Home userName={userName} authState={authState} friends={friends} />}
          />
          <Route
            path="/login"
            element={
              <Login
                userName={userName}
                authState={authState}
                onAuthChange={(updatedUserName, updatedAuthState) => {
                  setUserName(updatedUserName);
                  setAuthState(updatedAuthState);
                  if (updatedAuthState === AuthState.Unauthenticated) {
                    setFriends([]);
                  }
                }}
              />
            }
          />
          <Route
            path="/dashboard"
            element={<Dashboard userName={userName} friends={friends} />}
          />
          <Route path="*" element={<h2>404: Page Not Found</h2>} />
        </Routes>
      </main>

      <footer className="footer text-center py-3 border-top">
        <div className="container">
          <span>
            Author: <strong>Adriana Bassett</strong>
          </span>{' '}
          |
          <a
            href="https://github.com/adrianaabassett/sleepcompete"
            target="_blank"
            rel="noopener noreferrer"
            className="ms-2"
          >
            GitHub Repository
          </a>
        </div>
      </footer>
    </div>
  );
}