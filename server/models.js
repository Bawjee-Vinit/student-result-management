import mongoose from 'mongoose';
export const subjects = ['java', 'python', 'dbms', 'networks', 'web'];
const mark = { type: Number, required: true, min: 0, max: 100 };

const schema = new mongoose.Schema({
  roll: { type: String, required: true, unique: true, trim: true }, // unique = indexed
  name: { type: String, required: true, trim: true },
  nameLower: { type: String, index: true },
  marks: Object.fromEntries(subjects.map(s => [s, mark])),
  percentage: Number,
  grade: String
});

export function calculate(marks) {
  const values = subjects.map(s => Number(marks[s]));
  const percentage = values.reduce((a, b) => a + b, 0) / values.length;
  const grade = values.some(v => v < 35) ? 'Fail'
    : percentage >= 75 ? 'A' : percentage >= 60 ? 'B' : percentage >= 50 ? 'C' : 'D';
  return { percentage, grade };
}

// Calculated once on save, not on every read
schema.pre('validate', function () {
  this.nameLower = this.name?.toLowerCase();
  Object.assign(this, calculate(this.marks));
});

export const Student = mongoose.model('Student', schema);
