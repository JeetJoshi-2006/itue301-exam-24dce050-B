import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import DoctorCard from '../components/DoctorCard';
import AppointmentForm from '../components/AppointmentForm';

const BookAppointmentPage = () => {
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookedAppointment, setBookedAppointment] = useState(null);

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const { data } = await api.get('/doctors');
      const list = data.data || [];
      setDoctors(list);
      if (list.length > 0 && !selectedDoctorId) {
        const firstAvailable = list.find((doc) => doc.isAvailable);
        if (firstAvailable) {
          setSelectedDoctorId(firstAvailable._id);
        }
      }
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Failed to load doctors list.');
    } finally {
      setLoading(false);
    }
  }, [selectedDoctorId]);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  const handleBook = async (payload) => {
    setSubmitting(true);
    setSubmitError('');
    setBookedAppointment(null);

    try {
      const { data } = await api.post('/appointments', payload);
      setBookedAppointment(data.data);
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Could not complete booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Book an Appointment</h1>
          <p className="muted">Choose an available specialist, date, time slot, and visit type.</p>
        </div>
        <Link to="/my-appointments" className="btn btn-outline btn-sm">
          View My Appointments
        </Link>
      </div>

      {loading && <div className="loading-state">Loading available doctors...</div>}

      {!loading && loadError && (
        <div className="alert alert-error alert-with-action">
          <span>{loadError}</span>
          <button type="button" className="btn btn-outline btn-sm" onClick={fetchDoctors}>
            Retry
          </button>
        </div>
      )}

      {!loading && !loadError && doctors.length === 0 && (
        <div className="empty-state">No doctors found in the clinic directory.</div>
      )}

      {!loading && !loadError && doctors.length > 0 && (
        <div className="booking-layout">
          <section>
            <h2 className="section-title">Select a Doctor</h2>
            <div className="cards-grid">
              {doctors.map((doctor) => (
                <DoctorCard
                  key={doctor._id}
                  doctor={doctor}
                  selected={selectedDoctorId === doctor._id}
                  onSelect={(doc) => {
                    if (doc.isAvailable) {
                      setSelectedDoctorId(doc._id);
                      setSubmitError('');
                    }
                  }}
                />
              ))}
            </div>
          </section>

          <section>
            {submitError && <div className="alert alert-error">{submitError}</div>}

            {bookedAppointment && (
              <div className="card confirmation-card">
                <span className="badge badge-available">Booking Confirmed</span>
                <h3>{bookedAppointment.appointmentNo}</h3>
                <p>
                  <strong>Doctor:</strong> {bookedAppointment.doctorId?.name} (
                  {bookedAppointment.doctorId?.specialization})
                </p>
                <p>
                  <strong>Date & Slot:</strong>{' '}
                  {new Date(bookedAppointment.date).toISOString().split('T')[0]} ·{' '}
                  {bookedAppointment.timeSlot}
                </p>
                <p>
                  <strong>Visit Type:</strong> {bookedAppointment.visitType}
                </p>
                <p>
                  <strong>Confirmed Fee (Backend Calculated):</strong> ₹{bookedAppointment.fee}
                </p>
                <Link to="/my-appointments" className="btn btn-primary btn-sm">
                  Go to My Appointments
                </Link>
              </div>
            )}

            <AppointmentForm
              doctors={doctors}
              selectedDoctorId={selectedDoctorId}
              onSelectDoctorId={setSelectedDoctorId}
              onSubmit={handleBook}
              submitting={submitting}
            />
          </section>
        </div>
      )}
    </div>
  );
};

export default BookAppointmentPage;
