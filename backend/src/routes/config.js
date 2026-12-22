const express = require('express');
const router = express.Router();
const configController = require('../controllers/configController');
const auth = require('../middleware/auth');

router.use(auth);
router.get('/', configController.getConfig);

module.exports = router;
