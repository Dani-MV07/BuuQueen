import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import morgan from 'morgan';
import { createProxyMiddleware } from 'http-proxy-middleware';

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 4000);
const bookingApiUrl = (process.env.BOOKING_API_URL || 'http://localhost:3000').replace(/\/$/, '');
const assistantApiUrl = (process.env.ASSISTANT_API_URL || 'http://localhost:3001').replace(/\/$/, '');
const frontendOrigins = (process.env.FRONTEND_ORIGINS || 'http://localhost:4200,http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT debe ser un puerto válido entre 1 y 65535.');
}

app.use(cors({
  origin(origin, callback) {
    if (!origin || frontendOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    const error = new Error('El origen no está permitido por la política CORS.');
    error.status = 403;
    callback(error);
  }
}));
app.use(morgan('dev'));

app.get('/health', (_request, response) => {
  response.json({
    status: 'ok',
    gateway: `http://localhost:${port}`,
    services: {
      booking: bookingApiUrl,
      assistant: assistantApiUrl
    }
  });
});

const proxyOptions = {
  changeOrigin: true,
  proxyTimeout: 30000,
  timeout: 30000
};

app.use('/api/assistant', createProxyMiddleware({
  ...proxyOptions,
  target: `${assistantApiUrl}/api/assistant`
}));

app.use('/api-docs', createProxyMiddleware({
  ...proxyOptions,
  target: `${bookingApiUrl}/api-docs`
}));

app.use('/uploads', createProxyMiddleware({
  ...proxyOptions,
  target: `${bookingApiUrl}/uploads`
}));

app.use('/api', createProxyMiddleware({
  ...proxyOptions,
  target: `${bookingApiUrl}/api`
}));

app.use((_request, response) => {
  response.status(404).json({ message: 'No se encontró la ruta solicitada en el API Gateway.' });
});

app.listen(port, () => {
  console.log(`API Gateway ejecutándose en http://localhost:${port}`);
  console.log(`Alojamiento -> ${bookingApiUrl}`);
  console.log(`Asistente  -> ${assistantApiUrl}`);
});
