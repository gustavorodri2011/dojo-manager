# Logo del dojo

El logo del dojo se versiona en esta carpeta: **`logo_mirai.png`**. No se necesita ninguna URL pública.

- **Archivo por defecto**: `assets/logo_mirai.png`, que es el valor de `DEFAULT_LOGO_PATH` en `src/config/dojoConfig.js` y de `DOJO_LOGO_PATH` en `.env.example`.
- **Variable de entorno**: `DOJO_LOGO_PATH` permite indicar otra ruta dentro de `backend/`, por ejemplo `assets/mi-logo.jpg`. Si no se define, se usa `assets/logo_mirai.png`.
- **Formatos admitidos**: `.png`, `.jpg` o `.jpeg` (jsPDF no admite SVG en los recibos).
- **Tamaño máximo**: 200 KiB (204800 bytes). El archivo actual ocupa 203596 bytes, muy cerca del límite; conviene optimizarlo antes de sustituirlo por una imagen mayor. Se recomienda una imagen cuadrada de 256 × 256 px con fondo transparente, para que se vea bien en la web, el favicon, los recibos PDF y los correos.
- **Si no hay archivo**: se muestra el emoji 🥋 y el nombre del dojo.

El backend lee el archivo y lo entrega como `logoDataUrl` (data URI) en `GET /api/health` (campo `branding`) y en `GET /api/config`. El recibo PDF usa ese data URI y los correos lo incrustan como imagen CID, así que no hace falta servir el archivo por HTTP.

Para cambiar el logo basta con reemplazar el archivo (o ajustar `DOJO_LOGO_PATH`) y redesplegar el backend; el Static Site del frontend no necesita reconstruirse.
