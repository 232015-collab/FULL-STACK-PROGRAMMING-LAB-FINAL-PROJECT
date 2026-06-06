import api from '@/lib/api';

/**
 * Analytics Service — admin-facing dashboard stats & activity log
 */

export const analyticsService = {
  /** Get high-level dashboard stats (totalDoctors, totalPatients, etc.) */
  getDashboardStats: () =>
    api.get('/dashboard/stats').then((r) => r.data),

  /** Get all activity log entries (admin only) */
  getAllActivities: () =>
    api.get('/activities/all').then((r) => r.data),

  /** Get the authenticated user's own activity log */
  getMyActivities: () =>
    api.get('/activities').then((r) => r.data),
};

export default analyticsService;
