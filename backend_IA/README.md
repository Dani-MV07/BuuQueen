# Backend de IA de BuuQueen

Servicio independiente para el asistente de viaje de los alojamientos. Usa Groq para generar respuestas basadas en la ficha del alojamiento y en datos recientes de lugares y meteorología.

## Requisitos

- Node.js 20 o superior.
- El backend principal de BuuQueen disponible en `BOOKING_API_URL`.
- Una clave de Groq configurada como `GROQ_API_KEY`.

## Puesta en marcha

1. Desde esta carpeta, instala las dependencias con `npm install`.
2. Copia `.env.example` a `.env` y configura `GROQ_API_KEY`.
3. Inicia el servicio con `npm run dev`. El puerto predeterminado es `3001`.

La clave de Groq solo se usa en este backend; no la incluyas en el frontend. El archivo `.env` está excluido de Git.

## API

- `GET /health`: comprueba que el servicio está activo.
- `POST /api/assistant/chat`: consulta al asistente. Requiere `Authorization: Bearer <token>` y acepta:

```json
{
  "slug": "alojamiento-ejemplo-1",
  "message": "¿Qué tiempo se prevé durante mi estancia?",
  "history": [],
  "checkInDate": "2026-12-10",
  "checkOutDate": "2026-12-12"
}
```

`history` y las fechas son opcionales. El backend reenvía el token al API principal para que este valide la sesión y permita leer el alojamiento publicado solicitado. Las fechas deben formar un intervalo válido y el pronóstico solo está disponible dentro del horizonte de Open-Meteo.

## Organización

- `src/routes`: rutas HTTP.
- `src/controllers`: entrada y salida HTTP.
- `src/services`: coordinación de conversación y contexto.
- `src/repositories`: Groq, alojamientos, meteorología y lugares.
- `src/middleware`: autenticación delegada, validación y errores.
- `src/schemas`: validación del cuerpo del chat.

El pronóstico se obtiene mediante Open-Meteo. Si la fuente no responde o no tiene datos para las fechas, el asistente lo comunica y no inventa resultados. Las respuestas sobre servicios del alojamiento se limitan a los datos registrados; si no constan, se recomienda consultar al anfitrión. El asistente no consulta lugares cercanos ni debe inventarlos o recomendarlos como si estuvieran verificados.

Configura `FRONTEND_ORIGINS` con los orígenes permitidos separados por comas. `BOOKING_API_URL`, `GROQ_MODEL` y `EXTERNAL_REQUEST_TIMEOUT_MS` permiten ajustar el servicio.
