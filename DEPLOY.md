# 🚀 Deploy en Render

## Pasos para deploy:

### 1. Crear cuenta en Render
- Ir a https://render.com
- Registrarse con GitHub

### 2. Crear PostgreSQL en Neon (plan Free permanente)
1. Ir a https://neon.com y crear cuenta (sin tarjeta, el plan Free no caduca ni se pausa por inactividad)
2. Crear proyecto y elegir una región cercana a la de los servicios de Render
3. En el modal **Connect**, copiar el **hostname del pooler** (`ep-xxx-pooler.<region>.aws.neon.tech`), el rol, el password y el nombre de la base (por defecto `neondb`)
4. Puerto: `5432`. Neon exige TLS en todas las conexiones, por eso el backend usa `DB_SSL=true`

### 3. Crear Backend Web Service
1. Dashboard → New → Web Service
2. Connect GitHub repository: `gustavorodri2011/dojo-manager`
3. Name: `dojo-backend`
4. Root Directory: `backend`
5. Environment: Node
6. Build Command: `pnpm install` (si da `pnpm: not found`, usar `corepack enable && pnpm install`)
7. Start Command: `pnpm start`
8. Plan: Free

**Variables de entorno del backend:**
```
NODE_ENV=production
PORT=10000
NODE_VERSION=22.22.0
DB_HOST=[hostname del pooler de Neon, sin postgres://]
DB_PORT=5432
DB_NAME=[base de datos de Neon]
DB_USER=[rol de Neon]
DB_PASSWORD=[password de Neon]
DB_SSL=true
JWT_SECRET=tu-clave-jwt-super-secreta-para-produccion
JWT_EXPIRES_IN=7d
ENCRYPTION_KEY=tu-clave-de-32-caracteres-para-encriptacion
DOJO_NAME=Mirai Dojo
DOJO_LOGO_PATH=assets/logo_mirai.png
```

**Importante:** `ENCRYPTION_KEY` es obligatoria (el backend falla al arrancar si falta) y debe mantenerse estable: cambiarla hace ilegibles los datos cifrados sin ejecutar antes `pnpm run migrate-encryption`. Ningún secreto se versiona; van solo en el dashboard.

**Marca del dojo:** `DOJO_NAME` y `DOJO_LOGO_PATH` son opcionales; sin el primero se usa `Dojo Manager` y sin el segundo el archivo por defecto descrito abajo (si no existe el archivo, se muestra el emoji 🥋). El logo es un **archivo del repositorio** (`backend/assets/logo_mirai.png` por defecto, ver `backend/assets/README.md`): no se necesita ninguna URL pública. El backend lo entrega como data URI en `GET /api/health` y `GET /api/config`, lo incrusta en los recibos PDF y lo adjunta como imagen CID en los correos, así que es la fuente única de la marca (web, PDF, correos y reportes). Cambiar el nombre o el archivo **no exige reconstruir el Static Site**, pero sí redesplegar el backend.

### 4. Crear Frontend Static Site
1. Dashboard → New → Static Site
2. Connect GitHub repository: `gustavorodri2011/dojo-manager`
3. Name: `dojo-frontend`
4. Root Directory: `frontend`
5. Build Command: `pnpm install && pnpm build`
6. Publish Directory: `dist`

**Variables de entorno del frontend:**
```
VITE_API_URL=https://<URL-real-del-backend>/api
NODE_VERSION=22.22.0
```
`VITE_API_URL` se inyecta en el **build**, por lo que debe estar configurada antes de desplegar.

### 5. Orden de deploy:
1. ✅ Base de datos en Neon (primero)
2. ✅ Backend (segundo, usar las credenciales de Neon)
3. ✅ Frontend (tercero, usar la URL real del backend)

### 6. Verificación:
1. `GET https://<backend>/api/health` → `200 {"status":"OK",...}` con el campo `branding` (`name` y `logoDataUrl`)
2. En los logs del backend: `Database connected successfully`, `Database models synchronized`, `Belt levels seeded successfully`
3. Abrir el frontend, iniciar sesión con `admin` / `admin123` y comprobar que `GET /api/belts` devuelve 13 cinturones
4. Cambiar la contraseña del usuario admin por defecto

## ⚠️ Notas importantes:
- El backend de Render se "duerme" después de 15 min de inactividad; primera carga 30-60 segundos
- Los cron de alertas son en proceso: en plan Free no son fiables
- Neon Free: 1 GB de almacenamiento, 100 CU-h/mes, 5 GB de egress, escala a cero tras 5 min de inactividad (despierta en ~cientos de ms), sin backups automáticos; **sin caducidad ni pausa por inactividad**
- El *IP Allow* de Neon requiere plan de pago: en Free la DB acepta conexiones desde cualquier IP con credenciales válidas. Usar password fuerte y TLS
- `EMAIL_*` son opcionales; sin SMTP configurado las alertas por correo no funcionan, pero la app arranca
