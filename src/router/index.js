import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/store/auth';
import AdminLayout from '@/layouts/AdminLayout.vue';
import BigScreenLayout from '@/layouts/BigScreenLayout.vue';

const publicRoutes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/pages/login/Login.vue'),
    meta: { requiresAuth: false }
  }
];

const adminChildren = [
  {
    path: 'dashboard',
    name: 'Dashboard',
    component: () => import('@/pages/dashboard/Index.vue'),
    meta: { requiresAuth: true, roles: ['admin', 'manager', 'viewer'] }
  },
  {
    path: 'orders',
    name: 'Orders',
    component: () => import('@/pages/orders/List.vue'),
    meta: { requiresAuth: true, roles: ['admin', 'manager'] }
  },
  {
    path: 'orders/:id',
    name: 'OrderDetail',
    component: () => import('@/pages/orders/Detail.vue'),
    meta: { requiresAuth: true, roles: ['admin', 'manager'] }
  },
  {
    path: 'shipments',
    name: 'Shipments',
    component: () => import('@/pages/shipments/List.vue'),
    meta: { requiresAuth: true, roles: ['admin', 'manager'] }
  },
  {
    path: 'warehouses',
    name: 'Warehouses',
    component: () => import('@/pages/warehouses/Index.vue'),
    meta: { requiresAuth: true, roles: ['admin', 'manager', 'viewer'] }
  },
  {
    path: 'drivers',
    name: 'Drivers',
    component: () => import('@/pages/drivers/Index.vue'),
    meta: { requiresAuth: true, roles: ['admin', 'manager'] }
  },
  {
    path: 'reports',
    name: 'Reports',
    component: () => import('@/pages/reports/Index.vue'),
    meta: { requiresAuth: true, roles: ['admin', 'manager', 'viewer'] }
  },
  {
    path: 'system/users',
    name: 'SystemUsers',
    component: () => import('@/pages/system/users/Index.vue'),
    meta: { requiresAuth: true, roles: ['admin'] }
  },
  {
    path: 'system/roles',
    name: 'SystemRoles',
    component: () => import('@/pages/system/roles/Index.vue'),
    meta: { requiresAuth: true, roles: ['admin'] }
  },
  {
    path: 'system/logs',
    name: 'SystemLogs',
    component: () => import('@/pages/system/logs/Index.vue'),
    meta: { requiresAuth: true, roles: ['admin', 'manager'] }
  },
  {
    path: 'alerts',
    name: 'AlertsCenter',
    component: () => import('@/pages/alerts/Index.vue'),
    meta: { requiresAuth: true, roles: ['admin', 'manager'] }
  }
];

const bigScreenRoutes = [
  {
    path: '',
    name: 'BigScreen',
    component: () => import('@/pages/big-screen/Index.vue'),
    meta: { requiresAuth: true, roles: ['admin', 'manager', 'viewer'] }
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes: [
    ...publicRoutes,
    {
      path: '/',
      redirect: '/dashboard'
    },
    {
      path: '/',
      component: AdminLayout,
      children: adminChildren
    },
    {
      path: '/big-screen',
      component: BigScreenLayout,
      children: bigScreenRoutes
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: () => import('@/pages/NotFound.vue')
    }
  ]
});

// Global guard keeps navigation in sync with auth and live permission updates.
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore();
  const requiresAuth = to.meta.requiresAuth !== false;

  if (!requiresAuth) {
    return next();
  }

  if (!authStore.isAuthenticated) {
    return next({ name: 'Login', query: { redirect: to.fullPath } });
  }

  if (!authStore.user) {
    try {
      await authStore.fetchUserInfo();
    } catch (error) {
      authStore.logout();
      return next({ name: 'Login' });
    }
  }

  if (to.meta.roles && !to.meta.roles.some((role) => authStore.roles.includes(role))) {
    return next({ name: 'Dashboard' });
  }

  return next();
});

export default router;
