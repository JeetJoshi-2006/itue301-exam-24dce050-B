const EventEmitter = require('events');

const appointmentEvents = new EventEmitter();
const APPOINTMENT_BOOKED = 'appointment:booked';

module.exports = {
  appointmentEvents,
  APPOINTMENT_BOOKED,
};
