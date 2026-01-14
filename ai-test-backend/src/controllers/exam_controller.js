// src/controllers/exam_controller.js
import { Exam } from '../models/exam_model.js';


export const getExamById = async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id).populate('questions');
    if (!exam) {
      return res.status(404).json({ success: false, message: 'Examen no encontrado' });
    }
    res.json({ success: true, exam });
  } catch (error) {
    console.error('Error al obtener examen por ID:', error.message);
    res.status(500).json({ success: false, message: 'Error al obtener examen' });
  }
};



export const createExam = async (req, res) => {
  try {

    const name = req.body.name || req.body.nombre;
    const questionIds = req.body.questionIds || req.body.preguntas;

    if (!name || !Array.isArray(questionIds)) {
      return res.status(400).json({ success: false, message: 'Datos inválidos' });
    }

    const exam = new Exam({
      name,
      questions: questionIds,
    });

    await exam.save();

    res.status(201).json({ success: true, message: 'Examen creado exitosamente' });
  } catch (error) {
    console.error('❌ Error al crear examen:', error.message);
    res.status(500).json({ success: false, message: 'Error al crear examen' });
  }
};
// Obtener todos los exámenes con detalles de preguntas
export const getAllExams = async (req, res) => {
  try {
    const exams = await Exam.find().populate('questions');
    res.json({ success: true, exams });
  } catch (error) {
    console.error('Error al obtener exámenes:', error.message);
    res.status(500).json({ success: false, message: 'Error al obtener exámenes' });
  }
};

