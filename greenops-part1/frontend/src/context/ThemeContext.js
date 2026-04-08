import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('greenops-theme');
    return saved ? JSON.parse(saved) : true;
  });

  useEffect(() => {
    localStorage.setItem('greenops-theme', JSON.stringify(isDarkMode));
    document.body.classList.toggle('light-mode', !isDarkMode);
    document.body.classList.toggle('dark-mode', isDarkMode);
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const theme = {
    isDarkMode,
    toggleTheme,
    colors: isDarkMode ? {
      background: '#0a0f1a',
      backgroundSecondary: '#111827',
      backgroundTertiary: '#1f2937',
      surface: 'rgba(17, 24, 39, 0.8)',
      surfaceHover: 'rgba(31, 41, 55, 0.9)',
      border: 'rgba(34, 197, 94, 0.2)',
      borderHover: 'rgba(34, 197, 94, 0.5)',
      text: '#f9fafb',
      textSecondary: '#9ca3af',
      textMuted: '#6b7280',
      primary: '#22c55e',
      primaryGlow: 'rgba(34, 197, 94, 0.3)',
      success: '#10b981',
      warning: '#f59e0b',
      error: '#ef4444',
      info: '#3b82f6',
      gradient: 'linear-gradient(135deg, #22c55e 0%, #10b981 100%)',
      cardGlass: 'rgba(17, 24, 39, 0.7)',
      neonGreen: '#39ff14',
      neonGreenGlow: '0 0 20px rgba(57, 255, 20, 0.5)',
    } : {
      background: '#f8fafc',
      backgroundSecondary: '#ffffff',
      backgroundTertiary: '#f1f5f9',
      surface: 'rgba(255, 255, 255, 0.9)',
      surfaceHover: 'rgba(241, 245, 249, 0.95)',
      border: 'rgba(34, 197, 94, 0.3)',
      borderHover: 'rgba(34, 197, 94, 0.6)',
      text: '#1f2937',
      textSecondary: '#4b5563',
      textMuted: '#9ca3af',
      primary: '#16a34a',
      primaryGlow: 'rgba(22, 163, 74, 0.2)',
      success: '#059669',
      warning: '#d97706',
      error: '#dc2626',
      info: '#2563eb',
      gradient: 'linear-gradient(135deg, #16a34a 0%, #059669 100%)',
      cardGlass: 'rgba(255, 255, 255, 0.8)',
      neonGreen: '#22c55e',
      neonGreenGlow: '0 0 15px rgba(34, 197, 94, 0.4)',
    }
  };

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeContext;
