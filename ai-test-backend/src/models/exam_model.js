// src/models/exam_model.js
import mongoose from 'mongoose';

const examSchema = new mongoose.Schema({
  name: { type: String, required: true },
  questions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question',required: true }],
  createdAt: { type: Date, default: Date.now },
});

export const Exam = mongoose.model('Exam', examSchema);
