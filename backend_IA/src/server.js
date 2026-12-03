import 'dotenv/config';
import app from './app.js';

const port = Number(process.env.PORT || 3001);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT debe ser un número de puerto válido.');
}

app.listen(port, () => {
  console.log(`Backend de IA escuchando en http://localhost:${port}`);
});
