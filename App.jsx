import React, { useState, useEffect } from "react";
import { AppLayout } from '@/layouts/AppLayout';
import { useUIStore } from '@/store/useUIStore';
import Login from "./login";

/**
 * Root component. Its only job beyond rendering the shell is to keep the
 * <html> element's class in sync with the chosen theme: Tailwind is configured
 * with darkMode:'class', so we add `dark` (enables dark: utilities) or `light`
 * (triggers our html.light glass overrides) and remove the other.
 */
export default function App() {
  const theme = useUIStore((s) => s.theme);
  const isLoggedIn = useUIStore((s) => s.isLoggedIn);
  const login = useUIStore((s) => s.login);
  const highContrast = useUIStore((s) => s.highContrast);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(theme);
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    if (highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }
  }, [highContrast]);
  
  if (!isLoggedIn) {
    return (
      <Login
        onLogin={(email) => login(email)}
      />
    );
  }

  return <AppLayout />;
}
