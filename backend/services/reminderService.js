const Appointment = require('../models/Appointment');
const { appointmentEvents, APPOINTMENT_BOOKED } = require('../events/appointmentEvents');

let listenersRegistered = false;

const processReminder = async (appointmentId) => {
  try {
    console.log(`[EventEmitter] Received '${APPOINTMENT_BOOKED}' event for appointment ID: ${appointmentId}`);

    const appointment = await Appointment.findById(appointmentId)
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialization');

    if (!appointment) {
      console.warn(`[ReminderService] Appointment ${appointmentId} not found during reminder processing.`);
      return;
    }

    const patientName = appointment.patientId?.name || 'Unknown Patient';
    const doctorName = appointment.doctorId?.name || 'Unknown Doctor';
    const dateStr = appointment.date.toISOString().split('T')[0];

    // Simulate asynchronous reminder dispatch without blocking HTTP response
    await new Promise((resolve) => setTimeout(resolve, 150));

    console.log(
      `[ReminderService] Reminder dispatched -> Appointment ${appointment.appointmentNo} | Patient: ${patientName} | Doctor: ${doctorName} | Date: ${dateStr} | Slot: ${appointment.timeSlot} | Type: ${appointment.visitType}`
    );
  } catch (error) {
    console.error(`[ReminderService] Failed to process reminder for ${appointmentId}:`, error.message);
  }
};

const registerReminderListeners = () => {
  if (listenersRegistered) return;
  listenersRegistered = true;

  appointmentEvents.on(APPOINTMENT_BOOKED, (appointmentId) => {
    setImmediate(() => {
      processReminder(appointmentId);
    });
  });

  console.log('[ReminderService] EventEmitter listener registered for appointment reminders.');
};

module.exports = {
  registerReminderListeners,
  processReminder,
};
