<template>
  <el-button v-permission="permission" v-bind="$attrs">
    <slot />
  </el-button>
</template>

<script setup>
defineOptions({
  inheritAttrs: false
});

defineProps({
  permission: {
    type: [String, Array],
    default: null
  }
});
</script>
