import { create } from 'zustand';

interface MedicalCenterState {
  activeCenter: string; // 'ALL' or specific center name
  centers: string[];
  setActiveCenter: (center: string) => void;
  addCenter: (newCenter: string) => void;
}

const DEFAULT_CENTERS = [
  'Hospital Universitario San Lucas',
  'Consultorio Privado Dr. Ovalles',
  'Centro Médico Santa Fe',
  'Clínica Sanitas del Valle',
];

export const useMedicalCenterStore = create<MedicalCenterState>((set) => ({
  activeCenter: 'ALL',
  centers: DEFAULT_CENTERS,

  setActiveCenter: (center: string) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('mediconnect_active_center', center);
    }
    set({ activeCenter: center });
  },

  addCenter: (newCenter: string) => {
    set((state) => {
      const trimmed = newCenter.trim();
      if (!trimmed || state.centers.includes(trimmed)) return state;
      const updated = [...state.centers, trimmed];
      return { centers: updated, activeCenter: trimmed };
    });
  },
}));
