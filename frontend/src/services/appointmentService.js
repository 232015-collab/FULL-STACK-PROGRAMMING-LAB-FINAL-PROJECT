import api from '@/lib/api';

/**
 * Centralized Appointment Service
 * All appointment API calls go through the shared axios instance (with JWT auto-attach)
 */

export const appointmentService = {
  /** Get all appointments for the authenticated user */
  getAll: (params = {}) =>
    api.get('/appointments', { params }).then((r) => r.data),

  /** Get a single appointment by ID */
  getById: (id) =>
    api.get(`/appointments/${id}`).then((r) => r.data),

  /** Book a new appointment (patient) */
  create: (payload) =>
    api.post('/appointments', payload).then((r) => r.data),

  /** Update appointment status (confirm / reject / complete) */
  update: (id, payload) =>
    api.put(`/appointments/${id}`, payload).then((r) => r.data),

  /** Delete an appointment */
  remove: (id) =>
    api.delete(`/appointments/${id}`).then((r) => r.data),
};

export default appointmentService;
