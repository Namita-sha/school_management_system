import express, { Application, Request, Response } from 'express';
import cors from 'cors';
//import {ApiError} from './utils/ApiError';
import authRoutes from './routes/auth.routes';
import { errorHandler } from './middleware/errorHandler';
import teacherRoutes from './routes/teacher.routes';

const app: Application = express();

//order matters for middleware so cors then json then routes then error handler

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});


// app.use('/api/auth', authRoutes);
app.use('/api/auth', authRoutes);

app.use(errorHandler);

app.use('/api/teachers',teacherRoutes);

export default app;