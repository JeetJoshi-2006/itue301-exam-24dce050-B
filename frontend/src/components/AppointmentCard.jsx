const STATUS_NEXT_MAP = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

const AppointmentCard = ({
  appointment,
  mode = 'patient',
  onCancel,
  onUpdateStatus,
  actionLoadingId,
}) => {
  const dateStr = appointment.date
    ? new Date(appointment.date).toISOString().split('T')[0]
    : '';
  const isActionBusy = actionLoadingId === appointment._id;
  const nextStatus = STATUS_NEXT_MAP[appointment.status];
  const canCancel = mode === 'patient' && appointment.status === 'booked';

  return (
    <div className="card appointment-card">
      <div className="card-header">
        <div>
          <span className="appointment-no">{appointment.appointmentNo}</span>
          <h3>
            {mode === 'doctor'
              ? appointment.patientId?.name || 'Patient'
              : appointment.doctorId?.name || 'Doctor'}
          </h3>
          <p className="muted">
            {mode === 'doctor'
              ? `${appointment.patientId?.email || ''} ${appointment.patientId?.phone ? `· ${appointment.patientId.phone}` : ''}`
              : appointment.doctorId?.specialization || ''}
          </p>
        </div>

        <span className={`badge status-badge status-${appointment.status}`}>
          {appointment.status}
        </span>
      </div>

      <div className="appointment-meta">
        <div>
          <span className="meta-label">Date</span>
          <strong>{dateStr}</strong>
        </div>
        <div>
          <span className="meta-label">Time Slot</span>
          <strong>{appointment.timeSlot}</strong>
        </div>
        <div>
          <span className="meta-label">Visit Type</span>
          <strong className="capitalize">{appointment.visitType}</strong>
        </div>
        <div>
          <span className="meta-label">Fee</span>
          <strong>₹{appointment.fee}</strong>
        </div>
      </div>

      <div className="card-actions">
        {canCancel && onCancel && (
          <button
            type="button"
            className="btn btn-danger btn-sm"
            disabled={isActionBusy}
            onClick={() => onCancel(appointment._id)}
          >
            {isActionBusy ? 'Cancelling...' : 'Cancel Appointment'}
          </button>
        )}

        {mode === 'doctor' && nextStatus && onUpdateStatus && (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={isActionBusy}
            onClick={() => onUpdateStatus(appointment._id, nextStatus)}
          >
            {isActionBusy ? 'Updating...' : `Mark as ${nextStatus}`}
          </button>
        )}

        {mode === 'doctor' && (appointment.status === 'booked' || appointment.status === 'checked-in') && onUpdateStatus && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={isActionBusy}
            onClick={() => onUpdateStatus(appointment._id, 'cancelled')}
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
};

export default AppointmentCard;
