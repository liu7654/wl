<template>
  <div class="data-table">
    <el-table :data="data" v-loading="loading" border style="width: 100%">
      <el-table-column
        v-for="column in columns"
        :key="column.prop || column.label"
        v-bind="column"
      >
        <template v-if="column.slot" #default="scope">
          <slot :name="column.slot" v-bind="scope" />
        </template>
      </el-table-column>
    </el-table>
    <div v-if="showPagination && pagination" class="data-table__pagination">
      <el-pagination
        background
        layout="sizes, prev, pager, next, total"
        :current-page="pagination.currentPage"
        :page-size="pagination.pageSize"
        :page-sizes="pagination.pageSizes || [10, 20, 50, 100]"
        :total="pagination.total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup>
const emit = defineEmits(['update:currentPage', 'update:pageSize', 'page-change']);

const props = defineProps({
  columns: {
    type: Array,
    default: () => []
  },
  data: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  },
  pagination: {
    type: Object,
    default: null
  },
  showPagination: {
    type: Boolean,
    default: true
  }
});

const handleSizeChange = (size) => {
  emit('update:pageSize', size);
  emit('page-change', { page: props.pagination.currentPage, size });
};

const handleCurrentChange = (page) => {
  emit('update:currentPage', page);
  emit('page-change', { page, size: props.pagination.pageSize });
};
</script>

<style scoped>
.data-table {
  width: 100%;
}

.data-table__pagination {
  display: flex;
  justify-content: flex-end;
  padding: 16px 0;
}
</style>
