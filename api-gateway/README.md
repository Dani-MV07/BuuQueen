# API Gateway de BuuQueen

Puerto público: `http://localhost:4000`.

## Rutas

- `/api/assistant/*` -> backend de IA en `http://localhost:3001`
- `/api/*` -> backend principal en `http://localhost:3000`
- `/uploads/*` -> archivos del backend principal
- `/api-docs/*` -> Swagger del backend principal
- `/health` -> estado del gateway

## Arranque

```powershell
cd api-gateway
copy .env.example .env
npm install
npm start
```
