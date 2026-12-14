import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import compression from 'compression';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { Student } from './models.js';

const { MONGO_URI, JWT_SECRET, ADMIN_USER, ADMIN_PASS, PORT = 5000 } = process.env;
if (!MONGO_URI || !JWT_SECRET) throw new Error('server/.env file banao (.env.example dekho)');

const app = express();
app.use(cors(), compression(), express.json());
const wrap = fn => (req, res, next) => fn(req, res).catch(next);
const cache = new Map();

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (username !== ADMIN_USER || password !== ADMIN_PASS) return res.status(401).json({ message: 'Wrong username or password' });
  res.json({ token: jwt.sign({ username }, JWT_SECRET, { expiresIn: '8h' }) });
});

app.use('/api', (req, res, next) => {
  try {
    jwt.verify(req.headers.authorization?.split(' ')[1], JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Please log in again' });
  }
});

app.get('/api/students', wrap(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const q = String(req.query.q || '').trim();
  const key = JSON.stringify([q.toLowerCase(), page]);
  const hit = cache.get(key);
  if (hit && Date.now() - hit.time < 30000) return res.json(hit.data);

  const safe = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const filter = q ? { $or: [{ nameLower: new RegExp('^' + safe.toLowerCase()) }, { roll: new RegExp('^' + safe) }] } : {};
  const [students, count] = await Promise.all([
    Student.find(filter).sort({ roll: 1 }).skip((page - 1) * 15).limit(15).lean(),
    q ? Student.countDocuments(filter) : Student.estimatedDocumentCount()
  ]);
  const data = { students, count, pages: Math.max(1, Math.ceil(count / 15)) };
  if (cache.size > 200) cache.clear();
  cache.set(key, { time: Date.now(), data });
  res.json(data);
}));

const save = wrap(async (req, res) => {
  const student = req.params.id ? await Student.findById(req.params.id) : new Student();
  if (!student) return res.status(404).json({ message: 'Student not found' });
  const { roll, name, marks } = req.body;
  student.set({ roll, name, marks });
  await student.save();
  cache.clear();
  res.json({ ok: true });
});
app.post('/api/students', save);
app.put('/api/students/:id', save);

app.delete('/api/students/:id', wrap(async (req, res) => {
  await Student.findByIdAndDelete(req.params.id);
  cache.clear();
  res.json({ ok: true });
}));

app.use((err, req, res, next) => {
  res.status(400).json({ message: err.code === 11000 ? 'Roll number already exists' : err.message });
});

await mongoose.connect(MONGO_URI);
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
