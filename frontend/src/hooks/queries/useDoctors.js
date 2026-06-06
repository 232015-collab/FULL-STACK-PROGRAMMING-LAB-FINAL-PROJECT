import { useQuery } from '@tanstack/react-query';
import { doctorService } from '@/services/doctorService';

/**
 * useDoctors — fetch the full public list of doctors.
 * No auth required; used in patient booking form and command palette.
 *
 * @param {object} options - React Query options override
 */
export function useDoctors(options = {}) {
  return useQuery({
    queryKey: ['doctors'],
    queryFn: () => doctorService.getAll(),
    select: (data) => data?.data ?? [],
    staleTime: 1000 * 60 * 5, // 5 minutes — doctor list changes infrequently
    ...options,
  });
}
