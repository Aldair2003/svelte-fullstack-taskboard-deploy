import express from 'express';
import cors from 'cors';
import taskRoutes from './routes/task.routes';
import { verifyFirebaseToken } from './middleware/auth';

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL ?? '*', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/tasks', verifyFirebaseToken, taskRoutes);

export default app;


