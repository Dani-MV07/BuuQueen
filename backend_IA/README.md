# Backend de IA de BuuQueen

Servicio independiente para el asistente de viaje de los alojamientos. Usa Groq para generar respuestas basadas en la ficha del alojamiento y en datos recientes de lugares y meteorología.

## Requisitos

- Node.js 20 o superior.
- El backend principal de BuuQueen disponible en `BOOKING_API_URL`.
- Una clave de Groq configurada como `GROQ_API_KEY`.
- Una clave de HERE configurada como `HERE_API_KEY` para buscar lugares cercanos.

## Puesta en marcha

1. Desde esta carpeta, instala las dependencias con `npm install`.
2. Copia `.env.example` a `.env` y configura `GROQ_API_KEY` y `HERE_API_KEY`.
3. Inicia el servicio con `npm run dev`. El puerto predeterminado es `3001`.

Las claves `GROQ_API_KEY` y `HERE_API_KEY` solo se usan en este backend; no las incluyas en el frontend. Para el mapa, configura `VITE_HERE_MAP_API_KEY` en `frontend/.env`. Esa clave se publica en el navegador, así que restríngela a los dominios de la aplicación en HERE Platform. Los archivos `.env` están excluidos de Git.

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

El pronóstico se obtiene mediante Open-Meteo y los lugares cercanos mediante HERE Places, usando las coordenadas del alojamiento y un radio de 5 km. Si una fuente no responde o no tiene datos, el asistente lo comunica y no inventa resultados. Las respuestas sobre servicios del alojamiento se limitan a los datos registrados; si no constan, se recomienda consultar al anfitrión. El mapa de Details usa Leaflet con teselas de HERE; no se usa OpenStreetMap.

Configura `FRONTEND_ORIGINS` con los orígenes permitidos separados por comas. `BOOKING_API_URL`, `GROQ_MODEL` y `EXTERNAL_REQUEST_TIMEOUT_MS` permiten ajustar el servicio.

## Pruebas

Ejecuta `npm test` desde esta carpeta para validar la búsqueda de lugares cercanos.
