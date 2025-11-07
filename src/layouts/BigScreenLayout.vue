<template>
  <div class="big-screen-layout">
    <header class="big-screen-layout__header">
      <h1>{{ title }}</h1>
      <div class="big-screen-layout__actions">
        <el-tag type="success">实时监控</el-tag>
        <el-button type="primary" @click="backToAdmin">返回后台</el-button>
      </div>
    </header>
    <main class="big-screen-layout__content">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

const title = computed(() => import.meta.env.VITE_APP_TITLE || '物流管理系统');

const backToAdmin = () => {
  router.push('/dashboard');
};
</script>

<style scoped>
.big-screen-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: radial-gradient(circle at top, #0f1c2e, #070a12 60%);
  color: #dfe8ff;
}

.big-screen-layout__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px 32px;
  backdrop-filter: blur(6px);
}

.big-screen-layout__content {
  flex: 1;
  padding: 24px 32px;
  overflow: auto;
}

.big-screen-layout__actions {
  display: flex;
  gap: 16px;
  align-items: center;
}
</style>
