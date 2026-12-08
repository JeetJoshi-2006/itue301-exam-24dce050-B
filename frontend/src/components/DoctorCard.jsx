const DoctorCard = ({ doctor, selected, onSelect }) => {
  const videoFee = Math.round(doctor.consultationFee * 0.8);

  return (
    <div
      className={`card doctor-card ${selected ? 'selected' : ''} ${!doctor.isAvailable ? 'unavailable' : ''}`}
      onClick={() => onSelect && onSelect(doctor)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && onSelect) {
          e.preventDefault();
          onSelect(doctor);
        }
      }}
    >
      <div className="card-header">
        <div>
          <h3>{doctor.name}</h3>
          <p className="muted">{doctor.specialization}</p>
        </div>
        <span className={`badge ${doctor.isAvailable ? 'badge-available' : 'badge-unavailable'}`}>
          {doctor.isAvailable ? 'Available' : 'Unavailable'}
        </span>
      </div>

      <div className="doctor-fees">
        <span>In-person: ₹{doctor.consultationFee}</span>
        <span>Video (80%): ₹{videoFee}</span>
      </div>

      {onSelect && (
        <button
          type="button"
          className={`btn btn-sm ${selected ? 'btn-primary' : 'btn-outline'}`}
          disabled={!doctor.isAvailable}
        >
          {!doctor.isAvailable ? 'Currently Unavailable' : selected ? 'Selected' : 'Select Doctor'}
        </button>
      )}
    </div>
  );
};

export default DoctorCard;
