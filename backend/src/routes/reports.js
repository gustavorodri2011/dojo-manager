const express = require('express');
const { query, validationResult } = require('express-validator');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  getIncomeReport,
  getMembersReport,
  getOverdueReport,
  getAttendanceReport,
  MONTH_NAMES
} = require('../controllers/reportsController');

const attendanceReportValidation = [
  query('memberId').isInt({ min: 1 }).withMessage('Member ID must be a valid integer'),
  query('month')
    .customSanitizer(value => String(value).toLowerCase().trim())
    .isIn(MONTH_NAMES).withMessage('Month must be a Spanish month name'),
  query('year').optional().isInt({ min: 2000, max: 2100 }).withMessage('Year must be a valid year'),
  query('format').optional().isIn(['json', 'excel']).withMessage('Format must be json or excel')
];

const checkValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }
  next();
};

router.use(auth);

router.get('/income', getIncomeReport);
router.get('/members', getMembersReport);
router.get('/overdue', getOverdueReport);
router.get('/attendance', attendanceReportValidation, checkValidation, getAttendanceReport);

module.exports = router;
