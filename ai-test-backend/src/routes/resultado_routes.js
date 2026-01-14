import express from 'express';
import {
  listarResultadosPorExamen,
  obtenerResultadoPorId,
  revisarResultadoManual
} from '../controllers/resultado_controller.js';

const router = express.Router();

// Lista entregas de un examen (opcional: ?onlyPending=true)
router.get('/', listarResultadosPorExamen);

// Ver detalle de una entrega
router.get('/:resultadoId', obtenerResultadoPorId);

// Calificar manualmente (y recalcula nota)
router.put('/:resultadoId/revisar', revisarResultadoManual);

export default router;
