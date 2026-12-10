# BuuQueen

BuuQueen es una aplicación web para descubrir, consultar y administrar alojamientos. Está formada por un frontend React, un API Gateway, una API REST principal conectada a MongoDB y un backend independiente para el asistente de IA.

## Arquitectura general

```text
Usuario
  │
  ▼
Frontend React + Vite (http://localhost:4200)
  │  VITE_API_URL / VITE_ASSISTANT_API_URL
  ▼
API Gateway (http://localhost:4000)
  ├── /api/*             ─────► Backend principal (http://localhost:3000) ───► MongoDB
  ├── /api/assistant/*   ─────► Backend de IA (http://localhost:3001)
  ├── /api-docs/*        ─────► Swagger del backend principal
  └── /uploads/*         ─────► Archivos del backend principal

Backend de IA
  ├── Backend principal: datos del alojamiento y validación del token
  ├── Groq: generación de respuestas
  ├── Open-Meteo: previsión meteorológica
  └── HERE Places: lugares cercanos
```

### Componentes

#### `frontend/`: aplicación web

- React con Vite y React Router.
- Catálogo público de alojamientos: inicio, búsqueda, filtros, paginación y detalle por slug.
- Inicio de sesión, perfil de usuario y guardas de autenticación y administración.
- Panel de administración para alojamientos, categorías, anfitriones, ubicaciones, variantes, usuarios, perfiles y roles.
- Formularios con `react-hook-form` y `zod`, tablas, estados de carga, gestión de errores y confirmaciones con SweetAlert2.
- Asistente de viaje integrado en el detalle del alojamiento.
- Mapa de ubicación con Leaflet y teselas de HERE.
- Carga diferida de las páginas para dividir el código por rutas.

#### `api-gateway/`: punto de entrada público

Es un servidor Express que centraliza el acceso del frontend y aplica CORS. Escucha en el puerto `4000` y redirige:

| Ruta pública | Servicio de destino |
| --- | --- |
| `/api/*` | API REST principal en `3000` |
| `/api/assistant/*` | Backend de IA en `3001` |
| `/api-docs/*` | Swagger de la API principal |
| `/uploads/*` | Archivos servidos por la API principal |
| `/health` | Estado y URLs configuradas del gateway |

#### `backend/`: API REST principal

API Express con MongoDB y una arquitectura por capas:

```text
routes → controllers → services → repositories → models → MongoDB
```

Incluye:

- Autenticación con JWT y contraseñas protegidas con Argon2.
- Autorización por roles; las operaciones de administración requieren el rol `admin`.
- Gestión de alojamientos, categorías, anfitriones, imágenes, ubicaciones, perfiles, roles, usuarios y variantes.
- Catálogo público mediante `/api/booking/home` y consulta pública de alojamientos publicados.
- Borrado lógico, restauración, activación/desactivación y estados de los recursos.
- Imágenes por recurso y avatares de perfil servidos desde `/uploads`.
- Validación con Zod, manejo centralizado de errores, Helmet, CORS y logs con Morgan.
- Documentación Swagger en `/api-docs`.
- Script de datos iniciales (`seed`) para crear roles, usuarios, alojamientos, variantes, ubicaciones e imágenes de ejemplo.

#### `backend_IA/`: asistente de viaje

Servicio Express independiente que expone `POST /api/assistant/chat`. Recibe el slug del alojamiento, el mensaje, el historial opcional y las fechas de estancia. Comprueba el token contra la API principal y construye el contexto con:

- Datos registrados del alojamiento, sus opciones y su anfitrión.
- Previsión de Open-Meteo, cuando hay coordenadas y las fechas están dentro del horizonte disponible.
- Lugares cercanos de HERE Places en un radio de 5 km.
- Una respuesta generada por Groq, limitada a la información disponible y con las fuentes utilizadas.

También ofrece `GET /health` y pruebas con `npm test`.

#### Datos y recursos visuales

El backend principal utiliza MongoDB para las colecciones de usuarios, roles, perfiles, alojamientos, categorías, anfitriones, ubicaciones, variantes, imágenes y tokens revocados. El frontend incluye fuentes, imágenes de portada y recursos de fallback en `frontend/public`.

## Requisitos previos

- Node.js 20 o superior. El backend de IA declara explícitamente Node `>=20`; esta versión también permite ejecutar el resto de módulos.
- npm.
- MongoDB local en ejecución o una instancia de MongoDB Atlas.
- Una clave `GROQ_API_KEY` para el asistente.
- Una clave `HERE_API_KEY` para buscar lugares cercanos.
- Una clave `VITE_HERE_MAP_API_KEY` opcional para mostrar el mapa del frontend. Es una clave pública: debe restringirse por dominio desde HERE Platform.

## Puesta en marcha paso a paso

Todos los comandos se ejecutan desde una terminal independiente. En PowerShell, `copy` es el comando usado para duplicar los archivos de ejemplo.

### 1. Descargar el proyecto y comprobar MongoDB

Inicia MongoDB localmente o prepara una URI de MongoDB Atlas. La configuración local que se proporciona por defecto es:

```text
mongodb://localhost:27017/booking_accommodations
```

### 2. Configurar y arrancar la API principal

```powershell
cd backend
copy .env.example .env
npm install
```

Edita `backend/.env` y sustituye, como mínimo, `JWT_SECRET` por un secreto largo y aleatorio. Comprueba también `MONGODB_URI` si no utilizas MongoDB local.

Carga los datos de demostración una sola vez. El script vacía las colecciones que rellena antes de insertar los datos, por lo que solo debes volver a ejecutarlo si quieres reconstruir la base de datos de ejemplo; no lo ejecutes sobre datos reales:

```powershell
npm run seed
```

Arranca la API en modo desarrollo:

```powershell
npm run dev
```

Quedará disponible en `http://localhost:3000`. La documentación directa estará en `http://localhost:3000/api-docs`.

### 3. Configurar y arrancar el backend de IA

En otra terminal:

```powershell
cd backend_IA
copy .env.example .env
npm install
```

Edita `backend_IA/.env` y completa:

```env
GROQ_API_KEY=tu_clave_de_groq
HERE_API_KEY=tu_clave_de_here
```

El resto de valores ya apunta al entorno local (`BOOKING_API_URL=http://localhost:3000/api` y `PORT=3001`). Arranca el servicio:

```powershell
npm run dev
```

Comprueba su estado en `http://localhost:3001/health`.

### 4. Configurar y arrancar el API Gateway

En otra terminal:

```powershell
cd api-gateway
copy .env.example .env
npm install
npm start
```

El gateway quedará disponible en `http://localhost:4000`. Comprueba `http://localhost:4000/health` antes de abrir el frontend.

### 5. Configurar y arrancar el frontend

En otra terminal:

```powershell
cd frontend
copy .env.example .env
npm install
npm run dev
```

La aplicación se abrirá en `http://localhost:4200`.

El `frontend/.env` ya está preparado para usar el gateway:

```env
VITE_API_URL=http://localhost:4000/api
VITE_ASSISTANT_API_URL=http://localhost:4000/api
```

Para que se muestre el mapa del detalle de un alojamiento, añade también la clave pública:

```env
VITE_HERE_MAP_API_KEY=tu_clave_publica_de_here
```

El orden final recomendado es:

```text
MongoDB → backend → backend_IA → api-gateway → frontend
```

## Acceso de desarrollo

El `seed` crea cuentas de ejemplo con la contraseña `BuuQueen123!`:

- Administrador: `admin@buuqueen.local`.
- Anfitriones: `maria.perez@buuqueen.local`, `jordi.soler@buuqueen.local` y `clara.martin@buuqueen.local`.
- También crea usuarios huésped de ejemplo.

La cuenta administradora permite acceder al panel de gestión. El catálogo y el detalle se consultan desde las rutas públicas; el detalle y el asistente requieren iniciar sesión.

## Rutas y funcionamiento principal

### Frontend

- `/booking`: página principal del catálogo.
- `/booking/shop`: listado, búsqueda y filtros.
- `/booking/:slug`: detalle de un alojamiento, mapa y asistente.
- `/login`: inicio de sesión.
- `/profile`: perfil del usuario autenticado.
- `/accommodations`, `/categories`, `/hosts`, `/locations`, `/roles`, `/users`, `/profiles` y `/variants`: administración protegida para usuarios `admin`.

### API principal

Las rutas principales son `/api/auth`, `/api/booking`, `/api/accommodations`, `/api/categories`, `/api/hosts`, `/api/images`, `/api/locations`, `/api/profiles`, `/api/roles`, `/api/users` y `/api/variants`. La mayoría de recursos de administración requieren `Authorization: Bearer <JWT>`.

### Asistente

El frontend envía las consultas a `/api/assistant/chat` a través del gateway. El backend de IA reenvía el Bearer token a la API principal, consulta el alojamiento autorizado y combina esos datos con las fuentes externas antes de pedir la respuesta a Groq.

## Pruebas y producción

Para probar el backend de IA:

```powershell
cd backend_IA
npm test
```

Para generar y previsualizar el frontend en producción:

```powershell
cd frontend
npm run build
npm run preview
```

Para ejecutar los servicios sin `nodemon` o `node --watch`, usa sus scripts `start`, cada uno en una terminal independiente:

```powershell
cd backend
npm start
```

```powershell
cd backend_IA
npm start
```

```powershell
cd api-gateway
npm start
```

Antes de desplegar, cambia los secretos de desarrollo, configura las URLs públicas, restringe las claves de HERE y no subas ningún archivo `.env` al repositorio.

## Documentación específica

- [API Gateway](./api-gateway/README.md)
- [Backend principal](./backend/README.md)
- [Backend de IA](./backend_IA/README.md)
- [Frontend](./frontend/README.md)
- [Colección y ejemplos de API](./backend/postman.md)
