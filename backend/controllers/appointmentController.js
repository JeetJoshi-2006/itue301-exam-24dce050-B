const crypto = require('crypto');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const { appointmentEvents, APPOINTMENT_BOOKED } = require('../events/appointmentEvents');

const ALLOWED_STATUS_TRANSITIONS = {
  booked: ['checked-in', 'cancelled'],
  'checked-in': ['in-consultation', 'cancelled'],
  'in-consultation': ['completed'],
  completed: [],
  cancelled: [],
};

const generateAppointmentNo = () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `MED-${datePart}-${randomPart}`;
};

const createAppointment = async (req, res, next) => {
  try {
    const { doctor, normalizedDate, calculatedFee } = req.bookingContext;
    const { timeSlot, visitType } = req.body;

    const appointment = await Appointment.create({
      appointmentNo: generateAppointmentNo(),
      patientId: req.user._id,
      doctorId: doctor._id,
      date: normalizedDate,
      timeSlot,
      visitType,
      fee: calculatedFee,
      status: 'booked',
    });

    await appointment.populate([
      { path: 'doctorId', select: 'name specialization consultationFee isAvailable' },
      { path: 'patientId', select: 'name email phone' },
    ]);

    // Emit asynchronous reminder event after DB save without delaying HTTP 201
    appointmentEvents.emit(APPOINTMENT_BOOKED, appointment._id);

    return res.status(201).json({
      success: true,
      message: 'Appointment booked successfully.',
      data: appointment,
    });
  } catch (error) {
    next(error);
  }
};

const getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user._id })
      .populate('doctorId', 'name specialization consultationFee isAvailable')
      .sort({ date: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    next(error);
  }
};

const getDoctorAppointments = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor profile not found for this account.',
      });
    }

    const appointments = await Appointment.find({ doctorId: doctor._id })
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialization consultationFee isAvailable')
      .sort({ date: 1, timeSlot: 1 });

    return res.status(200).json({
      success: true,
      doctor,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    next(error);
  }
};

const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    if (appointment.patientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own appointments.',
      });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel an appointment with status "${appointment.status}". Only "booked" appointments can be cancelled.`,
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    await appointment.populate('doctorId', 'name specialization consultationFee isAvailable');

    return res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully.',
      data: appointment,
    });
  } catch (error) {
    next(error);
  }
};

const updateAppointmentStatus = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor || appointment.doctorId.toString() !== doctor._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only update appointments assigned to you.',
      });
    }

    const allowedNext = ALLOWED_STATUS_TRANSITIONS[appointment.status] || [];
    if (allowedNext.length === 0) {
      return res.status(400).json({
        success: false,
        message: `Appointment is already "${appointment.status}" and cannot transition further.`,
      });
    }

    const requestedStatus = req.body?.status;
    const nextStatus = requestedStatus || allowedNext[0];

    if (!allowedNext.includes(nextStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from "${appointment.status}" to "${nextStatus}". Allowed next statuses: ${allowedNext.join(', ')}.`,
      });
    }

    appointment.status = nextStatus;
    await appointment.save();

    await appointment.populate([
      { path: 'patientId', select: 'name email phone' },
      { path: 'doctorId', select: 'name specialization consultationFee isAvailable' },
    ]);

    return res.status(200).json({
      success: true,
      message: `Appointment status updated to "${nextStatus}".`,
      data: appointment,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAppointment,
  getMyAppointments,
  getDoctorAppointments,
  cancelAppointment,
  updateAppointmentStatus,
  ALLOWED_STATUS_TRANSITIONS,
};
