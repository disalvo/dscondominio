"use client";

import type React from "react";
import { createContext, useState, useContext, useEffect } from "react";
import { useAuthStore } from "../stores/authStore";
import api from "../services/api";

type Theme = "light" | "dark";

type ThemeContextType = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [theme, setThemeState] = useState<Theme>("light");
  const user = useAuthStore((state) => state.user);

  function applyTheme(t: Theme) {
    setThemeState(t);
    localStorage.setItem("theme", t);
    if (t === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }

  async function syncThemeToBackend(t: Theme) {
    const currentUser = useAuthStore.getState().user;
    if (!currentUser?.id) return;
    try {
      await api.put(`/v1/usuarios/updateTema/${currentUser.id}`, { tema: t });
      useAuthStore.getState().setUser({ ...currentUser, tema: t });
    } catch {
      // Silently fail
    }
  }

  useEffect(() => {
    let initialTheme: Theme = "light";

    if (user?.tema) {
      initialTheme = user.tema as Theme;
    } else {
      const savedTheme = localStorage.getItem("theme") as Theme | null;
      initialTheme = savedTheme || "light";
    }

    applyTheme(initialTheme);
  }, [user?.tema]);

  function setTheme(t: Theme) {
    applyTheme(t);
    syncThemeToBackend(t);
  }

  function toggleTheme() {
    setTheme(theme === "light" ? "dark" : "light");
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
