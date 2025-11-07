import { useAuthStore } from '@/store/auth';

const hasPermission = (value, authStore) => {
  if (!value) return true;

  const required = Array.isArray(value) ? value : [value];
  const userPermissions = authStore.permissions;
  const userRoles = authStore.roles;

  return (
    required.some((item) => userPermissions.includes(item)) ||
    required.some((item) => userRoles.includes(item))
  );
};

export const setupPermissionDirective = (app) => {
  app.directive('permission', {
    mounted(el, binding) {
      const authStore = useAuthStore();
      if (!hasPermission(binding.value, authStore)) {
        el.parentNode?.removeChild(el);
      }
    },
    updated(el, binding) {
      const authStore = useAuthStore();
      if (!hasPermission(binding.value, authStore)) {
        el.parentNode?.removeChild(el);
      }
    }
  });
};
