// src/routes/exam_routes.js
import express from 'express';
import { createExam , getExamById} from '../controllers/exam_controller.js';
import { getAllExams } from '../controllers/exam_controller.js';



const router = express.Router();

router.post('/', createExam);
router.get('/', getAllExams);
router.get('/:id', getExamById);


export default router;
