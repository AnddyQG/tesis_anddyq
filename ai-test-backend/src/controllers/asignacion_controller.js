// src/controllers/asignacion_controller.js
import { Asignacion } from '../models/asignacion_model.js';
import { Exam } from '../models/exam_model.js';

// Crear asignación
export const crearAsignacion = async (req, res) => {
  const { estudianteId, examenId } = req.body;

  try {
    const nuevaAsignacion = new Asignacion({ estudianteId, examenId });
    await nuevaAsignacion.save();

    res.status(201).json({ success: true, message: 'Examen asignado correctamente' });
  } catch (error) {
    console.error('Error al asignar examen:', error);
    res.status(500).json({ success: false, message: 'Error interno del servidor' });
  }
};


// Obtener exámenes asignados a un estudiante
export const obtenerAsignacionesPorEstudiante = async (req, res) => {
  const estudianteId = req.params.id;

  try {
    const asignaciones = await Asignacion.find({ estudianteId }).populate('examenId');

    const examenes = asignaciones.map((asig) => asig.examenId);
    res.json({ success: true, examenes });
  } catch (error) {
    console.error('Error al obtener asignaciones:', error);
    res.status(500).json({ success: false, message: 'Error interno del servidor' });
  }
};
