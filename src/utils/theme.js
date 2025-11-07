export const applyTheme = (theme) => {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', theme);
};

export const loadInitialTheme = () => {
  if (typeof window === 'undefined') return 'light';
  return localStorage.getItem('LOGISTICS_THEME') || 'light';
};

export const persistTheme = (theme) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('LOGISTICS_THEME', theme);
};
