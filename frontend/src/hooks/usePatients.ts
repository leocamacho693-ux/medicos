import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { PatientProfile } from '@/types';

export function usePatients(search?: string, medicalCenter?: string, page = 1) {
  return useQuery({
    queryKey: ['patients', { search, medicalCenter, page }],
    queryFn: async () => {
      const { data } = await api.get('/patients', {
        params: { search, medicalCenter, page },
      });
      return data.data;
    },
  });
}

export function usePatient(patientId: string) {
  return useQuery<PatientProfile>({
    queryKey: ['patient', patientId],
    queryFn: async () => {
      const { data } = await api.get(`/patients/${patientId}`);
      return data.data;
    },
    enabled: !!patientId,
  });
}

export function useMyPatientProfile() {
  return useQuery<PatientProfile>({
    queryKey: ['my-patient-profile'],
    queryFn: async () => {
      const { data } = await api.get('/patients/me');
      return data.data;
    },
  });
}
