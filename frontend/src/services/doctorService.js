import api from '@/lib/api';

/**
 * Doctor Service — public + protected doctor endpoints
 */

export const doctorService = {
  /** List all doctors (public endpoint, no auth required) */
  getAll: () =>
    api.get('/doctors').then((r) => r.data),

  /** Get a single doctor profile by ID */
  getById: (id) =>
    api.get(`/doctors/${id}`).then((r) => r.data),

  /** Create a new doctor account (admin only) */
  create: (payload) =>
    api.post('/doctors', payload).then((r) => r.data),

  /** Update a doctor profile (admin only) */
  update: (id, payload) =>
    api.put(`/doctors/${id}`, payload).then((r) => r.data),

  /** Delete a doctor (admin only) */
  remove: (id) =>
    api.delete(`/doctors/${id}`).then((r) => r.data),
};

export default doctorService;
