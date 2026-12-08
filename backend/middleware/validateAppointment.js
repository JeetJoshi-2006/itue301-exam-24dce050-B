const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const { ALLOWED_TIME_SLOTS } = require('../models/Appointment');

const normalizeDateOnly = (dateInput) => {
  if (typeof dateInput !== 'string' && !(dateInput instanceof Date)) {
    return null;
  }
  const str = typeof dateInput === 'string' ? dateInput.trim() : dateInput.toISOString().split('T')[0];
  const datePart = str.includes('T') ? str.split('T')[0] : str;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
    return null;
  }
  const parsed = new Date(`${datePart}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().split('T')[0] !== datePart) {
    return null;
  }
  return parsed;
};

const getTodayUtcMidnight = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return new Date(`${year}-${month}-${day}T00:00:00.000Z`);
};

const validateAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;

    if (!doctorId || !date || !timeSlot || !visitType) {
      return res.status(400).json({
        success: false,
        message: 'doctorId, date, timeSlot, and visitType are all required.',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(doctorId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid doctorId format.',
      });
    }

    if (!ALLOWED_TIME_SLOTS.includes(timeSlot)) {
      return res.status(400).json({
        success: false,
        message: `Invalid timeSlot. Allowed slots: ${ALLOWED_TIME_SLOTS.join(', ')}`,
      });
    }

    if (!['in-person', 'video'].includes(visitType)) {
      return res.status(400).json({
        success: false,
        message: 'visitType must be either "in-person" or "video".',
      });
    }

    const normalizedDate = normalizeDateOnly(date);
    if (!normalizedDate) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format. Expected YYYY-MM-DD.',
      });
    }

    const todayUtc = getTodayUtcMidnight();
    if (normalizedDate < todayUtc) {
      return res.status(400).json({
        success: false,
        message: 'Cannot book an appointment for a past date.',
      });
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Selected doctor was not found.',
      });
    }

    if (!doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Selected doctor is currently unavailable for appointments.',
      });
    }

    const existingBooking = await Appointment.findOne({
      doctorId: doctor._id,
      date: normalizedDate,
      timeSlot,
      status: { $ne: 'cancelled' },
    });

    if (existingBooking) {
      return res.status(409).json({
        success: false,
        message: 'This doctor is already booked for the selected date and time slot.',
      });
    }

    // Backend calculates fee: 100% for in-person, 80% rounded to nearest rupee for video
    const calculatedFee =
      visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee;

    req.bookingContext = {
      doctor,
      normalizedDate,
      calculatedFee,
    };

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = validateAppointment;
