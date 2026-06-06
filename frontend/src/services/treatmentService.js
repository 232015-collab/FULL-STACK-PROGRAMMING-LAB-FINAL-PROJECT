import api from '@/lib/api';

/**
 * Treatment Service — treatment lifecycle management
 */

export const treatmentService = {
  /** List all treatments for the authenticated user (doctor sees assigned; patient sees own) */
  getAll: () =>
    api.get('/treatments').then((r) => r.data),

  /** Get a single treatment record by ID */
  getById: (id) =>
    api.get(`/treatments/${id}`).then((r) => r.data),

  /** Log a new entry onto a treatment (visit | prescription | checkup) */
  logEntry: (treatmentId, payload) =>
    api.post(`/treatments/${treatmentId}/log`, payload).then((r) => r.data),

  /** Update a treatment's top-level status */
  update: (id, payload) =>
    api.put(`/treatments/${id}`, payload).then((r) => r.data),
};

export default treatmentService;
