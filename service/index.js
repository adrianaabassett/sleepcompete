import express from 'express';
import bcrypt from 'bcryptjs';
import cookieParser from 'cookie-parser';
import * as db from './database.js';

import { WebSocketServer, WebSocket } from 'ws';
const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(express.static('public'));

const authCookieName = 'token';

app.get('/api/quote', async (req, res) => {
  try {
    const response = await fetch('https://api.quotable.io/random');
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.json({ 
      content: 'Sleep is the golden chain that ties health and our bodies together.', 
      author: 'Thomas Dekker' 
    });
  }    
});

app.post('/api/auth/create', async (req, res) => {
  const { userName, password } = req.body;
  
  const existingUser = await db.getUser(userName);
  if (existingUser) {
    return res.status(409).send({ msg: 'User already exists' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await db.createUser(userName, passwordHash);

  setAuthCookie(res, user.token);
  res.send({ userName });
});

app.post('/api/auth/login', async (req, res) => {
  const { userName, password } = req.body;
  const user = await db.getUser(userName);
  
  if (user && (await bcrypt.compare(password, user.passwordHash))) {
    setAuthCookie(res, user.token);
    res.send({ userName: user.userName });
    return;
  }
  res.status(401).send({ msg: 'Unauthorized' });
});

app.delete('/api/auth/logout', (_req, res) => {
  res.clearCookie(authCookieName);
  res.status(204).end();
});

function setAuthCookie(res, token) {
  res.cookie(authCookieName, token, {
    secure: true,
    httpOnly: true,
    sameSite: 'strict',
  });
}

const verifyAuth = async (req, res, next) => {
  const token = req.cookies[authCookieName];
  const user = await db.getUserByToken(token);
  
  if (user) {
    req.userName = user.userName; 
    next();
  } else {
    res.status(401).send({ msg: 'Unauthorized' });
  }
};

app.get('/api/sleep/:userName', verifyAuth, async (req, res) => {
  const userName = req.params.userName;
  if (req.userName !== userName) return res.status(403).send({ msg: 'Forbidden' });
  
  const history = await db.getSleepData(userName);
  res.json(history);
});

app.post('/api/sleep', verifyAuth, async (req, res) => {
  const { weekId, sleepData, day, hours, avgHours } = req.body;

  if (req.userName && weekId && sleepData) {
    await db.addSleepData(req.userName, weekId, sleepData);
    broadcastActivity({
      id: Date.now(),
      userName: req.userName,
      avgHours,
      text: `${req.userName} just logged ${hours ?? ''} hours of sleep${day ? ` for ${day}` : ''}!`,
    });
    res.json({ success: true, weekId, sleepData });
  } else {
    res.status(400).json({ error: 'Invalid payload. Requires weekId and sleepData' });
  }
});

app.use((_req, res) => {
  res.sendFile('index.html', { root: 'public' });
});

app.get('/api/friends', verifyAuth, async (req, res) => {
  const friends = await db.getFriends(req.userName);
  res.json({ friends });
});

app.get('/api/users/search', verifyAuth, async (req, res) => {
  const users = await db.searchUsers(req.query.q || '', req.userName);
  res.json({ users });
});

app.post('/api/friends', verifyAuth, async (req, res) => {
  const { friendName } = req.body;
  if (!friendName) {
    return res.status(400).send({ msg: 'Friend username is required.' });
  }
  try {
    const friends = await db.addFriend(req.userName, friendName.trim());
    res.json({ friends });
  } catch (err) {
    res.status(400).send({ msg: err.message });
  }
});

app.delete('/api/friends/:friendName', verifyAuth, async (req, res) => {
  const friends = await db.removeFriend(req.userName, req.params.friendName);
  res.json({ friends });
});

app.get('/api/leaderboard/:weekId', verifyAuth, async (req, res) => {
  const friends = await db.getFriends(req.userName);
  const allUsers = [req.userName, ...friends];
  const entries = await db.getLeaderboardForUsers(allUsers, req.params.weekId);
  entries.sort((a, b) => b.avgHours - a.avgHours);
  res.json({ entries });
});

const port = process.argv.length > 2 ? process.argv[2] : 4000;

const httpService = app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});

const wss = new WebSocketServer({ server: httpService });

wss.on('connection', (ws) => {
  ws.isAlive = true;
  ws.on('pong', () => {
    ws.isAlive = true;
  });
});

setInterval(() => {
  wss.clients.forEach((client) => {
    if (client.isAlive === false) return client.terminate();
    client.isAlive = false;
    client.ping();
  });
}, 10000);

function broadcastActivity(message) {
  const payload = JSON.stringify(message);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
}

