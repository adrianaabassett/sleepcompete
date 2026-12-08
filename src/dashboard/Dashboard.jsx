import React, { useState, useEffect, useRef } from 'react';

export default function Dashboard({ friends = [] }) {
  const [sleepData, setSleepData] = useState({
    Mon: 8.0, Tue: 8.0, Wed: 8.0, Thu: 8.0, Fri: 8.0, Sat: 8.0, Sun: 8.0,
  });

  const [history, setHistory] = useState([]);
  const [selectedWeek, setSelectedWeek] = useState('Week 1');
  const selectedWeekRef = useRef(selectedWeek);
  selectedWeekRef.current = selectedWeek;

  const socketRef = useRef(null);

  const [selectedDay, setSelectedDay] = useState('Mon');
  const [inputHours, setInputHours] = useState(8.0);
  const [errorMsg, setErrorMsg] = useState('');

  const [dailyQuote, setDailyQuote] = useState({ text: 'Loading...', author: '' });

  const [friendActivity, setFriendActivity] = useState([]);
  const [leaderboardEntries, setLeaderboardEntries] = useState([]);
  const [wsConnected, setWsConnected] = useState(false);

  const MAX_HOURS = 12;
  const TARGET_HOURS = 8.0;

  const userName = localStorage.getItem('userName') || 'Guest';

  const fetchLeaderboard = async (week) => {
    try {
      const res = await fetch(`/api/leaderboard/${encodeURIComponent(week)}`, {
        credentials: 'include',
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.entries)) {
          setLeaderboardEntries(data.entries);
        }
      }
    } catch {}
  };

  useEffect(() => {
    const protocol = window.location.protocol === 'http:' ? 'ws' : 'wss';
    const port = window.location.port ? `:${window.location.port}` : '';
    const socket = new WebSocket(`${protocol}://${window.location.hostname}${port}/ws`);
    socketRef.current = socket;

    socket.onopen = () => {
      setWsConnected(true);
    };

    socket.onclose = () => {
      setWsConnected(false);
    };

    socket.onmessage = async (event) => {
      try {
        const raw = typeof event.data === 'string' ? event.data : await event.data.text();
        const activity = JSON.parse(raw);
        setFriendActivity((prev) => [activity, ...prev].slice(0, 20));
        fetchLeaderboard(selectedWeekRef.current);
      } catch (err) {
        console.error('Failed to parse WebSocket message:', err);
      }
    };

    return () => {
      socket.close();
    };
  }, []);

  useEffect(() => {
    fetch('https://quote.cs260.click')
      .then((res) => res.json())
      .then((data) => setDailyQuote({ text: data.quote, author: data.author }))
      .catch(() => setDailyQuote({ text: 'Sleep is the best meditation.', author: 'Dalai Lama' }));
  }, []);

  useEffect(() => {
    fetch(`/api/sleep/${userName}`, { credentials: 'include' })
      .then(async (res) => {
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          setErrorMsg(errData.msg || 'Session expired. Please log in again to load saved sleep.');
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          setHistory(data);
        }
      })
      .catch((err) => console.error('Error fetching sleep data:', err));
  }, [userName]);

  useEffect(() => {
    const currentWeek = history.find((w) => w.weekId === selectedWeek);
    if (currentWeek && currentWeek.sleepData) {
      setSleepData(currentWeek.sleepData);
    } else {
      setSleepData({ Mon: 8.0, Tue: 8.0, Wed: 8.0, Thu: 8.0, Fri: 8.0, Sat: 8.0, Sun: 8.0 });
    }
  }, [selectedWeek, history]);

  useEffect(() => {
    fetchLeaderboard(selectedWeek);
  }, [selectedWeek, friends, history]);

  const days = Object.keys(sleepData);
  const totalHours = days.reduce((sum, day) => sum + Number(sleepData[day] || 0), 0);
  const avgHours = (totalHours / days.length).toFixed(1);
  const daysGoalMet = days.filter((day) => Number(sleepData[day] || 0) >= TARGET_HOURS).length;

  useEffect(() => {
    setInputHours(Number(sleepData[selectedDay] || 8.0));
  }, [selectedDay, sleepData]);

  const handleSleepSubmit = async (e) => {
    e.preventDefault();
    const hours = parseFloat(inputHours);
    if (!isNaN(hours) && hours >= 0 && hours <= MAX_HOURS) {
      const updatedSleepData = { ...sleepData, [selectedDay]: hours };
      const updatedTotal = Object.values(updatedSleepData).reduce((sum, val) => sum + Number(val || 0), 0);
      const updatedAvg = (updatedTotal / days.length).toFixed(1);

      setSleepData(updatedSleepData);
      setErrorMsg('');

      setHistory((prev) => {
        const existing = prev.find((w) => w.weekId === selectedWeek);
        if (existing) {
          return prev.map((w) => (w.weekId === selectedWeek ? { ...w, sleepData: updatedSleepData } : w));
        }
        return [...prev, { weekId: selectedWeek, sleepData: updatedSleepData }];
      });

      try {
        const response = await fetch('/api/sleep', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            userName,
            weekId: selectedWeek,
            sleepData: updatedSleepData,
            day: selectedDay,
            hours,
            avgHours: updatedAvg,
          }),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          setErrorMsg(errData.msg || errData.error || 'Failed to save: Please log in again.');
        } else {
          if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
            socketRef.current.send(
              JSON.stringify({
                id: Date.now(),
                userName,
                avgHours: updatedAvg,
                text: `${userName} just logged ${hours} hours of sleep for ${selectedDay}!`,
              })
            );
          }
          fetchLeaderboard(selectedWeek);
        }
      } catch (err) {
        setErrorMsg('Failed to save to database. Please try again.');
      }
    } else {
      setErrorMsg(`Invalid input. Please enter a number between 0 and ${MAX_HOURS} hours.`);
    }
  };

  const displayedLeaderboard =
    leaderboardEntries.length > 0
      ? leaderboardEntries
      : [{ userName, avgHours: Number(avgHours), hasLogged: true }];

  return (
    <div className="dashboard-view">
      <header className="text-center pb-3 mb-4 border-bottom">
        <h2 className="h2">SleepCompete Dashboard</h2>
        <p className="text-secondary mb-0">
          Welcome back, <strong className="text-light">{userName}</strong>!
        </p>
      </header>

      <section className="mb-4">
        <div className="card bg-dark border-secondary p-3 text-center">
          <p className="mb-1 fst-italic">"{dailyQuote.text}"</p>
          <small className="text-warning">— {dailyQuote.author}</small>
        </div>
      </section>

      <section className="mb-5">
        <h2 className="text-center h4 mb-3">Dynamic Leaderboard (Weekly Sleep Averages)</h2>
        <div className="table-container rounded overflow-hidden">
          <table className="table table-dark table-hover align-middle mb-0">
            <thead>
              <tr>
                <th scope="col">Rank</th>
                <th scope="col">User</th>
                <th scope="col">Average Sleep (Hours)</th>
              </tr>
            </thead>
            <tbody>
              {displayedLeaderboard.map((entry, index) => (
                <tr key={entry.userName}>
                  <td>{index + 1}</td>
                  <td>{entry.userName === userName ? `${entry.userName} (You)` : entry.userName}</td>
                  <td>{entry.hasLogged ? Number(entry.avgHours).toFixed(1) : 'No logs yet'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card-style rounded p-4 mb-5">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <h2 className="h4 mb-0">Weekly Sleep Log</h2>

          <select
            className="form-select bg-dark text-light border-secondary w-auto"
            value={selectedWeek}
            onChange={(e) => setSelectedWeek(e.target.value)}
          >
            <option value="Week 1">Week 1</option>
            <option value="Week 2">Week 2</option>
            <option value="Week 3">Week 3</option>
            <option value="Week 4">Week 4</option>
          </select>
        </div>
        <p className="small text-secondary mb-4">
          Click any day bar or use the form below to update your sleep hours.
        </p>

        <div className="sleep-chart-container d-flex justify-content-around align-items-end p-3 mb-4">
          {days.map((day) => {
            const hours = Number(sleepData[day] || 0);
            const heightPercent = Math.min((hours / MAX_HOURS) * 100, 100);
            const isGoalMet = hours >= TARGET_HOURS;
            const isSelected = day === selectedDay;

            return (
              <div
                key={day}
                className={`chart-col text-center ${isSelected ? 'selected' : ''} ${isGoalMet ? 'goal-met' : ''}`}
                onClick={() => setSelectedDay(day)}
              >
                <div className="bar-value small mb-1">{hours}h</div>
                <div className="bar-track mx-auto">
                  <div className="bar-fill" style={{ height: `${heightPercent}%` }}></div>
                </div>
                <div className="day-label small mt-2">{day}</div>
              </div>
            );
          })}
        </div>

        <div className="row g-2 text-center mb-4">
          <div className="col-4">
            <div className="p-2 rounded border border-secondary bg-dark">
              <div className="text-secondary small">Total Slept</div>
              <div className="fs-6 fw-bold text-light">{totalHours.toFixed(1)} hrs</div>
            </div>
          </div>
          <div className="col-4">
            <div className="p-2 rounded border border-secondary bg-dark">
              <div className="text-secondary small">Nightly Avg</div>
              <div className="fs-6 fw-bold text-warning">{avgHours} hrs</div>
            </div>
          </div>
          <div className="col-4">
            <div className="p-2 rounded border border-secondary bg-dark">
              <div className="text-secondary small">Goal Met</div>
              <div className="fs-6 fw-bold text-success">{daysGoalMet} / 7 Days</div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSleepSubmit} className="card p-3 bg-dark border-secondary">
          <h3 className="h6 mb-3 text-light">Update Day's Hours</h3>
          <div className="row g-2 align-items-end">
            <div className="col-md-5">
              <label htmlFor="daySelect" className="form-label text-secondary small mb-1">
                Day
              </label>
              <select
                id="daySelect"
                className="form-select bg-dark text-light border-secondary"
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value)}
              >
                <option value="Mon">Monday</option>
                <option value="Tue">Tuesday</option>
                <option value="Wed">Wednesday</option>
                <option value="Thu">Thursday</option>
                <option value="Fri">Friday</option>
                <option value="Sat">Saturday</option>
                <option value="Sun">Sunday</option>
              </select>
            </div>
            <div className="col-md-4">
              <label htmlFor="hoursInput" className="form-label text-secondary small mb-1">
                Hours Slept (0-12)
              </label>
              <input
                type="number"
                id="hoursInput"
                min="0"
                max="12"
                step="0.5"
                className="form-control bg-dark text-light border-secondary"
                value={inputHours}
                onChange={(e) => setInputHours(e.target.value)}
                required
              />
            </div>
            <div className="col-md-3">
              <button type="submit" className="btn btn-warning w-100 fw-bold">
                Save Hours
              </button>
            </div>
          </div>
          {errorMsg && <div className="text-danger small mt-2">{errorMsg}</div>}
        </form>
      </section>

      <section className="mb-5">
        <div className="d-flex justify-content-center align-items-center gap-2 mb-3">
          <h2 className="h4 mb-0">Live Friend Activity</h2>
          <span className={`badge ${wsConnected ? 'bg-success' : 'bg-secondary'}`}>
            {wsConnected ? 'Live' : 'Connecting...'}
          </span>
        </div>
        <div className="card-style rounded p-3 bg-dark border border-secondary">
          {friendActivity.length === 0 ? (
            <p className="text-secondary small mb-0">
              No live activity yet. Save sleep hours in another tab or account to see real-time updates here.
            </p>
          ) : (
            friendActivity.map((activity) => (
              <p key={activity.id} className="mb-1">
                <em>
                  <strong style={{ color: 'var(--accent-color)' }}>[Live]</strong> {activity.text}
                </em>
              </p>
            ))
          )}
        </div>
      </section>
    </div>
  );
}