<template>
  <el-form :inline="true" :model="internalModel" class="search-form">
    <el-form-item v-for="field in fields" :key="field.prop" :label="field.label">
      <component
        :is="resolveComponent(field)"
        v-model="internalModel[field.prop]"
        v-bind="field.componentProps"
      >
        <template v-if="field.type === 'select'">
          <el-option
            v-for="option in field.options || []"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </template>
      </component>
    </el-form-item>
    <el-form-item>
      <el-button type="primary" :loading="loading" @click="handleSearch">
        查询
      </el-button>
      <el-button @click="handleReset">重置</el-button>
    </el-form-item>
  </el-form>
</template>

<script setup>
import { reactive, watch } from 'vue';

const emit = defineEmits(['update:modelValue', 'search', 'reset']);

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({})
  },
  fields: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  }
});

const internalModel = reactive({ ...props.modelValue });

watch(
  () => props.modelValue,
  (value) => {
    Object.keys(internalModel).forEach((key) => {
      if (!(key in value)) {
        delete internalModel[key];
      }
    });
    Object.assign(internalModel, value);
  }
);

const resolveComponent = (field) => {
  if (field.render) return field.render;
  switch (field.type) {
    case 'select':
      return 'el-select';
    case 'date':
      return 'el-date-picker';
    default:
      return 'el-input';
  }
};

const handleSearch = () => {
  emit('update:modelValue', { ...internalModel });
  emit('search', { ...internalModel });
};

const handleReset = () => {
  Object.keys(internalModel).forEach((key) => {
    internalModel[key] = props.modelValue[key] ?? '';
  });
  emit('update:modelValue', { ...internalModel });
  emit('reset');
};
</script>

<style scoped>
.search-form {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}
</style>
