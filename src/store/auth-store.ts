import { create } from "zustand";
import type { Profile } from "@/types";

interface AuthState {
  isAuthenticated: boolean;
  userId: string | null;
  profile: Profile | null;
  setAuth: (userId: string) => void;
  setProfile: (profile: Profile) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  userId: null,
  profile: null,
  setAuth: (userId) => set({ isAuthenticated: true, userId }),
  setProfile: (profile) => set({ profile }),
  clearAuth: () => set({ isAuthenticated: false, userId: null, profile: null }),
}));
