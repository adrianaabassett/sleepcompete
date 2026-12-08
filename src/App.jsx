import React, { useState } from 'react';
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

  return (
    <div className="app-container">
      <header>
        <nav className="navbar navbar-expand-lg navbar-dark sleep-navbar px-3">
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

            {authState === AuthState.Authenticated && (
              <div className="d-flex align-items-center">
                <FriendsDropdown friends={friends} setFriends={setFriends} />
              </div>
            )}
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