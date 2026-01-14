
import 'dotenv/config';

import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';

import authRoutes from './routes/auth_routes.js';
import questionRoutes from './routes/question_routes.js';
import examRoutes from './routes/exam_routes.js';
import asignacionRoutes from './routes/asignacion_routes.js';   
import respuestasRoutes from './routes/respuestas_routes.js';
import resultadoRoutes from './routes/resultado_routes.js';
import userRoutes from './routes/user_routes.js';

connectDB();

const app = express();
app.use(cors());
app.use(express.json());

//  Rutas
app.use('/api/auth', authRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/asignaciones', asignacionRoutes);  
app.use('/api/respuestas', respuestasRoutes);
app.use('/api/resultados', resultadoRoutes);
app.use('/api/users', userRoutes);

const PORT = process.env.PORT ?? 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
