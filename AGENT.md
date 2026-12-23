# AGENT.md — Contexto operativo de Dojo Manager

> Las **reglas obligatorias** de desarrollo están en [`INSTRUCTIONS.md`](INSTRUCTIONS.md).
> Este archivo describe qué es el proyecto y cómo funciona; no define normas.
> Ante cualquier conflicto entre fuentes de instrucciones, prevalece la regla más restrictiva de `INSTRUCTIONS.md`.

## 1. Propósito y dominio

Sistema de gestión para un dojo de karate: control de cuotas mensuales, miembros, cinturones, graduaciones, clases, asistencia, check-in por QR, alertas por correo, estadísticas y reportes. El nombre y el logo del dojo se configuran con `DOJO_NAME` y `DOJO_LOGO_PATH` en el backend (por defecto "Dojo Manager" y el archivo `backend/assets/logo_mirai.png`); el frontend obtiene la marca como data URI de `GET /api/health` al arrancar y de `GET /api/config` con sesión iniciada.

## 2. Arquitectura

Monorepo sin workspaces: `backend/` y `frontend/` son paquetes independientes, cada uno con su `package.json` y su `pnpm-lock.yaml`.

- **Backend**: API REST Node.js + Express 5, Sequelize 6 sobre PostgreSQL. Arranque en `backend/src/server.js` → `connectDB()` → `syncModels()` → `runSeeders()` → `app.listen()` → `initializeCronJobs()`.
- **Frontend**: SPA React 19 + Vite 7 con Tailwind CSS 3.4.
- **Comunicación**: HTTP/JSON bajo el prefijo `/api`, autenticación JWT mediante `Authorization: Bearer <token>`.
- **Base de datos local**: `docker-compose.yml` levanta PostgreSQL 15. No existe sistema de migraciones; el esquema se sincroniza con `syncModels()` al arrancar.
- **Gestor de paquetes**: pnpm (`packageManager: pnpm@10.10.0` en `backend/package.json`). Requisitos: Node 18+, PostgreSQL 12+.

Dependencias declaradas en el backend: express, sequelize, pg/pg-hstore, bcryptjs, jsonwebtoken, crypto-js, express-validator, helmet, cors, morgan, node-cron, nodemailer, jspdf, xlsx, qrcode, puppeteer, html2canvas, dotenv.
Dependencias declaradas en el frontend: react, react-router-dom, axios, chart.js, react-chartjs-2, qr-scanner, sweetalert2, @headlessui/react, @heroicons/react, tailwindcss, vite, eslint.

## 3. Mapa de archivos

| Ruta | Contenido |
| --- | --- |
| `backend/src/server.js` | Arranque, middlewares globales, registro de rutas, health check, manejo de errores/404, `SIGTERM` |
| `backend/src/config/` | `database.js` (Sequelize), `seeder.js` (admin por defecto), `beltSeeder.js` (13 niveles), `dojoConfig.js` (nombre y logo del dojo) |
| `backend/assets/` | `logo_mirai.png` (logo del dojo) y `README.md` con las indicaciones del logo local |
| `backend/src/models/` | `User`, `Member`, `Payment`, `Class`, `Attendance`, `Graduation`, `BeltLevel`; asociaciones y `syncModels` en `index.js` |
| `backend/src/routes/` | `auth`, `members`, `payments`, `alerts`, `stats`, `reports`, `classes`, `graduations`, `belts`, `qr`, `config` |
| `backend/src/controllers/` | Lógica por dominio, un archivo por grupo de rutas |
| `backend/src/middleware/auth.js` | Verificación JWT y carga de `req.user` |
| `backend/src/services/` | `cronService.js`, `emailService.js`, `pdfService.js` |
| `backend/src/utils/encryption.js` | `encrypt` / `decrypt` con AES (crypto-js) |
| `backend/src/scripts/` | Utilidades: `migrateEncryption`, `resetDatabase`, `checkRawData`, `testEncryption`, `testMemberCreation`, `testMemberUpdate`, `testPaymentNames` |
| `frontend/src/App.jsx` | Router y `ProtectedRoute` |
| `frontend/src/context/AuthContext.jsx` | Sesión, token y logout |
| `frontend/src/context/BrandingContext.jsx` | Nombre y logo del dojo desde `/api/health` y `/api/config`; título y favicon |
| `frontend/src/services/api.js` | Cliente Axios, interceptores y espejo de todos los endpoints |
| `frontend/src/pages/` | `Login`, `Dashboard`, `Members`, `Payments`, `Classes`, `Graduations`, `QRCheckin`, `MemberQR`, `Alerts`, `Reports` |
| `frontend/src/components/` | `Layout`, `DojoBrand`, `MemberForm`, `PaymentForm`, `charts/RevenueChart`, `charts/BeltChart` |
| `frontend/src/hooks/useAlert.js` | Notificaciones con SweetAlert2 |
| `docs/` | `chat-backup-strategy.md`, `chats/README.md`, `chats/sessions/`, `chats/summaries/` |

## 4. Comandos canónicos

| Acción | Comando |
| --- | --- |
| Base de datos local | `docker-compose up -d` (desde la raíz) |
| Instalar dependencias | `pnpm install` dentro de `backend/` y dentro de `frontend/` |
| Backend en desarrollo | `cd backend && pnpm start` (`node src/server.js`; el script `dev` usa `nodemon`, no declarado como dependencia) |
| Backend en producción | `cd backend && pnpm start` |
| Migración de cifrado | `cd backend && pnpm run migrate-encryption` |
| Frontend en desarrollo | `cd frontend && pnpm dev` (Vite, puerto 5173 por defecto) |
| Lint del frontend | `cd frontend && pnpm lint` |
| Build del frontend | `cd frontend && pnpm build` |
| Preview del frontend | `cd frontend && pnpm start` (`vite preview --port 3000`) |
| Comprobación de la API | `GET http://localhost:5000/api/health` |

Notas: `backend/package.json` declara `build` como no-op y `test` como *placeholder* que falla a propósito; no hay suite de tests. El workflow `.github/workflows/ci.yml` ejecuta `pnpm lint` y `pnpm build` del frontend en push y PR a `main` (pnpm 10.10.0, Node 22).

## 5. Variables de entorno

Solo existen plantillas versionadas; los valores reales van en archivos `.env` ignorados por Git.

- `backend/.env.example`: `PORT`, `NODE_ENV`, `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_SSL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `ENCRYPTION_KEY`, `DOJO_NAME`, `DOJO_LOGO_PATH`, `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`.
- `frontend/.env.example`: `VITE_API_URL=http://localhost:5000/api`.

`frontend/src/services/api.js` usa `import.meta.env.VITE_API_URL` con fallback a `http://localhost:5000/api`. `backend/src/utils/encryption.js` **exige** `ENCRYPTION_KEY` (falla al arrancar si falta); `backend/src/middleware/auth.js` y `authController.js` usan `JWT_SECRET` / `JWT_EXPIRES_IN`. `backend/src/config/database.js` activa `dialectOptions.ssl` solo cuando `DB_SSL=true` (necesario para bases de datos externas con TLS como Neon; la DB local de desarrollo no usa SSL). `backend/src/config/dojoConfig.js` lee `DOJO_NAME` (fallback `Dojo Manager`) y `DOJO_LOGO_PATH` (archivo local, por defecto `assets/logo_mirai.png`, PNG/JPEG de hasta 200 KB) y es la fuente única de la marca: expone `{ name, logoDataUrl }` a health y `/api/config`, y alimenta PDFs, correos (CID) y reportes Excel.

## 6. Modelo de datos e invariantes

Asociaciones definidas en `backend/src/models/index.js`:

- `Member` 1:N `Payment`, `Attendance`, `Graduation`; `Member` pertenece a `BeltLevel` (alias `belt`, FK `beltId`).
- `Class` 1:N `Attendance`.
- `Graduation` pertenece a `BeltLevel` dos veces (`fromBeltId` → `fromBelt`, `toBeltId` → `toBelt`).
- `BeltLevel` (tabla `belt_levels`, sin timestamps): `name`, `order`, `color`; catálogo de 13 niveles sembrado por `beltSeeder.js`, desde `blanco` hasta `3er DAN`.

Detalles de dominio:

- `Member`: `firstName`, `lastName`, `phone` y `notes` se cifran con hooks `beforeCreate`/`beforeUpdate` y se descifran en `afterFind`; `email` y el resto no se cifran; estado con `isActive`.
- `Payment`: `amount` DECIMAL(10,2), `monthYear` en formato `YYYY-MM`, `paymentMethod` (`efectivo|transferencia|tarjeta`), `receiptNumber` único.
- `Graduation`: `examDate`, `examiner`, `result` (`aprobado|reprobado|pendiente`), `score` 0-100, `certificateNumber` único; al aprobar se actualiza `Member.beltId` a `toBeltId`.
- `Class`: `dayOfWeek`, `startTime`, `endTime`, `maxCapacity`, `beltLevel`, `isActive`.
- `Attendance`: `attendanceDate`, `status` (`presente|ausente|tardanza`).
- `User`: `username`/`email` únicos, contraseña con bcrypt (12 rondas), `isActive`.
- Seeders: admin por defecto `admin` / `admin123` y los 13 cinturones; ambos son idempotentes.

## 7. Mapa de la API

Base: `/api`. Todas las rutas salvo `POST /auth/login` y `GET /health` pasan por `middleware/auth.js`. `GET /health` incluye el campo público `branding` con `{ name, logoDataUrl }` para la pantalla de login.

| Grupo | Endpoints |
| --- | --- |
| `auth` | `POST /auth/login`, `GET /auth/profile` |
| `members` | `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id` (filtros `search`, `belt`, `active`) |
| `payments` | `GET /`, `POST /`, `GET /overdue`, `GET /:id/receipt` (filtros `memberId`, `month`, `year`) |
| `belts` | `GET /` |
| `classes` | `GET /`, `POST /`, `PUT /:id`, `DELETE /:id`, `POST /attendance`, `GET /attendance` |
| `graduations` | `GET /`, `POST /`, `PUT /:id`, `DELETE /:id` |
| `qr` | `GET /member/:id`, `POST /checkin` |
| `alerts` | `POST /send-overdue`, `POST /schedule`, `GET /test-email` |
| `stats` | `GET /dashboard`, `/monthly-revenue`, `/belt-distribution`, `/payment-methods` |
| `config` | `GET /` |
| `reports` | `GET /income`, `/members`, `/attendance`, `/overdue` (JSON o Excel con `format=excel`) |

`backend/API_ENDPOINTS.md` documenta los grupos de la API, incluidos `health` y `config`; el espejo en el frontend es `frontend/src/services/api.js`.

## 8. Servicios transversales

- **Cifrado**: `backend/src/utils/encryption.js` + hooks de `Member`.
- **Marca del dojo**: `backend/src/config/dojoConfig.js` lee el archivo local de `backend/assets/` (`DOJO_LOGO_PATH`) y expone `{ name, logoDataUrl }` (data URI) a `GET /api/config` y al `branding` de `GET /api/health`; `pdfService.js` lo incrusta en el recibo, `emailService.js` lo adjunta como imagen CID y el frontend lo usa en `<img>` y favicon.
- **Correo**: `emailService.js` con nodemailer (SMTP, por defecto Gmail), plantilla HTML de recordatorio, envío masivo con pausa de 1 s y `testEmailConnection()`.
- **Tareas programadas**: `cronService.js` con `node-cron`: revisión diaria 9:00 y recordatorio semanal viernes 10:00; `stopAllCronJobs()` en `SIGTERM`.
- **PDF**: `pdfService.js` genera recibos con jsPDF.
- **Excel**: `reportsController.js` usa `xlsx` con `generateExcelReport`.
- **QR**: `qrController.js` genera con `qrcode` y registra asistencia; `pages/QRCheckin.jsx` escanea con `qr-scanner`.
- **Frontend**: `Layout.jsx` con navegación móvil, `AuthContext` + `ProtectedRoute`, `BrandingContext` + `DojoBrand` para nombre y logo, interceptor de Axios que añade el token y redirige a `/login` en 401, gráficos Chart.js, notificaciones SweetAlert2 vía `useAlert`.

## 9. Despliegue

`DEPLOY.md` describe el despliegue en Render en este orden: PostgreSQL → Web Service del backend (Root Directory `backend`, `pnpm install` / `pnpm start`, `PORT=10000`) → Static Site del frontend (Root Directory `frontend`, `pnpm install && pnpm build`, Publish Directory `dist`, `VITE_API_URL`). `backend/render.yaml` declara parcialmente el servicio backend. `DOJO_NAME` y `DOJO_LOGO_PATH` se configuran en el backend (el logo es un archivo del repo) y no requieren reconstruir el Static Site, aunque cambiar el archivo exige redesplegar el backend. El plan gratuito de Render duerme el servicio tras 15 min de inactividad.

## 10. Documentación y respaldo de chats

- `README.md`: características, tecnologías, instalación, ejecución y estructura.
- `backend/API_ENDPOINTS.md`: documentación completa de endpoints.
- `DEPLOY.md`: guía de despliegue en Render (PostgreSQL, backend y frontend).
- `docs/chat-backup-strategy.md` y `docs/chats/README.md`: estrategia de respaldo de sesiones de desarrollo; nomenclatura `YYYY-MM-DD-tema.json` en `sessions/` y resúmenes `YYYY-MM-DD-tema-summary.md` en `summaries/`.
- `backup-chat.bat`: copia `chat-history-*.json` a `docs/chats/sessions/` pidiendo el tema por consola.

## 11. Deuda técnica conocida

El inventario de inconsistencias detectadas y la regla de "no empeorar" están en la sección 9 de `INSTRUCTIONS.md`. Consúltala antes de tocar cifrado, cron, documentación o esquema.
