import express from 'express';
import { getAllUsers } from '../controllers/user_controller.js';

const router = express.Router();

router.get('/', getAllUsers); // ✅ Esta es la ruta que necesitas

export default router;
