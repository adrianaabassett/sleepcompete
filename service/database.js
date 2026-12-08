import { MongoClient } from 'mongodb';
import { randomUUID } from 'crypto';
import config from './dbConfig.json' with { type: 'json' };

const url = `mongodb+srv://${config.userName}:${config.password}@${config.hostname}`;
const client = new MongoClient(url);
const db = client.db('sleepcompete');
const userCollection = db.collection('users');
const sleepCollection = db.collection('sleep');

(async function testConnection() {
  await client.connect();
  await db.command({ ping: 1 });
  console.log('Connected to MongoDB successfully');
})().catch((ex) => {
  console.log(`Unable to connect to database with ${url} because ${ex.message}`);
  process.exit(1);
});

export async function getUser(userName) {
  return await userCollection.findOne({ userName: userName });
}

export async function getUserByToken(token) {
  return await userCollection.findOne({ token: token });
}

export async function createUser(userName, passwordHash) {
  const user = {
    userName: userName,
    passwordHash: passwordHash,
    token: randomUUID(),
    friends: [],
  };
  await userCollection.insertOne(user);
  return user;
}

export async function addSleepData(userName, weekId, sleepData) {
  await sleepCollection.updateOne(
    { userName: userName, weekId: weekId },
    { $set: { sleepData: sleepData, lastUpdated: new Date() } },
    { upsert: true }
  );
}

export async function getSleepData(userName) {
  const cursor = sleepCollection
    .find({ userName: userName })
    .sort({ lastUpdated: -1 })
    .limit(4);
  return await cursor.toArray();
}

export async function getFriends(userName) {
  const user = await userCollection.findOne({ userName });
  return user?.friends || [];
}

export async function addFriend(userName, friendName) {
  if (userName === friendName) {
    throw new Error('You cannot add yourself as a friend.');
  }
  const friendUser = await userCollection.findOne({ userName: friendName });
  if (!friendUser) {
    throw new Error(`User "${friendName}" does not exist.`);
  }
  await userCollection.updateOne(
    { userName },
    { $addToSet: { friends: friendName } }
  );
  return getFriends(userName);
}

export async function removeFriend(userName, friendName) {
  await userCollection.updateOne(
    { userName },
    { $pull: { friends: friendName } }
  );
  return getFriends(userName);
}

export async function searchUsers(query, currentUserName) {
  if (!query || !query.trim()) return [];
  const escaped = query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const users = await userCollection
    .find({
      $and: [
        { userName: { $regex: escaped, $options: 'i' } },
        { userName: { $ne: currentUserName } },
      ],
    })
    .limit(5)
    .toArray();
  return users.map((u) => u.userName).filter(Boolean);
}

export async function getLeaderboardForUsers(userNames, weekId) {
  const records = await sleepCollection
    .find({ userName: { $in: userNames }, weekId })
    .toArray();

  return userNames.map((name) => {
    const record = records.find((r) => r.userName === name);
    if (!record || !record.sleepData) {
      return { userName: name, avgHours: 0.0, hasLogged: false };
    }
    const values = Object.values(record.sleepData).map((v) => Number(v || 0));
    const total = values.reduce((sum, val) => sum + val, 0);
    const avg = values.length > 0 ? total / values.length : 0;
    return { userName: name, avgHours: Number(avg.toFixed(1)), hasLogged: true };
  });
}