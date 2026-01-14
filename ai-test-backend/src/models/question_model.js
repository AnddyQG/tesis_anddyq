// src/models/question_model.js
import mongoose from 'mongoose';

const opcionesSchema = new mongoose.Schema(
  {
    A: String,
    B: String,
    C: String,
    D: String,
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    enunciado: { type: String, required: true },


    tipo: {
      type: String,
      enum: ['opcion', 'respuesta_corta', 'abierta'],
      default: 'opcion',
      index: true,
    },

    // Se usa solo si tipo = "opcion"
    opciones: { type: opcionesSchema, default: undefined },

    // Para "opcion" sigue igual: A/B/C/D
    respuestaCorrecta: {
      type: String,
      enum: ['A', 'B', 'C', 'D'],
      required: function () {
        return this.tipo === 'opcion';
      },
    },

    //  Nuevo: para "respuesta_corta"
    respuestaCortaCorrecta: {
      type: String,
      trim: true,
      required: function () {
        return this.tipo === 'respuesta_corta';
      },
    },

    // Metadatos que ya usas
    topic: String,
    level: String,
  },
  { timestamps: true }
);

// Limpia campos que no aplican según el tipo (evita basura en DB)
questionSchema.pre('validate', function (next) {
  if (this.tipo !== 'opcion') {
    this.opciones = undefined;
    this.respuestaCorrecta = undefined;
  }
  if (this.tipo !== 'respuesta_corta') {
    this.respuestaCortaCorrecta = undefined;
  }
  next();
});

export const Question = mongoose.model('Question', questionSchema, 'preguntas');
