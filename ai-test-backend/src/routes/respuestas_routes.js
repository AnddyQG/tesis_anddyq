// src/routes/respuestas_routes.js
import express from 'express';
// 👇 cambió el import: ahora desde resultado_controller
import { enviarRespuestas, obtenerResultadosPorEstudiante } from '../controllers/resultado_controller.js';

const router = express.Router();

router.post('/', enviarRespuestas);
router.get('/historial/:estudianteId', obtenerResultadosPorEstudiante);

export default router;
