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
  "message": "¿Qué sitios interesantes hay cerca?",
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

Los lugares se obtienen mediante OpenStreetMap Overpass y el pronóstico mediante Open-Meteo. Si estas fuentes no responden o no tienen datos para las fechas, el asistente lo comunica y no debe inventar resultados. Las respuestas sobre servicios del alojamiento se limitan a los datos registrados; si no constan, se recomienda consultar al anfitrión.

Configura `FRONTEND_ORIGINS` con los orígenes permitidos separados por comas. `BOOKING_API_URL`, `GROQ_MODEL`, `EXTERNAL_REQUEST_TIMEOUT_MS` y `PLACES_SEARCH_RADIUS_METERS` permiten ajustar el servicio.
