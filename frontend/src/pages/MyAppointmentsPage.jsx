import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import AppointmentCard from '../components/AppointmentCard';

const STATUS_OPTIONS = ['all', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'];
const VISIT_TYPE_OPTIONS = ['all', 'in-person', 'video'];

const MyAppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [visitTypeFilter, setVisitTypeFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/appointments/my');
      setAppointments(data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your appointments.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const handleCancel = async (appointmentId) => {
    setActionLoadingId(appointmentId);
    setActionError('');
    try {
      const { data } = await api.patch(`/appointments/${appointmentId}/cancel`);
      const updated = data.data;
      setAppointments((prev) =>
        prev.map((item) => (item._id === appointmentId ? updated : item))
      );
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to cancel appointment.');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Local filtering without triggering additional API requests
  const filteredAppointments = useMemo(() => {
    return appointments.filter((item) => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const matchesVisitType = visitTypeFilter === 'all' || item.visitType === visitTypeFilter;
      return matchesStatus && matchesVisitType;
    });
  }, [appointments, statusFilter, visitTypeFilter]);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>My Appointments</h1>
          <p className="muted">Track your bookings and filter locally by status and visit type.</p>
        </div>
        <Link to="/book" className="btn btn-primary btn-sm">
          + Book New Appointment
        </Link>
      </div>

      <div className="card filters-bar">
        <div className="form-group">
          <label htmlFor="statusFilter">Filter by Status</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status === 'all' ? 'All Statuses' : status}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="visitTypeFilter">Filter by Visit Type</label>
          <select
            id="visitTypeFilter"
            value={visitTypeFilter}
            onChange={(e) => setVisitTypeFilter(e.target.value)}
          >
            {VISIT_TYPE_OPTIONS.map((type) => (
              <option key={type} value={type}>
                {type === 'all' ? 'All Visit Types' : type}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-summary">
          Showing <strong>{filteredAppointments.length}</strong> of{' '}
          <strong>{appointments.length}</strong> appointments
        </div>
      </div>

      {actionError && <div className="alert alert-error">{actionError}</div>}

      {loading && <div className="loading-state">Loading your appointments...</div>}

      {!loading && error && (
        <div className="alert alert-error alert-with-action">
          <span>{error}</span>
          <button type="button" className="btn btn-outline btn-sm" onClick={fetchAppointments}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && appointments.length === 0 && (
        <div className="empty-state">
          <p>You have not booked any appointments yet.</p>
          <Link to="/book" className="btn btn-primary btn-sm">
            Book Your First Appointment
          </Link>
        </div>
      )}

      {!loading && !error && appointments.length > 0 && filteredAppointments.length === 0 && (
        <div className="empty-state">
          No appointments match the selected filters.
        </div>
      )}

      {!loading && !error && filteredAppointments.length > 0 && (
        <div className="cards-grid">
          {filteredAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment._id}
              appointment={appointment}
              mode="patient"
              onCancel={handleCancel}
              actionLoadingId={actionLoadingId}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyAppointmentsPage;
