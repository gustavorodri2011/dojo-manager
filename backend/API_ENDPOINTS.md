# API Endpoints - Dojo Manager

## Base URL
```
http://localhost:5000/api
```

## Autenticación
Todos los endpoints (excepto login y health) requieren token JWT en el header:
```
Authorization: Bearer <token>
```

---

## 🔐 Autenticación

### POST /auth/login
Autentica un usuario y devuelve token JWT.

**Body:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "admin",
    "email": "admin@dojo.com"
  }
}
```

### GET /auth/profile
Obtiene el perfil del usuario autenticado.

**Response:**
```json
{
  "user": {
    "id": 1,
    "username": "admin",
    "email": "admin@dojo.com"
  }
}
```

---

## 👥 Miembros

### GET /members
Obtiene lista de miembros con filtros opcionales.

**Query Parameters:**
- `search` (string): Búsqueda por nombre o apellido
- `belt` (string): Filtro por cinturón (blanco, amarillo, naranja, verde, azul, marron, negro)
- `active` (boolean): Filtro por estado activo (true/false)

**Response:**
```json
[
  {
    "id": 1,
    "firstName": "Juan",
    "lastName": "Pérez",
    "email": "juan@example.com",
    "phone": "123456789",
    "dateOfBirth": "1990-01-15",
    "joinDate": "2024-01-01",
    "belt": "azul",
    "isActive": true,
    "notes": "Notas del miembro",
    "payments": [
      {
        "id": 1,
        "amount": "50.00",
        "paymentDate": "2024-10-01",
        "monthYear": "2024-10"
      }
    ]
  }
]
```

### GET /members/:id
Obtiene un miembro específico por ID.

**Response:**
```json
{
  "id": 1,
  "firstName": "Juan",
  "lastName": "Pérez",
  "email": "juan@example.com",
  "phone": "123456789",
  "dateOfBirth": "1990-01-15",
  "joinDate": "2024-01-01",
  "belt": "azul",
  "isActive": true,
  "notes": "Notas del miembro",
  "payments": [
    {
      "id": 1,
      "amount": "50.00",
      "paymentDate": "2024-10-01",
      "monthYear": "2024-10",
      "paymentMethod": "efectivo",
      "receiptNumber": "REC-1697123456789"
    }
  ]
}
```

### POST /members
Crea un nuevo miembro.

**Body:**
```json
{
  "firstName": "Juan",
  "lastName": "Pérez",
  "email": "juan@example.com",
  "phone": "123456789",
  "dateOfBirth": "1990-01-15",
  "joinDate": "2024-01-01",
  "belt": "blanco",
  "isActive": true,
  "notes": "Notas opcionales"
}
```

**Response:**
```json
{
  "id": 1,
  "firstName": "Juan",
  "lastName": "Pérez",
  "email": "juan@example.com",
  "phone": "123456789",
  "dateOfBirth": "1990-01-15",
  "joinDate": "2024-01-01",
  "belt": "blanco",
  "isActive": true,
  "notes": "Notas opcionales",
  "createdAt": "2024-10-16T10:30:00.000Z",
  "updatedAt": "2024-10-16T10:30:00.000Z"
}
```

### PUT /members/:id
Actualiza un miembro existente.

**Body:** (campos opcionales)
```json
{
  "firstName": "Juan Carlos",
  "lastName": "Pérez García",
  "belt": "amarillo",
  "isActive": false
}
```

**Response:**
```json
{
  "id": 1,
  "firstName": "Juan Carlos",
  "lastName": "Pérez García",
  "email": "juan@example.com",
  "phone": "123456789",
  "dateOfBirth": "1990-01-15",
  "joinDate": "2024-01-01",
  "belt": "amarillo",
  "isActive": false,
  "notes": "Notas opcionales",
  "createdAt": "2024-10-16T10:30:00.000Z",
  "updatedAt": "2024-10-16T11:00:00.000Z"
}
```

### DELETE /members/:id
Elimina un miembro.

**Response:**
```json
{
  "message": "Member deleted successfully"
}
```

---

## 💰 Pagos

### GET /payments
Obtiene lista de pagos con filtros opcionales.

**Query Parameters:**
- `memberId` (number): Filtro por ID de miembro
- `month` (string): Filtro por mes (01-12)
- `year` (string): Filtro por año (YYYY)

**Response:**
```json
[
  {
    "id": 1,
    "memberId": 1,
    "amount": "50.00",
    "paymentDate": "2024-10-01",
    "monthYear": "2024-10",
    "paymentMethod": "efectivo",
    "notes": "Pago mensual",
    "receiptNumber": "REC-1697123456789",
    "member": {
      "firstName": "Juan",
      "lastName": "Pérez"
    }
  }
]
```

### POST /payments
Registra un nuevo pago.

**Body:**
```json
{
  "memberId": 1,
  "amount": 50.00,
  "monthYear": "2024-10",
  "paymentMethod": "efectivo",
  "notes": "Pago mensual octubre"
}
```

**Response:**
```json
{
  "id": 1,
  "memberId": 1,
  "amount": "50.00",
  "paymentDate": "2024-10-16",
  "monthYear": "2024-10",
  "paymentMethod": "efectivo",
  "notes": "Pago mensual octubre",
  "receiptNumber": "REC-1697123456789",
  "member": {
    "firstName": "Juan",
    "lastName": "Pérez"
  }
}
```

### GET /payments/overdue
Obtiene miembros con pagos atrasados del mes actual.

**Response:**
```json
[
  {
    "id": 2,
    "firstName": "María",
    "lastName": "González",
    "email": "maria@example.com",
    "phone": "987654321",
    "joinDate": "2024-01-15",
    "belt": "verde",
    "isActive": true,
    "payments": []
  }
]
```

### GET /payments/:id/receipt
Genera y descarga el recibo PDF de un pago específico.

**Parameters:**
- `id` (number): ID del pago

**Response:**
- Content-Type: `application/pdf`
- Content-Disposition: `attachment; filename="recibo-{receiptNumber}.pdf"`
- Body: Archivo PDF del recibo

**Contenido del PDF:**
- Encabezado del dojo (nombre configurable y logo del archivo local si existe)
- Información del miembro
- Detalles del pago
- Número de recibo
- Fecha y monto

---

## 🥋 Cinturones

### GET /belts
Devuelve el catálogo de niveles de cinturón ordenados por `order` (13 niveles sembrados por `beltSeeder.js`, desde `blanco` hasta `3er DAN`).

**Response:**
```json
[
  { "id": 1, "name": "blanco", "order": 1, "color": "#F3F4F6" },
  { "id": 2, "name": "naranja", "order": 2, "color": "#FB923C" }
]
```

---

## 📅 Clases y Asistencia

### GET /classes
Obtiene las clases ordenadas por día y hora de inicio.

**Query Parameters:**
- `dayOfWeek` (string): Filtro por día (`lunes` ... `domingo`)
- `active` (boolean): Filtro por estado activo (true/false)

**Response:**
```json
[
  {
    "id": 1,
    "name": "Karate Infantil",
    "description": "Clase para principiantes",
    "instructor": "Sensei García",
    "dayOfWeek": "lunes",
    "startTime": "17:00:00",
    "endTime": "18:00:00",
    "maxCapacity": 20,
    "beltLevel": "todos",
    "isActive": true
  }
]
```

### POST /classes
Crea una nueva clase.

**Body:**
```json
{
  "name": "Karate Infantil",
  "description": "Clase para principiantes",
  "instructor": "Sensei García",
  "dayOfWeek": "lunes",
  "startTime": "17:00",
  "endTime": "18:00",
  "maxCapacity": 20,
  "beltLevel": "todos",
  "isActive": true
}
```

**Response:** `201` con la clase creada.

### PUT /classes/:id
Actualiza una clase existente. **Body:** campos opcionales de la clase. **Response:** la clase actualizada.

### DELETE /classes/:id
Elimina una clase.

**Response:**
```json
{ "message": "Class deleted successfully" }
```

### POST /classes/attendance
Registra la asistencia de una clase en una fecha. **Reemplaza** las asistencias existentes para esa clase y fecha.

**Body:**
```json
{
  "classId": 1,
  "attendanceDate": "2024-10-16",
  "attendances": [
    { "memberId": 1, "status": "presente", "notes": "" },
    { "memberId": 2, "status": "ausente", "notes": "Avisó con anticipación" }
  ]
}
```

`status` admite `presente`, `ausente` o `tardanza`.

**Response:**
```json
{ "message": "Attendance recorded successfully" }
```

### GET /classes/attendance
Obtiene la asistencia de una clase en una fecha concreta, con los datos del miembro desencriptados.

**Query Parameters:**
- `classId` (number): ID de la clase (requerido)
- `date` (string): Fecha en formato `YYYY-MM-DD` (requerido)

**Response:**
```json
[
  {
    "id": 1,
    "memberId": 1,
    "status": "presente",
    "notes": "",
    "member": {
      "id": 1,
      "firstName": "Juan",
      "lastName": "Pérez",
      "email": "juan@example.com"
    }
  }
]
```

---

## 🎓 Graduaciones

### GET /graduations
Lista las graduaciones ordenadas por fecha de examen descendente, con miembro y cinturones de origen/destino.

**Query Parameters:**
- `memberId` (number): Filtro por miembro
- `belt` (string): Filtro por cinturón destino
- `result` (string): Filtro por resultado (`aprobado`, `reprobado`, `pendiente`)

**Response:**
```json
[
  {
    "id": 1,
    "memberId": 1,
    "fromBeltId": 1,
    "toBeltId": 2,
    "examDate": "2024-10-16",
    "examiner": "Sensei García",
    "result": "aprobado",
    "score": 85,
    "notes": "Buen examen",
    "certificateNumber": "CERT-1697123456789",
    "member": { "id": 1, "firstName": "Juan", "lastName": "Pérez", "email": "juan@example.com" },
    "fromBelt": { "id": 1, "name": "blanco", "color": "#F3F4F6" },
    "toBelt": { "id": 2, "name": "naranja", "color": "#FB923C" }
  }
]
```

### POST /graduations
Registra un examen de graduación. Genera automáticamente `certificateNumber` con formato `CERT-<timestamp>` y, si `result` es `aprobado`, **actualiza el cinturón del miembro** a `toBeltId`.

**Body:**
```json
{
  "memberId": 1,
  "fromBeltId": 1,
  "toBeltId": 2,
  "examDate": "2024-10-16",
  "examiner": "Sensei García",
  "result": "aprobado",
  "score": 85,
  "notes": "Buen examen"
}
```

**Response:** `201` con la graduación creada, el miembro y ambos cinturones.

### PUT /graduations/:id
Actualiza una graduación. **Body:** campos opcionales. Si el resultado pasa a `aprobado`, actualiza el cinturón del miembro. Devuelve `404` si no existe.

**Response:** la graduación actualizada con miembro y cinturones.

### DELETE /graduations/:id
Elimina una graduación.

**Response:**
```json
{ "message": "Graduation deleted successfully" }
```

---

## 📷 QR Check-in

### GET /qr/member/:id
Genera el código QR de un miembro para check-in.

**Parameters:**
- `id` (number): ID del miembro

**Response:**
```json
{
  "qrCode": "data:image/png;base64,...",
  "member": { "id": 1, "firstName": "Juan", "lastName": "Pérez", "belt": "azul" }
}
```

El contenido del QR es un JSON con `type: "member_checkin"`, `memberId` y `timestamp`.

### POST /qr/checkin
Procesa un check-in a partir del QR escaneado y registra la asistencia (`status: "presente"`).

**Body:**
```json
{ "qrData": "{\"type\":\"member_checkin\",\"memberId\":1,\"timestamp\":1697123456789}", "classId": 1 }
```

Validaciones: el QR debe ser de tipo `member_checkin`, el miembro debe existir y estar activo, y no puede existir ya un check-in para ese miembro, clase y día.

**Response:**
```json
{
  "success": true,
  "message": "Check-in successful",
  "member": { "firstName": "Juan", "lastName": "Pérez", "belt": "azul" }
}
```

---

## 📧 Alertas

### POST /alerts/send-overdue
Envía recordatorios por email a los miembros activos sin pago en el mes actual.

**Response:**
```json
{
  "message": "Alertas enviadas para el período 2024-10",
  "totalOverdue": 2,
  "sent": 2,
  "failed": 0,
  "noEmail": 0
}
```

### POST /alerts/schedule
Activa o desactiva las tareas programadas de alertas (revisión diaria 9:00 AM y recordatorio semanal viernes 10:00 AM).

**Body:**
```json
{ "enabled": true, "dayOfMonth": 1 }
```

`dayOfMonth` es opcional y admite valores entre 1 y 28.

**Response:**
```json
{ "message": "Alertas automáticas activadas - Diario 9:00 AM y Viernes 10:00 AM", "enabled": true }
```

### GET /alerts/test-email
Comprueba la conexión SMTP configurada.

**Response:**
```json
{ "success": true, "message": "Conexión SMTP exitosa" }
```

---

## 📊 Estadísticas

### GET /stats/dashboard
Estadísticas generales del mes actual.

**Response:**
```json
{
  "totalMembers": 25,
  "activeMembers": 22,
  "overdueMembers": 3,
  "monthlyRevenue": 1250.00,
  "currentMonth": "10/2024"
}
```

### GET /stats/monthly-revenue
Ingresos por mes del año actual, para el gráfico de ingresos.

**Response:**
```json
[
  { "month": 1, "revenue": 1000, "count": 20 },
  { "month": 2, "revenue": 1250, "count": 25 }
]
```

### GET /stats/belt-distribution
Distribución de miembros activos por cinturón.

**Response:**
```json
{
  "blanco": { "count": 8, "color": "#F3F4F6" },
  "azul": { "count": 5, "color": "#3B82F6" }
}
```

### GET /stats/payment-methods
Estadísticas de métodos de pago del mes actual.

**Response:**
```json
{
  "efectivo": { "count": 15, "total": 750.00 },
  "transferencia": { "count": 10, "total": 500.00 }
}
```

---

## 📑 Reportes

Los cuatro reportes aceptan `format=excel` para devolver un archivo `.xlsx` (`Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`) en lugar de JSON.

### GET /reports/income
Reporte de ingresos por período.

**Query Parameters:**
- `startDate` (string): Fecha inicial (`YYYY-MM-DD`)
- `endDate` (string): Fecha final (`YYYY-MM-DD`)
- `format` (string): `json` (por defecto) o `excel`

**Response:**
```json
{
  "period": { "startDate": "2024-10-01", "endDate": "2024-10-31" },
  "totalIncome": 1250.00,
  "totalPayments": 25,
  "payments": [
    {
      "id": 1,
      "amount": 50.00,
      "paymentDate": "2024-10-01",
      "monthYear": "2024-10",
      "paymentMethod": "efectivo",
      "receiptNumber": "REC-1697123456789",
      "member": { "firstName": "Juan", "lastName": "Pérez", "email": "juan@example.com" }
    }
  ]
}
```

### GET /reports/members
Reporte de miembros.

**Query Parameters:**
- `belt` (number): Filtro por ID de cinturón
- `status` (string): `active` o `inactive`
- `format` (string): `json` (por defecto) o `excel`

**Response:**
```json
{
  "filters": { "belt": "", "status": "active" },
  "totalMembers": 25,
  "activeMembers": 22,
  "members": [
    {
      "id": 1,
      "firstName": "Juan",
      "lastName": "Pérez",
      "email": "juan@example.com",
      "phone": "123456789",
      "dateOfBirth": "1990-01-15",
      "joinDate": "2024-01-01",
      "belt": "azul",
      "isActive": true,
      "totalPayments": 10,
      "lastPayment": "2024-10-01"
    }
  ]
}
```

### GET /reports/attendance
Reporte de las asistencias registradas de un miembro en un mes. Solo incluye los registros existentes en `Attendance`; el límite superior del período es exclusivo.

**Query Parameters:**
- `memberId` (number, requerido): ID del miembro
- `month` (string, requerido): nombre del mes en español (`enero` … `diciembre`, sin distinción de mayúsculas)
- `year` (number): año de 2000 a 2100; por defecto el año en curso
- `format` (string): `json` (por defecto) o `excel`

**Response:**
```json
{
  "filters": { "memberId": "1", "month": "octubre", "year": 2024 },
  "member": { "id": 1, "firstName": "Juan", "lastName": "Pérez", "email": "juan@example.com" },
  "period": { "month": "octubre", "year": 2024, "startDate": "2024-10-01", "endDate": "2024-10-31" },
  "totalAttendances": 2,
  "attendances": [
    {
      "id": 1,
      "attendanceDate": "2024-10-02",
      "status": "presente",
      "notes": "",
      "class": {
        "id": 1,
        "name": "Kihon",
        "instructor": "Sensei",
        "dayOfWeek": "miercoles",
        "startTime": "18:00:00",
        "endTime": "19:00:00"
      }
    }
  ]
}
```

Con `format=excel` las columnas son: Fecha, Clase, Día, Hora Inicio, Hora Fin, Estado y Notas. Parámetros inválidos devuelven `400` y un miembro inexistente `404`.

### GET /reports/overdue
Reporte de miembros con pagos atrasados del período actual.

**Query Parameters:**
- `format` (string): `json` (por defecto) o `excel`

**Response:**
```json
{
  "currentPeriod": "2024-10",
  "totalOverdue": 3,
  "members": [
    {
      "id": 2,
      "firstName": "María",
      "lastName": "González",
      "email": "maria@example.com",
      "phone": "987654321",
      "belt": "verde",
      "joinDate": "2024-01-15",
      "lastPayment": null,
      "daysSinceLastPayment": null
    }
  ]
}
```

---

## ⚙️ Configuración

### GET /config
Devuelve la configuración de marca del dojo. Requiere autenticación JWT.

El nombre (`DOJO_NAME`) y el logo (`DOJO_LOGO_PATH`, archivo local del backend; por defecto `assets/logo_mirai.png`) se definen en las variables de entorno del backend; si no se configuran, `name` vale `Dojo Manager` y se usa el archivo `assets/logo_mirai.png` (`logoDataUrl` es `null` si el archivo no existe). El logo se entrega como data URI (`data:image/png;base64,...`) para no depender de una URL pública. Esta misma configuración se expone sin autenticación en el campo `branding` de `GET /health` para que la pantalla de login pueda mostrarla.

**Response:**
```json
{
  "name": "Dojo Manager",
  "logoDataUrl": "data:image/png;base64,..."
}
```

---

## 🏥 Health Check

### GET /health
Verifica el estado de la API.

**Response:**
```json
{
  "status": "OK",
  "message": "Dojo API is running",
  "branding": {
    "name": "Dojo Manager",
    "logoDataUrl": "data:image/png;base64,..."
  },
  "timestamp": "2024-10-16T10:30:00.000Z"
}
```

---

## 🔒 Seguridad y Encriptación

### Campos Encriptados
Los siguientes campos se almacenan encriptados en la base de datos:
- `firstName` (nombre)
- `lastName` (apellido)
- `phone` (teléfono)
- `notes` (notas)

### Campos No Encriptados
- `email` (correo electrónico)
- Todos los demás campos del sistema

### Autenticación
- Todas las rutas (excepto `/auth/login` y `/health`) requieren autenticación JWT
- El token debe enviarse en el header `Authorization: Bearer <token>`
- Los tokens expiran según la configuración `JWT_EXPIRES_IN` (por defecto 7 días)

---

## 📝 Códigos de Error

- `200` - OK
- `201` - Created
- `400` - Bad Request (datos inválidos)
- `401` - Unauthorized (token inválido o faltante)
- `404` - Not Found (recurso no encontrado)
- `500` - Internal Server Error

---

## 📄 Generación de PDFs

### Recibos de Pago
Los recibos PDF incluyen:
- Nombre del dojo (`DOJO_NAME`) y logo (`DOJO_LOGO_PATH`) si el archivo existe; se usa el mismo data URI que entrega `/api/config`
- Datos del miembro (desencriptados)
- Información completa del pago
- Número de recibo único
- Formato profesional para impresión

---

**Última actualización:** 22 de Diciembre, 2026
