import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@/services/analyticsService';

/**
 * useAdminStats — fetch high-level dashboard stats for the admin portal.
 * Returns { totalDoctors, totalPatients, totalAppointments, pendingAppointments, activeTreatments }
 *
 * @param {object} options - React Query options override
 */
export function useAdminStats(options = {}) {
  return useQuery({
    queryKey: ['adminStats'],
    queryFn: () => analyticsService.getDashboardStats(),
    select: (data) =>
      data?.data ?? {
        totalDoctors: 0,
        totalPatients: 0,
        totalAppointments: 0,
        pendingAppointments: 0,
        activeTreatments: 0,
      },
    staleTime: 1000 * 30, // 30 seconds — stats should be fairly fresh
    ...options,
  });
}

/**
 * useActivityLog — fetch the admin activity log (all system events).
 *
 * @param {object} options - React Query options override
 */
export function useActivityLog(options = {}) {
  return useQuery({
    queryKey: ['activityLog'],
    queryFn: () => analyticsService.getAllActivities(),
    select: (data) => data?.data ?? [],
    staleTime: 1000 * 60,
    ...options,
  });
}
