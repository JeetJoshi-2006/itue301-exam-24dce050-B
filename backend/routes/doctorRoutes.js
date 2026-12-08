const express = require('express');
const { getDoctors, toggleDoctorAvailability } = require('../controllers/doctorController');
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.get('/', getDoctors);
router.patch('/:id', auth, authorize('doctor'), toggleDoctorAvailability);

module.exports = router;
