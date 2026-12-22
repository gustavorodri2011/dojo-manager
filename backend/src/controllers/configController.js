const { getDojoConfig } = require('../config/dojoConfig');

/**
 * Devuelve la configuración de marca del dojo (nombre y logo).
 */
const getConfig = (req, res) => {
  res.json(getDojoConfig());
};

module.exports = {
  getConfig
};
