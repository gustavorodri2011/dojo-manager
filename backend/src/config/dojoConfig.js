/**
 * Configuración de marca del dojo.
 * Fuente única de verdad para el nombre y el logo en PDFs, correos, health check
 * y en el frontend a través de GET /api/config y GET /api/health.
 * El logo es un archivo local del backend; se reparte como data URI para no
 * necesitar una URL pública ni una ruta nueva sin autenticación.
 */
const fs = require('fs');
const path = require('path');

const DEFAULT_DOJO_NAME = 'Dojo Manager';
const DEFAULT_LOGO_PATH = 'assets/logo_mirai.png';
const MAX_LOGO_BYTES = 200 * 1024;
const BACKEND_ROOT = path.resolve(__dirname, '../..');
const MIME_TYPES = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' };

const getDojoName = () => process.env.DOJO_NAME?.trim() || DEFAULT_DOJO_NAME;

/**
 * Resuelve la ruta del logo dentro del backend y la valida una sola vez.
 */
const resolveLogoPath = () => {
  const value = process.env.DOJO_LOGO_PATH?.trim() || DEFAULT_LOGO_PATH;
  const resolved = path.resolve(BACKEND_ROOT, value);

  if (!resolved.startsWith(BACKEND_ROOT + path.sep)) {
    console.warn('DOJO_LOGO_PATH must point to a file inside the backend; logo disabled');
    return null;
  }

  if (!MIME_TYPES[path.extname(resolved).toLowerCase()]) {
    console.warn('DOJO_LOGO_PATH must be a png, jpg or jpeg file; logo disabled');
    return null;
  }

  return resolved;
};

const LOGO_PATH = resolveLogoPath();
const LOGO_MIME = LOGO_PATH ? MIME_TYPES[path.extname(LOGO_PATH).toLowerCase()] : null;
let cachedLogo = { key: null, dataUrl: null };

/**
 * Devuelve el logo como data URI, con caché invalidada por fecha y tamaño.
 * Si no hay archivo o no es válido, devuelve null y se usa el emoji 🥋.
 * @returns {string|null}
 */
const getLogoDataUrl = () => {
  if (!LOGO_PATH || !fs.existsSync(LOGO_PATH)) {
    return null;
  }

  try {
    const stats = fs.statSync(LOGO_PATH);
    if (!stats.isFile() || stats.size === 0 || stats.size > MAX_LOGO_BYTES) {
      console.warn('Dojo logo is empty or too large; logo disabled');
      return null;
    }

    const key = `${stats.mtimeMs}:${stats.size}`;
    if (cachedLogo.key === key) {
      return cachedLogo.dataUrl;
    }

    const dataUrl = `data:${LOGO_MIME};base64,${fs.readFileSync(LOGO_PATH).toString('base64')}`;
    cachedLogo = { key, dataUrl };
    return dataUrl;
  } catch (error) {
    console.warn('Could not read dojo logo:', error.message);
    return null;
  }
};

const getLogoPath = () => LOGO_PATH;

const getDojoConfig = () => ({
  name: getDojoName(),
  logoDataUrl: getLogoDataUrl()
});

module.exports = {
  getDojoConfig,
  getLogoPath,
  MAX_LOGO_BYTES
};
