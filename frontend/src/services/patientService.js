import api from '@/lib/api';

/**
 * Patient Service — patient profile management
 */

export const patientService = {
  /** List all patients (admin only) */
  getAll: () =>
    api.get('/patients').then((r) => r.data),

  /** Get a single patient by ID */
  getById: (id) =>
    api.get(`/patients/${id}`).then((r) => r.data),

  /** Get the authenticated patient's own profile */
  getMyProfile: () =>
    api.get('/patients/me').then((r) => r.data),

  /** Register a new patient (admin only) */
  create: (payload) =>
    api.post('/patients', payload).then((r) => r.data),

  /** Update a patient profile */
  update: (id, payload) =>
    api.put(`/patients/${id}`, payload).then((r) => r.data),

  /** Delete a patient (admin only) */
  remove: (id) =>
    api.delete(`/patients/${id}`).then((r) => r.data),
};

export default patientService;
