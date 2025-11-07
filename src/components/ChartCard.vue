<template>
  <el-card class="chart-card">
    <template #header>
      <div class="chart-card__header">
        <span class="chart-card__title">{{ title }}</span>
        <slot name="extra" />
      </div>
    </template>
    <div class="chart-card__body" :style="{ height }">
      <slot />
    </div>
  </el-card>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    default: ''
  },
  height: {
    type: String,
    default: '320px'
  }
});
</script>

<style scoped>
.chart-card__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-card__title {
  font-weight: 600;
}

.chart-card__body {
  width: 100%;
}
</style>
