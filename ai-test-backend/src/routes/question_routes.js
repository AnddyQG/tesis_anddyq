import express from 'express';
import {
  generateQuestions,           // solo opción múltiple (lo que ya tenías)
  generateMixedQuestions,      // mixto
  generateShortQuestions,      // NUEVO: solo respuesta corta
  generateOpenQuestions,       // NUEVO: solo abierta
  getAllQuestions,
  getRandomMixedQuestions,
  deleteQuestion,
} from '../controllers/question_controller.js';

const router = express.Router();

// IA: solo opción múltiple
router.post('/generate', generateQuestions);

// IA: mixto (opción + respuesta_corta + abierta)
router.post('/generate/mixed', generateMixedQuestions);

// IA: solo respuesta corta
router.post('/generate/short', generateShortQuestions);

// IA: solo abierta
router.post('/generate/open', generateOpenQuestions);

// Mezcla desde BD
router.get('/random', getRandomMixedQuestions);

// Listado / eliminar
router.get('/', getAllQuestions);
router.delete('/:id', deleteQuestion);

export default router;
