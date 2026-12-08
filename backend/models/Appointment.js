const mongoose = require('mongoose');

const ALLOWED_TIME_SLOTS = [
  '09:00 AM',
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '02:00 PM',
  '02:30 PM',
  '03:00 PM',
  '03:30 PM',
  '04:00 PM',
  '04:30 PM',
];

const ACTIVE_APPOINTMENT_STATUSES = ['booked', 'checked-in', 'in-consultation', 'completed'];

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: {
      type: String,
      required: [true, 'Appointment number is required'],
      unique: true,
      trim: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Patient ID is required'],
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: [true, 'Doctor ID is required'],
    },
    date: {
      type: Date,
      required: [true, 'Appointment date is required'],
    },
    timeSlot: {
      type: String,
      required: [true, 'Time slot is required'],
      enum: {
        values: ALLOWED_TIME_SLOTS,
        message: `Time slot must be one of: ${ALLOWED_TIME_SLOTS.join(', ')}`,
      },
    },
    visitType: {
      type: String,
      required: [true, 'Visit type is required'],
      enum: {
        values: ['in-person', 'video'],
        message: 'Visit type must be in-person or video',
      },
    },
    fee: {
      type: Number,
      required: [true, 'Fee is required'],
      min: [0, 'Fee cannot be negative'],
    },
    status: {
      type: String,
      enum: {
        values: ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'],
        message: 'Invalid appointment status',
      },
      default: 'booked',
    },
  },
  { timestamps: true }
);

// Compound index to support duplicate-slot checks
appointmentSchema.index({ doctorId: 1, date: 1, timeSlot: 1, status: 1 });

// Atomic unique partial index preventing concurrent double-booking of non-cancelled slots
appointmentSchema.index(
  { doctorId: 1, date: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ACTIVE_APPOINTMENT_STATUSES },
    },
  }
);

const Appointment = mongoose.model('Appointment', appointmentSchema);

module.exports = Appointment;
module.exports.ALLOWED_TIME_SLOTS = ALLOWED_TIME_SLOTS;
module.exports.ACTIVE_APPOINTMENT_STATUSES = ACTIVE_APPOINTMENT_STATUSES;
