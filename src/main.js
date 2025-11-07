import { createApp } from 'vue';
import { createPinia } from 'pinia';
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import App from './App.vue';
import router from './router';
import { setupPermissionDirective } from '@/directives/permission';
import { useSettingsStore } from '@/store/settings';
import { applyTheme } from '@/utils/theme';
import '@/styles/index.scss';

const app = createApp(App);

const pinia = createPinia();
app.use(pinia);
app.use(router);
app.use(ElementPlus);
setupPermissionDirective(app);

const settingsStore = useSettingsStore(pinia);
applyTheme(settingsStore.theme);
if (settingsStore.primaryColor) {
  document.documentElement.style.setProperty('--app-primary', settingsStore.primaryColor);
  document.documentElement.style.setProperty('--el-color-primary', settingsStore.primaryColor);
}

app.mount('#app');
