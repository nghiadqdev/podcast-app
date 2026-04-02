import { create } from 'zustand';

interface SettingsState {
  offlineMode: boolean;
  setOfflineMode: (value: boolean) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  offlineMode: false,
  setOfflineMode: (value) => set({ offlineMode: value }),
}));
