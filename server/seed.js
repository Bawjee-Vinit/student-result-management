import 'dotenv/config';
import mongoose from 'mongoose';
import { Student, subjects, calculate } from './models.js';

const names = ['Amit', 'Priya', 'Rahul', 'Neha', 'Vinit', 'Pooja', 'Karan', 'Riya'];
await mongoose.connect(process.env.MONGO_URI);
await Student.deleteMany();
await Student.init();
await Student.insertMany(Array.from({ length: 10000 }, (_, i) => {
  const name = `${names[i % 8]} ${i + 1}`;
  const marks = Object.fromEntries(subjects.map((s, j) => [s, 30 + ((i * 17 + j * 23) % 71)]));
  return { roll: `MCA${String(i + 1).padStart(5, '0')}`, name, nameLower: name.toLowerCase(), marks, ...calculate(marks) };
}));
console.log('10000 students added');
await mongoose.disconnect();
