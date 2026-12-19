import { type ReactNode, useEffect, useState } from "react";
import { getMe, loginUser, logoutUser, registerUser, updateMe } from "../services/api";
import type { UserProfile } from "../types/todo";
import { AuthContext } from "./useAuth";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getMe()
      .then((profile) => {
        if (active) setUser(profile);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function login(email: string, password: string) {
    const profile = await loginUser({ email, password });
    setUser(profile);
    return profile;
  }

  async function register(name: string, email: string, password: string) {
    const profile = await registerUser({ name, email, password });
    setUser(profile);
    return profile;
  }

  async function logout() {
    await logoutUser();
    setUser(null);
  }

  async function updateProfile(patch: {
    name?: string;
    phone?: string;
    bio?: string;
    avatarurl?: string;
  }) {
    const updated = await updateMe(patch);
    setUser(updated);
    return updated;
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}
