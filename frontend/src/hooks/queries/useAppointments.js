import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { appointmentService } from '@/services/appointmentService';

/**
 * useAppointments — fetch appointments with optional params
 * @param {object} params   - Query params (e.g. { limit: 100 })
 * @param {object} options  - React Query options override
 */
export function useAppointments(params = {}, options = {}) {
  return useQuery({
    queryKey: ['appointments', params],
    queryFn: () => appointmentService.getAll(params),
    select: (data) => data?.data ?? [],
    staleTime: 1000 * 60, // 1 minute
    ...options,
  });
}

/**
 * useCreateAppointment — book a new appointment
 * Automatically invalidates the appointments cache on success.
 */
export function useCreateAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => appointmentService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });
}

/**
 * useUpdateAppointment — confirm / reject / complete an appointment
 * Automatically invalidates the appointments cache on success.
 */
export function useUpdateAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }) => appointmentService.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });
}
