import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';
import AppointmentCard from '../components/AppointmentCard';

const DoctorPanel = () => {
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [togglingAvailability, setTogglingAvailability] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const fetchDoctorData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/appointments/doctor');
      setDoctorProfile(data.doctor || null);
      setAppointments(data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load doctor dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDoctorData();
  }, [fetchDoctorData]);

  const handleToggleAvailability = async () => {
    if (!doctorProfile) return;
    setTogglingAvailability(true);
    setActionError('');
    try {
      const { data } = await api.patch(`/doctors/${doctorProfile._id}`, {
        isAvailable: !doctorProfile.isAvailable,
      });
      setDoctorProfile(data.data);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to update availability.');
    } finally {
      setTogglingAvailability(false);
    }
  };

  const handleUpdateStatus = async (appointmentId, nextStatus) => {
    setActionLoadingId(appointmentId);
    setActionError('');
    try {
      const { data } = await api.patch(`/appointments/${appointmentId}/status`, {
        status: nextStatus,
      });
      const updated = data.data;
      setAppointments((prev) =>
        prev.map((item) => (item._id === appointmentId ? updated : item))
      );
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to update appointment status.');
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Doctor Panel</h1>
          <p className="muted">Manage your clinic availability and patient appointment workflow.</p>
        </div>
      </div>

      {loading && <div className="loading-state">Loading doctor schedule...</div>}

      {!loading && error && (
        <div className="alert alert-error alert-with-action">
          <span>{error}</span>
          <button type="button" className="btn btn-outline btn-sm" onClick={fetchDoctorData}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && doctorProfile && (
        <>
          <div className="card doctor-banner">
            <div>
              <h2>{doctorProfile.name}</h2>
              <p className="muted">
                {doctorProfile.specialization} · Consultation Fee: ₹{doctorProfile.consultationFee}
              </p>
            </div>

            <div className="availability-control">
              <span
                className={`badge ${
                  doctorProfile.isAvailable ? 'badge-available' : 'badge-unavailable'
                }`}
              >
                {doctorProfile.isAvailable ? 'Accepting Bookings' : 'Unavailable'}
              </span>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={togglingAvailability}
                onClick={handleToggleAvailability}
              >
                {togglingAvailability
                  ? 'Updating...'
                  : doctorProfile.isAvailable
                  ? 'Set Unavailable'
                  : 'Set Available'}
              </button>
            </div>
          </div>

          {actionError && <div className="alert alert-error">{actionError}</div>}

          <h2 className="section-title">Assigned Appointments ({appointments.length})</h2>

          {appointments.length === 0 ? (
            <div className="empty-state">No appointments scheduled for you yet.</div>
          ) : (
            <div className="cards-grid">
              {appointments.map((appointment) => (
                <AppointmentCard
                  key={appointment._id}
                  appointment={appointment}
                  mode="doctor"
                  onUpdateStatus={handleUpdateStatus}
                  actionLoadingId={actionLoadingId}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default DoctorPanel;
