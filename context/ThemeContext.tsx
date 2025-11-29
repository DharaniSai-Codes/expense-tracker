import React, { createContext, useContext, useEffect, useState } from 'react';
import { ThemeColor, ThemeMode } from '../types';
import { STORAGE_KEYS } from '../constants';

interface ThemeContextType {
  mode: ThemeMode;
  color: ThemeColor;
  toggleMode: () => void;
  setColor: (color: ThemeColor) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const COLOR_MAPS: Record<ThemeColor, Record<number, string>> = {
  blue: {
    50: '#eff6ff', 100: '#dbeafe', 200: '#bfdbfe', 300: '#93c5fd', 400: '#60a5fa',
    500: '#3b82f6', 600: '#2563eb', 700: '#1d4ed8', 800: '#1e40af', 900: '#1e3a8a',
  },
  green: {
    50: '#f0fdf4', 100: '#dcfce7', 200: '#bbf7d0', 300: '#86efac', 400: '#4ade80',
    500: '#22c55e', 600: '#16a34a', 700: '#15803d', 800: '#166534', 900: '#14532d',
  },
  purple: {
    50: '#faf5ff', 100: '#f3e8ff', 200: '#e9d5ff', 300: '#d8b4fe', 400: '#c084fc',
    500: '#a855f7', 600: '#9333ea', 700: '#7e22ce', 800: '#6b21a8', 900: '#581c87',
  },
  orange: {
    50: '#fff7ed', 100: '#ffedd5', 200: '#fed7aa', 300: '#fdba74', 400: '#fb923c',
    500: '#f97316', 600: '#ea580c', 700: '#c2410c', 800: '#9a3412', 900: '#7c2d12',
  }
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<ThemeMode>('light');
  const [color, setColorState] = useState<ThemeColor>('blue');

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME_PREF);
    if (saved) {
      const parsed = JSON.parse(saved);
      setMode(parsed.mode || 'light');
      setColorState(parsed.color || 'blue');
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setMode('dark');
    }
  }, []);

  useEffect(() => {
    // Apply Dark Mode Class
    if (mode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    // Apply CSS Variables for Colors
    const colors = COLOR_MAPS[color];
    const root = document.documentElement;
    Object.entries(colors).forEach(([shade, value]) => {
      root.style.setProperty(`--color-primary-${shade}`, value as string);
    });

    localStorage.setItem(STORAGE_KEYS.THEME_PREF, JSON.stringify({ mode, color }));
  }, [mode, color]);

  const toggleMode = () => setMode(prev => prev === 'light' ? 'dark' : 'light');
  const setColor = (c: ThemeColor) => setColorState(c);

  return (
    <ThemeContext.Provider value={{ mode, color, toggleMode, setColor }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
};