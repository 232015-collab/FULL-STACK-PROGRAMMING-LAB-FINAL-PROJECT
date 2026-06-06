import { useQuery } from '@tanstack/react-query';
import { treatmentService } from '@/services/treatmentService';

/**
 * usePatientTimeline — derive a sorted timeline array from the patient's treatments.
 *
 * Flattens visits, prescriptions, and checkups from all treatment records into a
 * unified array of timeline items, sorted by date descending.
 *
 * @param {object} options - React Query options override
 */
export function usePatientTimeline(options = {}) {
  return useQuery({
    queryKey: ['patientTimeline'],
    queryFn: () => treatmentService.getAll(),
    select: (data) => {
      const treatments = data?.data ?? [];
      const items = [];

      treatments.forEach((t) => {
        // Visits
        (t.visits ?? []).forEach((v) =>
          items.push({
            id: v._id,
            title: `Consultation: ${v.diagnosis || 'General Visit'}`,
            date: v.date,
            description: v.notes || 'No notes recorded.',
            doctor: t.doctor?.user?.name,
            department: t.doctor?.specialization,
            status: 'completed',
          })
        );

        // Prescriptions
        (t.prescriptions ?? []).forEach((rx) =>
          items.push({
            id: rx._id,
            title: `Prescribed: ${rx.medicationName}`,
            date: rx.startDate || t.createdAt,
            description: `${rx.dosage} — ${rx.frequency} for ${rx.duration}. ${rx.instructions || ''}`,
            doctor: t.doctor?.user?.name,
            status: 'completed',
          })
        );

        // Physical checkups
        (t.physicalCheckups ?? []).forEach((c) =>
          items.push({
            id: c._id,
            title: 'Physical Checkup',
            date: c.date,
            description: `BP: ${c.bloodPressure || '—'} | Pulse: ${c.pulse || '—'} bpm | Temp: ${c.temperature || '—'}°C`,
            doctor: t.doctor?.user?.name,
            status: 'completed',
          })
        );
      });

      // Sort newest first
      return items.sort((a, b) => new Date(b.date) - new Date(a.date));
    },
    staleTime: 1000 * 60,
    ...options,
  });
}
