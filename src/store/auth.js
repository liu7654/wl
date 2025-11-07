import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { loginRequest, getUserInfo } from '@/api/auth';
import { PermissionSocket } from '@/utils/websocket';

const TOKEN_KEY = 'LOGISTICS_TOKEN';

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem(TOKEN_KEY) || '');
  const user = ref(null);
  const permissionSocket = ref(null);

  const isAuthenticated = computed(() => Boolean(token.value));
  const roles = computed(() => (user.value?.roles ? [...user.value.roles] : []));
  const permissions = computed(() => (user.value?.permissions ? [...user.value.permissions] : []));

  const setToken = (value) => {
    token.value = value;
    if (value) {
      localStorage.setItem(TOKEN_KEY, value);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
    permissionSocket.value?.updateToken(value);
  };

  // 建立 WebSocket 通道以便实时更新权限。
  const connectPermissionSocket = () => {
    if (!token.value) return;
    if (permissionSocket.value) {
      permissionSocket.value.stop();
    }
    permissionSocket.value = new PermissionSocket({
      url: import.meta.env.VITE_WS_BASE,
      token: token.value,
      onMessage: (message) => {
        if (message.type === 'permission:update') {
          user.value = {
            ...user.value,
            roles: message.payload.roles,
            permissions: message.payload.permissions
          };
        }
      },
      onError: (error) => {
        console.error('Permission socket error', error);
      }
    });
    permissionSocket.value.connect();
  };

  const fetchUserInfo = async () => {
    if (!token.value) return;
    const { user: userInfo } = await getUserInfo();
    user.value = userInfo;
    connectPermissionSocket();
  };

  const login = async (credentials) => {
    const { token: accessToken, user: userInfo } = await loginRequest(credentials);
    setToken(accessToken);
    user.value = userInfo;
    connectPermissionSocket();
  };

  const logout = () => {
    setToken('');
    user.value = null;
    permissionSocket.value?.stop();
    permissionSocket.value = null;
  };

  return {
    token,
    user,
    isAuthenticated,
    roles,
    permissions,
    setToken,
    fetchUserInfo,
    login,
    logout
  };
});
