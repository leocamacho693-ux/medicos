import { create } from 'zustand';
import { PatientProfile } from '@/types';

interface ActivePatientState {
  activePatient: PatientProfile | null;
  setActivePatient: (patient: PatientProfile | null) => void;
  clearActivePatient: () => void;
}

export const useActivePatientStore = create<ActivePatientState>((set) => ({
  activePatient: null,
  setActivePatient: (patient) => set({ activePatient: patient }),
  clearActivePatient: () => set({ activePatient: null }),
}));
