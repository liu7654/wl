<template>
  <div class="admin-layout" :class="{ 'is-collapsed': sidebarCollapsed, 'is-mobile': isMobile }">
    <!-- 左侧菜单：在桌面端固定展示 -->
    <aside v-if="!isMobile" class="admin-layout__sider">
      <div class="admin-layout__logo">
        <span class="admin-layout__logo-text">{{ appTitle }}</span>
      </div>
      <el-menu
        :default-active="activeMenu"
        :collapse="sidebarCollapsed"
        router
        class="admin-layout__menu"
      >
        <template v-for="item in menuItems" :key="item.path">
          <el-sub-menu v-if="item.children" :index="item.path">
            <template #title>
              <span class="admin-layout__menu-text">{{ item.label }}</span>
            </template>
            <el-menu-item
              v-for="child in item.children"
              :key="child.path"
              :index="child.path"
            >
              <span class="admin-layout__menu-text">{{ child.label }}</span>
            </el-menu-item>
          </el-sub-menu>
          <el-menu-item v-else :index="item.path">
            <span class="admin-layout__menu-text">{{ item.label }}</span>
          </el-menu-item>
        </template>
      </el-menu>
    </aside>

    <!-- 移动端抽屉菜单 -->
    <el-drawer
      v-else
      v-model="mobileMenuVisible"
      direction="ltr"
      :with-header="false"
      size="70%"
      class="admin-layout__drawer"
    >
      <div class="admin-layout__logo">
        <span class="admin-layout__logo-text">{{ appTitle }}</span>
      </div>
      <el-menu :default-active="activeMenu" router class="admin-layout__menu" @select="closeMobileMenu">
        <template v-for="item in menuItems" :key="item.path">
          <el-sub-menu v-if="item.children" :index="item.path">
            <template #title>
              <span class="admin-layout__menu-text">{{ item.label }}</span>
            </template>
            <el-menu-item
              v-for="child in item.children"
              :key="child.path"
              :index="child.path"
            >
              <span class="admin-layout__menu-text">{{ child.label }}</span>
            </el-menu-item>
          </el-sub-menu>
          <el-menu-item v-else :index="item.path">
            <span class="admin-layout__menu-text">{{ item.label }}</span>
          </el-menu-item>
        </template>
      </el-menu>
    </el-drawer>

    <section class="admin-layout__main">
      <header class="admin-layout__header">
        <div class="header-left">
          <el-button link class="only-desktop" @click="toggleSidebar">
            <el-icon>
              <Fold v-if="!sidebarCollapsed" />
              <Expand v-else />
            </el-icon>
          </el-button>
          <el-button link class="only-mobile" @click="openMobileMenu">
            <el-icon><Fold /></el-icon>
          </el-button>
        </div>
        <div class="header-right">
          <el-space alignment="center" :size="12">
            <el-select
              v-model="selectedTheme"
              class="header-theme-select"
              size="small"
              @change="handleThemeChange"
            >
              <el-option label="浅色" value="light" />
              <el-option label="深色" value="dark" />
            </el-select>
            <el-color-picker
              v-model="primaryColor"
              show-alpha
              :predefine="predefineColors"
              @change="handlePrimaryChange"
            />
            <span>您好，{{ username }}</span>
            <el-tag type="success">{{ primaryRole }}</el-tag>
            <el-button type="primary" link @click="handleGotoBigScreen">大屏</el-button>
            <el-button type="danger" link @click="logout">退出</el-button>
          </el-space>
        </div>
      </header>
      <main class="admin-layout__content">
        <router-view />
      </main>
    </section>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAppStore } from '@/store/app';
import { useAuthStore } from '@/store/auth';
import { useSettingsStore } from '@/store/settings';
import { Fold, Expand } from '@element-plus/icons-vue';
import { useWindowSize } from '@vueuse/core';

const router = useRouter();
const route = useRoute();
const appStore = useAppStore();
const authStore = useAuthStore();
const settingsStore = useSettingsStore();
const { width } = useWindowSize();
const appTitle = import.meta.env.VITE_APP_TITLE || '物流管理系统';

const menuItems = [
  { label: '仪表盘', path: '/dashboard' },
  { label: '订单管理', path: '/orders' },
  { label: '运单管理', path: '/shipments' },
  { label: '仓储管理', path: '/warehouses' },
  { label: '司机与车辆', path: '/drivers' },
  { label: '统计报表', path: '/reports' },
  {
    label: '系统管理',
    path: '/system',
    children: [
      { label: '用户管理', path: '/system/users' },
      { label: '角色管理', path: '/system/roles' },
      { label: '操作日志', path: '/system/logs' }
    ]
  },
  { label: '预警中心', path: '/alerts' }
];

const activeMenu = computed(() => route.path);
const sidebarCollapsed = computed(() => appStore.sidebarCollapsed);
const username = computed(() => authStore.user?.name || '访客');
const primaryRole = computed(() => authStore.roles[0] || 'viewer');
const isMobile = computed(() => width.value < 992);
const mobileMenuVisible = ref(false);
const selectedTheme = ref(settingsStore.theme);
const primaryColor = computed({
  get: () => settingsStore.primaryColor,
  set: (val) => settingsStore.setPrimaryColor(val)
});

const predefineColors = ['#1677ff', '#2f88ff', '#00b7c2', '#13ce66', '#f56c6c'];

const toggleSidebar = () => {
  appStore.toggleSidebar();
};

const openMobileMenu = () => {
  mobileMenuVisible.value = true;
};

const closeMobileMenu = () => {
  mobileMenuVisible.value = false;
};

// 当路由改变时关闭移动端抽屉，避免页面跳转后菜单未收起
watch(
  () => route.path,
  () => {
    mobileMenuVisible.value = false;
  }
);

watch(isMobile, (value) => {
  if (!value) {
    mobileMenuVisible.value = false;
  }
});

watch(
  () => settingsStore.theme,
  (value) => {
    selectedTheme.value = value;
  }
);

const logout = () => {
  authStore.logout();
  router.replace({ name: 'Login' });
};

const handleGotoBigScreen = () => {
  router.push({ name: 'BigScreen' });
};

const handleThemeChange = (theme) => {
  selectedTheme.value = theme;
  settingsStore.setTheme(theme);
};

const handlePrimaryChange = (color) => {
  settingsStore.setPrimaryColor(color || '#1677ff');
};
</script>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  background: var(--app-bg);
  color: var(--app-text-primary);
  transition: background 0.3s ease;
}

.admin-layout__sider {
  width: 220px;
  background: var(--app-content-bg);
  border-right: 1px solid var(--app-border);
  transition: width 0.2s ease;
}

.admin-layout.is-collapsed .admin-layout__sider {
  width: 64px;
}

.admin-layout__logo {
  display: flex;
  align-items: center;
  height: 56px;
  padding: 0 16px;
  font-weight: 600;
  font-size: 16px;
  border-bottom: 1px solid var(--app-border);
}

.admin-layout__logo-text {
  white-space: nowrap;
}

.admin-layout__menu-text {
  margin-left: 4px;
}

.admin-layout__menu {
  border-right: none;
}

.admin-layout__main {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: var(--app-content-bg);
}

.admin-layout__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 56px;
  padding: 0 20px;
  background: var(--app-content-bg);
  border-bottom: 1px solid var(--app-border);
}

.admin-layout__content {
  flex: 1;
  padding: 20px;
  overflow: auto;
  background: var(--app-bg);
}

.admin-layout.is-mobile .admin-layout__sider {
  display: none;
}

.admin-layout__drawer {
  background: var(--app-content-bg);
}

.header-theme-select {
  width: 90px;
}

@media (max-width: 991px) {
  .admin-layout__header {
    padding: 0 12px;
  }

  .admin-layout__content {
    padding: 12px;
  }
}
</style>
