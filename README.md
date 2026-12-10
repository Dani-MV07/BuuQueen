# BuuQueen

Aplicación de gestión y reserva de alojamientos compuesta por frontend, backend principal y backend de IA.

## API Gateway

El frontend se conecta al API Gateway en `http://localhost:4000`.

| Ruta pública | Destino |
| --- | --- |
| `/api/assistant/*` | Backend de IA, puerto `3001` |
| `/api/*` | Backend principal, puerto `3000` |
| `/uploads/*` | Archivos del backend principal |
| `/api-docs/*` | Swagger del backend principal |
| `/health` | Estado del gateway |

```powershell
cd api-gateway
copy .env.example .env
npm install
npm start
```

Después inicia el backend principal, el backend de IA y el frontend con sus comandos habituales.