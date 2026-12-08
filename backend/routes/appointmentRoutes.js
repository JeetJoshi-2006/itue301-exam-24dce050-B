const express = require('express');
const {
  createAppointment,
  getMyAppointments,
  getDoctorAppointments,
  cancelAppointment,
  updateAppointmentStatus,
} = require('../controllers/appointmentController');
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');

const router = express.Router();

router.post('/', auth, authorize('patient'), validateAppointment, createAppointment);
router.get('/my', auth, authorize('patient'), getMyAppointments);
router.get('/doctor', auth, authorize('doctor'), getDoctorAppointments);
router.patch('/:id/cancel', auth, authorize('patient'), cancelAppointment);
router.patch('/:id/status', auth, authorize('doctor'), updateAppointmentStatus);

module.exports = router;
