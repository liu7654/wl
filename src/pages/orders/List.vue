<template>
  <div class="orders-page">
    <search-form
      v-model="searchModel"
      :fields="searchFields"
      :loading="loading"
      @search="handleSearch"
      @reset="handleReset"
    />

    <auth-button
      type="primary"
      permission="orders:create"
      class="orders-action"
      @click="handleCreate"
    >
      新建订单
    </auth-button>

    <data-table
      :columns="columns"
      :data="orders"
      :loading="loading"
      :pagination="pagination"
      @page-change="handlePageChange"
    >
      <template #status="{ row }">
        <el-tag :type="statusTagType(row.status)">
          {{ statusLabel(row.status) }}
        </el-tag>
      </template>
      <template #actions="{ row }">
        <el-space>
          <auth-button type="primary" link permission="orders:view" @click="goDetail(row)">
            查看
          </auth-button>
          <auth-button
            type="warning"
            link
            permission="orders:edit"
            @click="openStatusDialog(row)"
          >
            修改状态
          </auth-button>
        </el-space>
      </template>
    </data-table>

    <el-dialog v-model="statusDialog.visible" title="修改订单状态" width="400px">
      <el-form label-width="80px">
        <el-form-item label="订单号">
          <span>{{ statusDialog.record?.orderNo }}</span>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="statusDialog.status" placeholder="请选择状态">
            <el-option label="待发货" value="pending" />
            <el-option label="运输中" value="in_transit" />
            <el-option label="已签收" value="delivered" />
            <el-option label="异常" value="exception" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="statusDialog.visible = false">取消</el-button>
          <el-button type="primary" :loading="statusDialog.loading" @click="submitStatus">
            确认
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import SearchForm from '@/components/SearchForm.vue';
import DataTable from '@/components/DataTable.vue';
import AuthButton from '@/components/AuthButton.vue';
import { getOrders, updateOrderStatus } from '@/api/orders';

const router = useRouter();
const loading = ref(false);
const orders = ref([]);
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
});
const searchModel = ref({
  orderNo: '',
  status: '',
  customer: ''
});

const statusDialog = reactive({
  visible: false,
  record: null,
  status: '',
  loading: false
});

const searchFields = [
  { prop: 'orderNo', label: '订单号', type: 'input' },
  {
    prop: 'status',
    label: '状态',
    type: 'select',
    options: [
      { label: '全部', value: '' },
      { label: '待发货', value: 'pending' },
      { label: '运输中', value: 'in_transit' },
      { label: '已签收', value: 'delivered' },
      { label: '异常', value: 'exception' }
    ]
  },
  { prop: 'customer', label: '客户名称', type: 'input' }
];

const statusLabelMap = {
  pending: '待发货',
  in_transit: '运输中',
  delivered: '已签收',
  exception: '异常'
};

const statusTagType = (status) => {
  switch (status) {
    case 'pending':
      return 'info';
    case 'in_transit':
      return 'primary';
    case 'delivered':
      return 'success';
    case 'exception':
      return 'danger';
    default:
      return '';
  }
};

const statusLabel = (status) => statusLabelMap[status] || status;

const columns = computed(() => [
  { label: '订单号', prop: 'orderNo', minWidth: 160 },
  { label: '客户', prop: 'customer', minWidth: 120 },
  { label: '目的地', prop: 'destination', minWidth: 140 },
  { label: '金额（元）', prop: 'amount', minWidth: 120 },
  { label: '状态', slot: 'status', minWidth: 120 },
  { label: '更新时间', prop: 'updatedAt', minWidth: 160 },
  { label: '操作', slot: 'actions', minWidth: 180, fixed: 'right' }
]);

const fetchOrders = async () => {
  loading.value = true;
  try {
    const params = {
      page: pagination.currentPage,
      size: pagination.pageSize,
      ...searchModel.value
    };
    const { items, total } = await getOrders(params);
    orders.value = items;
    pagination.total = total;
  } catch (error) {
    ElMessage.error('获取订单列表失败，已使用示例数据');
    const start = (pagination.currentPage - 1) * pagination.pageSize;
    orders.value = Array.from({ length: pagination.pageSize }).map((_, idx) => ({
      id: start + idx + 1,
      orderNo: `ORD-${start + idx + 1}`,
      customer: ['盒马', '京东', '申通'][idx % 3],
      destination: ['上海', '北京', '深圳'][idx % 3],
      amount: Math.round(Math.random() * 8000) / 100,
      status: ['pending', 'in_transit', 'delivered'][idx % 3],
      updatedAt: '2024-07-12 12:00'
    }));
    pagination.total = 42;
  } finally {
    loading.value = false;
  }
};

const handlePageChange = ({ page, size }) => {
  pagination.currentPage = page;
  pagination.pageSize = size;
  fetchOrders();
};

const handleSearch = () => {
  pagination.currentPage = 1;
  fetchOrders();
};

const handleReset = () => {
  searchModel.value = { orderNo: '', status: '', customer: '' };
  pagination.currentPage = 1;
  fetchOrders();
};

const goDetail = (row) => {
  router.push({ name: 'OrderDetail', params: { id: row.id } });
};

const openStatusDialog = (row) => {
  statusDialog.record = row;
  statusDialog.status = row.status;
  statusDialog.visible = true;
};

const submitStatus = async () => {
  if (!statusDialog.record) return;
  statusDialog.loading = true;
  try {
    await updateOrderStatus(statusDialog.record.id, statusDialog.status);
    ElMessage.success('更新成功');
    statusDialog.visible = false;
    fetchOrders();
  } catch (error) {
    ElMessage.warning('更新失败或使用示例数据');
    statusDialog.visible = false;
  } finally {
    statusDialog.loading = false;
  }
};

const handleCreate = () => {
  ElMessage.info('请对接实际创建订单逻辑');
};

fetchOrders();
</script>

<style scoped>
.orders-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.orders-action {
  align-self: flex-end;
}
</style>
