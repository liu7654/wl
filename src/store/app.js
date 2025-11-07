import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useAppStore = defineStore('app', () => {
  const sidebarCollapsed = ref(false);

  const toggleSidebar = () => {
    sidebarCollapsed.value = !sidebarCollapsed.value;
  };

  const setSidebarCollapsed = (value) => {
    sidebarCollapsed.value = Boolean(value);
  };

  return {
    sidebarCollapsed,
    toggleSidebar,
    setSidebarCollapsed
  };
});
