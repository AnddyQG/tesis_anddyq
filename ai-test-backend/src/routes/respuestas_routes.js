// src/routes/respuestas_routes.js
import express from 'express';

import { enviarRespuestas, obtenerResultadosPorEstudiante } from '../controllers/resultado_controller.js';

const router = express.Router();

router.post('/', enviarRespuestas);
router.get('/historial/:estudianteId', obtenerResultadosPorEstudiante);

export default router;
