// src/routes/asignacion_routes.js
import express from 'express';
import { crearAsignacion, obtenerAsignacionesPorEstudiante } from '../controllers/asignacion_controller.js';

const router = express.Router();

router.post('/', crearAsignacion);
router.get('/estudiante/:id', obtenerAsignacionesPorEstudiante);

export default router;
