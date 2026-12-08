import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthState } from '../login/authState';

export default function Home({ userName, authState, friends = [] }) {
  const navigate = useNavigate();
  const isAuthenticated = authState === AuthState.Authenticated;
  const [squadStandings, setSquadStandings] = useState([]);
  const [loadingSquad, setLoadingSquad] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setSquadStandings([]);
      return;
    }

    setLoadingSquad(true);
    fetch('/api/leaderboard/Week%201', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.entries)) {
          setSquadStandings(data.entries);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingSquad(false));
  }, [isAuthenticated, friends]);

  const leader = squadStandings.find((entry) => entry.hasLogged);

  return (
    <div className="home-view py-2">
      {/* Hero Banner */}
      <section className="card-style rounded p-4 p-md-5 mb-4 text-center shadow">
        <span className="badge bg-warning text-dark fw-bold mb-3 px-3 py-2">
          Rest Better Together
        </span>
        <h1 className="display-5 fw-bold text-light mb-3">
          Turn Healthy Sleep Into a Friendly Competition
        </h1>
        <p className="lead text-light-muted mx-auto mb-4" style={{ maxWidth: '640px' }}>
          Track your nightly hours, build your friend squad from the header menu, and see live
          sleep updates stream in real time.
        </p>

        <div className="d-flex flex-wrap justify-content-center gap-3">
          {isAuthenticated ? (
            <button
              type="button"
              className="btn btn-warning btn-lg fw-bold px-4"
              onClick={() => navigate('/dashboard')}
            >
              Open My Dashboard
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-warning btn-lg fw-bold px-4"
              onClick={() => navigate('/login')}
            >
              Log In or Create Account
            </button>
          )}

          <a
            href="https://github.com/adrianaabassett/sleepcompete"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline-light btn-lg px-4"
          >
            View Source on GitHub
          </a>
        </div>
      </section>

      {/* Logged-In Friend Squad Section */}
      {isAuthenticated && (
        <section className="mb-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
            <div>
              <h2 className="h4 mb-0 text-light">Your Sleep Squad (Week 1)</h2>
              <small className="text-light-muted">
                Competing with {friends.length} {friends.length === 1 ? 'friend' : 'friends'}
              </small>
            </div>

            {leader && (
              <div className="px-3 py-2 rounded border border-warning bg-dark text-warning small fw-semibold">
                Current Leader: {leader.userName === userName ? `${leader.userName} (You)` : leader.userName} —{' '}
                {Number(leader.avgHours).toFixed(1)} hrs/night
              </div>
            )}
          </div>

          {friends.length === 0 && (
            <div className="alert alert-dark border-warning text-light mb-3">
              <strong>Your friends list is empty!</strong> Click{' '}
              <span className="text-warning fw-bold">Friends (0)</span> in the top-right navigation
              bar to search for usernames and add competitors to your leaderboard.
            </div>
          )}

          {loadingSquad ? (
            <p className="text-light-muted">Loading squad standings...</p>
          ) : (
            <div className="row g-3">
              {squadStandings.map((member, index) => {
                const isMe = member.userName === userName;
                const avg = Number(member.avgHours || 0);
                const hitGoal = member.hasLogged && avg >= 8.0;

                return (
                  <div key={member.userName} className="col-md-4">
                    <div
                      className={`card-style rounded p-3 h-100 d-flex flex-column justify-content-between ${
                        index === 0 && member.hasLogged ? 'border-warning' : ''
                      }`}
                    >
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <div>
                          <span className="badge bg-secondary me-2">#{index + 1}</span>
                          <strong className="text-light fs-5">
                            {isMe ? `${member.userName} (You)` : member.userName}
                          </strong>
                        </div>
                        {member.hasLogged ? (
                          <span className={`badge ${hitGoal ? 'bg-success' : 'bg-warning text-dark'}`}>
                            {hitGoal ? '8h+ Goal Met' : 'Building Streak'}
                          </span>
                        ) : (
                          <span className="badge bg-dark border border-secondary text-light-muted">
                            No Logs Yet
                          </span>
                        )}
                      </div>

                      <div className="mt-2 pt-2 border-top border-secondary d-flex justify-content-between align-items-center">
                        <span className="text-light-muted small">Week 1 Nightly Avg</span>
                        <span className="fs-5 fw-bold text-warning">
                          {member.hasLogged ? `${avg.toFixed(1)} hrs` : '—'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* How It Works Cards */}
      <section className="row g-3 mt-2">
        <div className="col-md-4">
          <div className="card-style rounded p-4 h-100">
            <h3 className="h5 text-warning mb-2">1. Log Weekly Sleep</h3>
            <p className="text-light-muted small mb-0">
              Record your hours for each night across Weeks 1–4 and track how often you hit the 8-hour
              healthy sleep target.
            </p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card-style rounded p-4 h-100">
            <h3 className="h5 text-warning mb-2">2. Manage Your Squad</h3>
            <p className="text-light-muted small mb-0">
              Use the Friends dropdown in the header to look up other SleepCompete users, add them to
              your list, and compare weekly averages.
            </p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card-style rounded p-4 h-100">
            <h3 className="h5 text-warning mb-2">3. Real-Time Updates</h3>
            <p className="text-light-muted small mb-0">
              Powered by WebSockets, your dashboard activity feed and leaderboard refresh live the
              moment a friend saves new sleep hours.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}