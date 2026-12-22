# 🥋 Dojo Manager

Sistema de gestión de cuotas para dojos de karate desarrollado con React, Node.js y PostgreSQL.

## 🚀 Características

- **Gestión de Miembros**: CRUD completo con datos encriptados
- **Registro de Pagos**: Control de cuotas mensuales
- **Dashboard**: Estadísticas y miembros con pagos atrasados
- **Autenticación JWT**: Sistema seguro de login
- **Encriptación**: Datos sensibles protegidos con AES-256
- **Interfaz Moderna**: React con Tailwind CSS y SweetAlert2
- **Marca configurable**: nombre del dojo y logo desde un archivo local del backend

## 🛠️ Tecnologías

### Backend
- Node.js + Express
- PostgreSQL + Sequelize ORM
- JWT para autenticación
- Encriptación AES-256
- Validaciones con express-validator

### Frontend
- React 19 + Vite
- Tailwind CSS
- React Router
- Axios
- SweetAlert2

## 📋 Requisitos

- Node.js 18+
- PostgreSQL 12+
- pnpm (recomendado)

## 🚀 Instalación

### 1. Clonar repositorio
```bash
git clone <repository-url>
cd dojo-manager
```

### 2. Backend Setup
```bash
cd backend
pnpm install
```

### 3. Base de Datos
```bash
# Usando Docker (recomendado)
docker-compose up -d

# O configurar PostgreSQL manualmente
# Crear base de datos: dojo_db
```

### 4. Variables de Entorno
```bash
# Copiar y configurar .env en backend/
cp .env.example .env
```

**Marca del dojo:** se configura en `backend/.env` con `DOJO_NAME` (por defecto `Dojo Manager`) y `DOJO_LOGO_PATH` (por defecto `assets/logo_mirai.png`, un archivo de imagen dentro del backend; ver `backend/assets/README.md`). No hace falta ninguna URL pública: si el archivo no existe se muestra el emoji 🥋. El backend es la fuente única: entrega el logo como data URI en `GET /api/health` al arrancar y en `GET /api/config` (autenticado) tras iniciar sesión, y la aplica en el Login, la navegación, el título y favicon del navegador, los recibos PDF, los correos y los reportes Excel. Cambiar estas variables **no requiere reconstruir el frontend**.

### 5. Frontend Setup
```bash
cd frontend
pnpm install
```

## 🏃‍♂️ Ejecución

### Desarrollo
```bash
# Terminal 1 - Backend
cd backend
pnpm run dev

# Terminal 2 - Frontend
cd frontend
pnpm dev
```

### Acceso
- Frontend (desarrollo): http://localhost:5173
- Frontend (preview con `pnpm start`): http://localhost:3000
- Backend API: http://localhost:5000
- Usuario por defecto: `admin` / `admin123`

## 📚 Documentación API

Ver [API_ENDPOINTS.md](backend/API_ENDPOINTS.md) para documentación completa de endpoints.

## 🔒 Seguridad

- Datos sensibles encriptados (nombres, teléfonos, notas)
- Autenticación JWT con expiración
- Validación de datos en backend
- Protección CORS y Helmet

## 🗂️ Estructura del Proyecto

```
dojo-manager/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middleware/
│   │   └── utils/
│   └── API_ENDPOINTS.md
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── hooks/
└── docker-compose.yml
```

## 🤖 Desarrollo asistido por IA

El desarrollo de este proyecto está sujeto a pautas obligatorias:

- [`AGENT.md`](AGENT.md) — contexto operativo: arquitectura, comandos, modelo de datos y mapa de la API.
- [`INSTRUCTIONS.md`](INSTRUCTIONS.md) — **reglas obligatorias** (fuente única de verdad), incluida la verificación y autorización expresa de cada commit.
- [`AGENTS.md`](AGENTS.md) — shim de compatibilidad para clientes que descubren ese nombre.
- `opencode.json` — carga los documentos anteriores en cada sesión y exige aprobación antes de `git commit` / `git push`.

Todo cambio se desarrolla en una rama (`feature/`, `fix/` o `docs/`) y se integra en `main` mediante Pull Request. Ningún commit se realiza sin autorización expresa previa, posterior a la revisión del contenido de los archivos.

## 🤝 Contribución

1. Fork el proyecto
2. Crear rama feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit cambios (`git commit -m 'feat: nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abrir Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.

## 👨‍💻 Autor

Desarrollado para la gestión eficiente de dojos de karate.