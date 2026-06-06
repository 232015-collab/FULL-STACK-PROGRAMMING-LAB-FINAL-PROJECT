import { useQuery } from '@tanstack/react-query';
import { patientService } from '@/services/patientService';

/**
 * usePatients — fetch all patient profiles.
 * Restricted to admins and doctors.
 *
 * @param {object} options - React Query options override
 */
export function usePatients(options = {}) {
  return useQuery({
    queryKey: ['patients'],
    queryFn: () => patientService.getAll(),
    select: (data) => data?.data ?? [],
    staleTime: 1000 * 60 * 2, // 2 minutes
    ...options,
  });
}
