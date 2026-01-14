// src/models/asignacion_model.js
import mongoose from 'mongoose';

const asignacionSchema = new mongoose.Schema({
  estudianteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  examenId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam',
    required: true,
  },
  fechaAsignacion: {
    type: Date,
    default: Date.now,
  },
});

export const Asignacion = mongoose.model('Asignacion', asignacionSchema);
