import mongoose from 'mongoose';

const { Schema } = mongoose;

/**
 * Subdocumento por respuesta del alumno.
 */
const respuestaSchema = new Schema({
  preguntaId: { type: Schema.Types.ObjectId, ref: 'Question', required: true },

  // Tipo de la pregunta (persistimos el tipo para revisión)
  tipo: { type: String, enum: ['opcion', 'respuesta_corta', 'abierta'], required: false },

  // Opción múltiple
  respuestaSeleccionada: { type: String },  
  respuestaCorrecta:    { type: String },    

  // Corta / Abierta
  respuestaTexto: { type: String },

  // Resultado de corrección
  esCorrecta: { type: Boolean },              // puede quedar undefined en 'abierta' hasta revisión
  needsManualReview: { type: Boolean, default: false },
  feedback: { type: String }                 
}, { _id: false });

/**
 * Resultado del examen:
 */
const resultadoSchema = new Schema({
  estudiante: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  examen:     { type: Schema.Types.ObjectId, ref: 'Exam', required: true },

  respuestas: [respuestaSchema],

  calificacion:    { type: Number, default: 0 },
  evaluablesCount: { type: Number, default: 0 },
  totalItems:      { type: Number, default: 0 },

  fecha: { type: Date, default: Date.now }
}, { timestamps: true });

/** Evita envíos duplicados del mismo examen por el mismo estudiante */
resultadoSchema.index({ estudiante: 1, examen: 1 }, { unique: true });

export const Resultado = mongoose.model('Resultado', resultadoSchema, 'resultados');
