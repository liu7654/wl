import { defineStore } from 'pinia';
import { ref } from 'vue';
import { applyTheme, loadInitialTheme, persistTheme } from '@/utils/theme';

const PRIMARY_COLOR_VAR = '--app-primary';
const ELEMENT_PRIMARY_VAR = '--el-color-primary';

export const useSettingsStore = defineStore('settings', () => {
  const theme = ref(loadInitialTheme());
  const primaryColor = ref('#1677ff');
  const bigScreenAutoRefresh = ref(true);
  const bigScreenRefreshInterval = ref(60000);

  const setTheme = (value) => {
    theme.value = value;
    applyTheme(value);
    persistTheme(value);
  };

  const setPrimaryColor = (value) => {
    primaryColor.value = value;
    if (typeof document !== 'undefined') {
      document.documentElement.style.setProperty(PRIMARY_COLOR_VAR, value);
      document.documentElement.style.setProperty(ELEMENT_PRIMARY_VAR, value);
    }
  };

  const setBigScreenAutoRefresh = (value) => {
    bigScreenAutoRefresh.value = Boolean(value);
  };

  const setBigScreenRefreshInterval = (value) => {
    bigScreenRefreshInterval.value = Number(value);
  };

  return {
    theme,
    primaryColor,
    bigScreenAutoRefresh,
    bigScreenRefreshInterval,
    setTheme,
    setPrimaryColor,
    setBigScreenAutoRefresh,
    setBigScreenRefreshInterval
  };
});
