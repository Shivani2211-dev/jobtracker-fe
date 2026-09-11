import { create } from "zustand";
import type { User } from "@/types";

type AuthState = {
  token: string | null;
  user: User | null;
  setAuth: (token: string, user: User) => void;
  setUser: (user: User) => void;
  logout: () => void;
  hydrate: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  setAuth: (token, user) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    set({ token, user });
  },
  setUser: (user) => {
    localStorage.setItem("user", JSON.stringify(user));
    set({ user });
  },
  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    set({ token: null, user: null });
  },
  hydrate: () => {
    const token = localStorage.getItem("token");
    let user: User | null = null;
    try {
      const rawUser = localStorage.getItem("user");
      user = rawUser ? (JSON.parse(rawUser) as User) : null;
    } catch {
      // Corrupt value from an older build or a manual edit - don't crash the app.
      localStorage.removeItem("user");
    }
    set({ token, user });
  },
}));
