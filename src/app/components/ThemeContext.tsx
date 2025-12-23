import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type ThemeType = 'light' | 'dark' | 'ocean' | 'forest' | 'sunset' | 'lavender' | 'cyberpunk';

interface Theme {
  name: string;
  background: string;
  cardBg: string;
  cardBorder: string;
  textPrimary: string;
  textSecondary: string;
  buttonPrimary: string;
  buttonSecondary: string;
  xColor: string;
  oColor: string;
  xBg: string;
  oBg: string;
  xBorder: string;
  oBorder: string;
}

const themes: Record<ThemeType, Theme> = {
  light: {
    name: 'Светлая',
    background: 'from-blue-50 to-purple-50',
    cardBg: 'bg-white',
    cardBorder: 'border-gray-200',
    textPrimary: 'text-gray-900',
    textSecondary: 'text-gray-600',
    buttonPrimary: 'bg-blue-600 hover:bg-blue-700 text-white',
    buttonSecondary: 'bg-gray-100 hover:bg-gray-200 text-gray-900',
    xColor: 'text-blue-600',
    oColor: 'text-purple-600',
    xBg: 'bg-blue-50',
    oBg: 'bg-purple-50',
    xBorder: 'border-blue-500',
    oBorder: 'border-purple-500',
  },
  dark: {
    name: 'Темная',
    background: 'from-gray-900 to-gray-800',
    cardBg: 'bg-gray-800',
    cardBorder: 'border-gray-700',
    textPrimary: 'text-white',
    textSecondary: 'text-gray-300',
    buttonPrimary: 'bg-blue-600 hover:bg-blue-700 text-white',
    buttonSecondary: 'bg-gray-700 hover:bg-gray-600 text-white',
    xColor: 'text-blue-400',
    oColor: 'text-purple-400',
    xBg: 'bg-blue-900',
    oBg: 'bg-purple-900',
    xBorder: 'border-blue-400',
    oBorder: 'border-purple-400',
  },
  ocean: {
    name: 'Океан',
    background: 'from-cyan-100 to-blue-200',
    cardBg: 'bg-white',
    cardBorder: 'border-cyan-300',
    textPrimary: 'text-blue-900',
    textSecondary: 'text-cyan-700',
    buttonPrimary: 'bg-cyan-600 hover:bg-cyan-700 text-white',
    buttonSecondary: 'bg-blue-100 hover:bg-blue-200 text-blue-900',
    xColor: 'text-cyan-600',
    oColor: 'text-blue-600',
    xBg: 'bg-cyan-50',
    oBg: 'bg-blue-50',
    xBorder: 'border-cyan-500',
    oBorder: 'border-blue-500',
  },
  forest: {
    name: 'Лес',
    background: 'from-green-100 to-emerald-200',
    cardBg: 'bg-white',
    cardBorder: 'border-green-300',
    textPrimary: 'text-green-900',
    textSecondary: 'text-emerald-700',
    buttonPrimary: 'bg-green-600 hover:bg-green-700 text-white',
    buttonSecondary: 'bg-emerald-100 hover:bg-emerald-200 text-green-900',
    xColor: 'text-green-600',
    oColor: 'text-emerald-600',
    xBg: 'bg-green-50',
    oBg: 'bg-emerald-50',
    xBorder: 'border-green-500',
    oBorder: 'border-emerald-500',
  },
  sunset: {
    name: 'Закат',
    background: 'from-orange-100 to-pink-200',
    cardBg: 'bg-white',
    cardBorder: 'border-orange-300',
    textPrimary: 'text-orange-900',
    textSecondary: 'text-pink-700',
    buttonPrimary: 'bg-orange-600 hover:bg-orange-700 text-white',
    buttonSecondary: 'bg-pink-100 hover:bg-pink-200 text-orange-900',
    xColor: 'text-orange-600',
    oColor: 'text-pink-600',
    xBg: 'bg-orange-50',
    oBg: 'bg-pink-50',
    xBorder: 'border-orange-500',
    oBorder: 'border-pink-500',
  },
  lavender: {
    name: 'Лаванда',
    background: 'from-purple-100 to-pink-100',
    cardBg: 'bg-white',
    cardBorder: 'border-purple-300',
    textPrimary: 'text-purple-900',
    textSecondary: 'text-pink-700',
    buttonPrimary: 'bg-purple-600 hover:bg-purple-700 text-white',
    buttonSecondary: 'bg-pink-100 hover:bg-pink-200 text-purple-900',
    xColor: 'text-purple-600',
    oColor: 'text-pink-600',
    xBg: 'bg-purple-50',
    oBg: 'bg-pink-50',
    xBorder: 'border-purple-500',
    oBorder: 'border-pink-500',
  },
  cyberpunk: {
    name: 'Киберпанк',
    background: 'from-fuchsia-900 to-cyan-900',
    cardBg: 'bg-black',
    cardBorder: 'border-fuchsia-500',
    textPrimary: 'text-white',
    textSecondary: 'text-cyan-300',
    buttonPrimary: 'bg-fuchsia-600 hover:bg-fuchsia-700 text-white',
    buttonSecondary: 'bg-cyan-900 hover:bg-cyan-800 text-white',
    xColor: 'text-fuchsia-400',
    oColor: 'text-cyan-400',
    xBg: 'bg-fuchsia-900',
    oBg: 'bg-cyan-900',
    xBorder: 'border-fuchsia-400',
    oBorder: 'border-cyan-400',
  },
};

interface ThemeContextType {
  currentTheme: ThemeType;
  theme: Theme;
  setTheme: (theme: ThemeType) => void;
  themes: Record<ThemeType, Theme>;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [currentTheme, setCurrentTheme] = useState<ThemeType>(() => {
    const saved = localStorage.getItem('tic-tac-toe-theme');
    return (saved as ThemeType) || 'light';
  });

  useEffect(() => {
    localStorage.setItem('tic-tac-toe-theme', currentTheme);
  }, [currentTheme]);

  const value: ThemeContextType = {
    currentTheme,
    theme: themes[currentTheme],
    setTheme: setCurrentTheme,
    themes,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}
