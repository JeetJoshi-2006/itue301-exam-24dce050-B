import { useState } from 'react';

export const ALLOWED_TIME_SLOTS = [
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

const getTodayInputValue = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const AppointmentForm = ({ doctors, selectedDoctorId, onSelectDoctorId, onSubmit, submitting }) => {
  const [date, setDate] = useState(getTodayInputValue());
  const [timeSlot, setTimeSlot] = useState(ALLOWED_TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [validationError, setValidationError] = useState('');

  const selectedDoctor = doctors.find((d) => d._id === selectedDoctorId) || null;
  const estimatedFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidationError('');

    if (!selectedDoctorId) {
      setValidationError('Please select a doctor.');
      return;
    }

    if (!date) {
      setValidationError('Please choose an appointment date.');
      return;
    }

    if (date < getTodayInputValue()) {
      setValidationError('Past dates are not allowed.');
      return;
    }

    onSubmit({
      doctorId: selectedDoctorId,
      date,
      timeSlot,
      visitType,
    });
  };

  return (
    <form className="card booking-form" onSubmit={handleSubmit}>
      <h2>Book an Appointment</h2>

      {validationError && <div className="alert alert-error">{validationError}</div>}

      <div className="form-group">
        <label htmlFor="doctorId">Doctor</label>
        <select
          id="doctorId"
          value={selectedDoctorId}
          onChange={(e) => onSelectDoctorId(e.target.value)}
          required
        >
          <option value="">-- Choose a doctor --</option>
          {doctors.map((doc) => (
            <option key={doc._id} value={doc._id} disabled={!doc.isAvailable}>
              {doc.name} ({doc.specialization}) — ₹{doc.consultationFee}
              {!doc.isAvailable ? ' [Unavailable]' : ''}
            </option>
          ))}
        </select>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="date">Date</label>
          <input
            id="date"
            type="date"
            min={getTodayInputValue()}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="timeSlot">Time Slot</label>
          <select
            id="timeSlot"
            value={timeSlot}
            onChange={(e) => setTimeSlot(e.target.value)}
            required
          >
            {ALLOWED_TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-group">
        <label>Visit Type</label>
        <div className="radio-group">
          <label className="radio-option">
            <input
              type="radio"
              name="visitType"
              value="in-person"
              checked={visitType === 'in-person'}
              onChange={(e) => setVisitType(e.target.value)}
            />
            <span>In-person (100% fee)</span>
          </label>
          <label className="radio-option">
            <input
              type="radio"
              name="visitType"
              value="video"
              checked={visitType === 'video'}
              onChange={(e) => setVisitType(e.target.value)}
            />
            <span>Video (80% fee)</span>
          </label>
        </div>
      </div>

      {estimatedFee !== null && (
        <div className="fee-preview">
          <span>Estimated Consultation Fee:</span>
          <strong>₹{estimatedFee}</strong>
          <small>(Final fee is verified by backend on booking)</small>
        </div>
      )}

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? 'Booking...' : 'Confirm Booking'}
      </button>
    </form>
  );
};

export default AppointmentForm;
