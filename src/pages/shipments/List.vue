<template>
  <div class="shipments-page">
    <el-row :gutter="16">
      <el-col :lg="16" :xs="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>运单列表</span>
              <auth-button type="primary" permission="shipments:create" @click="openCreate">
                创建运单
              </auth-button>
            </div>
          </template>
          <data-table
            :columns="columns"
            :data="shipments"
            :loading="loading"
            :pagination="pagination"
            @page-change="handlePageChange"
          >
            <template #status="{ row }">
              <el-tag :type="statusTag(row.status)">
                {{ statusLabel(row.status) }}
              </el-tag>
            </template>
            <template #actions="{ row }">
              <el-space>
                <auth-button type="primary" link permission="shipments:edit" @click="openEdit(row)">
                  编辑
                </auth-button>
                <auth-button type="danger" link permission="shipments:delete" @click="remove(row)">
                  删除
                </auth-button>
              </el-space>
            </template>
          </data-table>
        </el-card>
      </el-col>
      <el-col :lg="8" :xs="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>配送路线</span>
              <el-switch v-model="showLiveTrack" active-text="实时追踪" />
            </div>
          </template>
          <div ref="routeChartRef" class="route-chart"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog v-model="dialog.visible" :title="dialog.title" width="480px">
      <el-form :model="dialog.form" label-width="90px">
        <el-form-item label="运单号">
          <el-input v-model="dialog.form.shipmentNo" placeholder="请输入运单号" />
        </el-form-item>
        <el-form-item label="司机">
          <el-input v-model="dialog.form.driver" placeholder="请输入司机姓名" />
        </el-form-item>
        <el-form-item label="车辆">
          <el-input v-model="dialog.form.vehicle" placeholder="请输入车辆信息" />
        </el-form-item>
        <el-form-item label="路线">
          <el-input v-model="dialog.form.route" placeholder="例如：上海 -> 杭州" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="dialog.form.status">
            <el-option label="待发车" value="pending" />
            <el-option label="运输中" value="in_transit" />
            <el-option label="已完成" value="completed" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialog.visible = false">取消</el-button>
          <el-button type="primary" :loading="dialog.loading" @click="submitDialog">
            确认
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import * as echarts from 'echarts';
import AuthButton from '@/components/AuthButton.vue';
import DataTable from '@/components/DataTable.vue';
import { getShipments, createShipment, updateShipment, deleteShipment } from '@/api/shipments';

const loading = ref(false);
const shipments = ref([]);
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
});
const showLiveTrack = ref(true);
const routeChartRef = ref(null);
let routeChart = null;
const resizeHandler = () => routeChart?.resize();

const dialog = reactive({
  visible: false,
  title: '',
  loading: false,
  form: {
    id: null,
    shipmentNo: '',
    driver: '',
    vehicle: '',
    route: '',
    status: 'pending'
  }
});

const columns = [
  { label: '运单号', prop: 'shipmentNo', minWidth: 160 },
  { label: '司机', prop: 'driver', minWidth: 120 },
  { label: '车辆', prop: 'vehicle', minWidth: 120 },
  { label: '路线', prop: 'route', minWidth: 180 },
  { label: '状态', slot: 'status', minWidth: 120 },
  { label: '更新时间', prop: 'updatedAt', minWidth: 160 },
  { label: '操作', slot: 'actions', fixed: 'right', minWidth: 160 }
];

const statusTag = (status) => {
  switch (status) {
    case 'pending':
      return 'info';
    case 'in_transit':
      return 'primary';
    case 'completed':
      return 'success';
    default:
      return '';
  }
};

const statusLabel = (status) => {
  const map = {
    pending: '待发车',
    in_transit: '运输中',
    completed: '已完成'
  };
  return map[status] || status;
};

const fetchShipments = async () => {
  loading.value = true;
  try {
    const { items, total } = await getShipments({
      page: pagination.currentPage,
      size: pagination.pageSize
    });
    shipments.value = items;
    pagination.total = total;
  } catch (error) {
    ElMessage.error('获取运单列表失败，已使用示例数据');
    const start = (pagination.currentPage - 1) * pagination.pageSize;
    shipments.value = Array.from({ length: pagination.pageSize }).map((_, idx) => ({
      id: start + idx + 1,
      shipmentNo: `SHP-${start + idx + 1}`,
      driver: ['张三', '李四', '王五'][idx % 3],
      vehicle: ['沪A12345', '沪B66789', '沪C99887'][idx % 3],
      route: ['上海 -> 北京', '上海 -> 杭州', '上海 -> 广州'][idx % 3],
      status: ['pending', 'in_transit', 'completed'][idx % 3],
      updatedAt: '2024-07-12 14:00'
    }));
    pagination.total = 30;
  } finally {
    loading.value = false;
  }
};

const handlePageChange = ({ page, size }) => {
  pagination.currentPage = page;
  pagination.pageSize = size;
  fetchShipments();
};

const resetDialogForm = () => {
  dialog.form = {
    id: null,
    shipmentNo: '',
    driver: '',
    vehicle: '',
    route: '',
    status: 'pending'
  };
};

const openCreate = () => {
  resetDialogForm();
  dialog.title = '创建运单';
  dialog.visible = true;
};

const openEdit = (row) => {
  dialog.form = { ...row };
  dialog.title = '编辑运单';
  dialog.visible = true;
};

const submitDialog = async () => {
  dialog.loading = true;
  try {
    if (dialog.form.id) {
      await updateShipment(dialog.form.id, dialog.form);
      ElMessage.success('更新成功');
    } else {
      await createShipment(dialog.form);
      ElMessage.success('创建成功');
    }
    dialog.visible = false;
    fetchShipments();
  } catch (error) {
    ElMessage.warning('操作失败或使用示例数据');
    dialog.visible = false;
  } finally {
    dialog.loading = false;
  }
};

const remove = (row) => {
  ElMessageBox.confirm(`确认删除运单 ${row.shipmentNo} 吗？`, '提示', {
    type: 'warning'
  })
    .then(async () => {
      try {
        await deleteShipment(row.id);
        ElMessage.success('删除成功');
        fetchShipments();
      } catch (error) {
        ElMessage.info('删除失败或使用示例数据');
      }
    })
    .catch(() => {});
};

const initRouteChart = () => {
  if (!routeChartRef.value) return;
  routeChart = echarts.init(routeChartRef.value);
  routeChart.setOption({
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: ['上海', '南京', '合肥', '郑州', '北京'] },
    yAxis: { type: 'value' },
    series: [
      {
        name: '里程',
        type: 'line',
        smooth: true,
        data: [0, 300, 580, 860, 1180]
      }
    ]
  });
};

onMounted(() => {
  fetchShipments();
  initRouteChart();
  window.addEventListener('resize', resizeHandler);
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeHandler);
  routeChart?.dispose();
});
</script>

<style scoped>
.shipments-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.route-chart {
  width: 100%;
  height: 360px;
}
</style>
