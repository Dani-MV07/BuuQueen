import cors from 'cors';
import express from 'express';
import assistantRoutes from './routes/assistant.routes.js';
import errorHandler from './middleware/assistant-error-handler.js';

const app = express();
const allowedOrigins = (process.env.FRONTEND_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    const error = new Error('El origen no está permitido por la política CORS.');
    error.statusCode = 403;
    return callback(error);
  }
}));
app.use(express.json({ limit: '16kb' }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/assistant', assistantRoutes);
app.use((req, res, next) => {
  const error = new Error('No se encontró la ruta solicitada.');
  error.statusCode = 404;
  next(error);
});
app.use(errorHandler);

export default app;
