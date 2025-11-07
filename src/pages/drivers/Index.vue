<template>
  <div class="drivers-page">
    <el-row :gutter="16">
      <el-col :lg="16" :xs="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>司机档案</span>
              <auth-button type="primary" permission="drivers:assign" @click="openAssign">
                调度任务
              </auth-button>
            </div>
          </template>
          <el-table :data="drivers" stripe>
            <el-table-column prop="name" label="姓名" min-width="120" />
            <el-table-column prop="phone" label="联系方式" min-width="160" />
            <el-table-column prop="vehicle" label="车辆" min-width="160" />
            <el-table-column label="状态" min-width="120">
              <template #default="{ row }">
                <el-tag :type="statusTag(row.status)">{{ statusLabel(row.status) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="lastTask" label="最近任务" min-width="200" />
          </el-table>
        </el-card>
      </el-col>
      <el-col :lg="8" :xs="24">
        <el-card>
          <template #header>
            <span>车辆档案</span>
          </template>
          <el-timeline>
            <el-timeline-item
              v-for="vehicle in vehicles"
              :key="vehicle.id"
              :timestamp="vehicle.plate"
              :type="vehicle.status === 'available' ? 'success' : 'info'"
            >
              {{ vehicle.model }} - 载重 {{ vehicle.capacity }} 吨
              <div class="vehicle-status">状态：{{ vehicleStatus(vehicle.status) }}</div>
            </el-timeline-item>
          </el-timeline>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog v-model="assignDialog.visible" title="调度任务" width="480px">
      <el-form :model="assignDialog.form" label-width="90px">
        <el-form-item label="司机">
          <el-select v-model="assignDialog.form.driverId" placeholder="请选择司机">
            <el-option v-for="driver in drivers" :key="driver.id" :label="driver.name" :value="driver.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="车辆">
          <el-select v-model="assignDialog.form.vehicleId" placeholder="请选择车辆">
            <el-option
              v-for="vehicle in vehicles"
              :key="vehicle.id"
              :label="vehicle.plate"
              :value="vehicle.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="任务描述">
          <el-input v-model="assignDialog.form.task" type="textarea" rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="assignDialog.visible = false">取消</el-button>
          <el-button type="primary" :loading="assignDialog.loading" @click="submitAssign">
            确认
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import AuthButton from '@/components/AuthButton.vue';
import { getDrivers, getVehicles, assignDriverTask } from '@/api/drivers';

const drivers = ref([]);
const vehicles = ref([]);

const assignDialog = reactive({
  visible: false,
  loading: false,
  form: {
    driverId: '',
    vehicleId: '',
    task: ''
  }
});

const statusTag = (status) => {
  switch (status) {
    case 'available':
      return 'success';
    case 'busy':
      return 'warning';
    case 'rest':
      return 'info';
    default:
      return '';
  }
};

const statusLabel = (status) => {
  const map = {
    available: '空闲',
    busy: '执行中',
    rest: '休息'
  };
  return map[status] || status;
};

const vehicleStatus = (status) => {
  const map = {
    available: '可用',
    maintenance: '维护中',
    busy: '执行中'
  };
  return map[status] || status;
};

const fetchDrivers = async () => {
  try {
    const { items } = await getDrivers();
    drivers.value = items;
  } catch (error) {
    ElMessage.warning('加载司机数据失败，已使用示例数据');
    drivers.value = [
      {
        id: 1,
        name: '张师傅',
        phone: '13800000001',
        vehicle: '沪A12345',
        status: 'available',
        lastTask: '上海 -> 杭州 生鲜配送'
      },
      {
        id: 2,
        name: '李师傅',
        phone: '13800000002',
        vehicle: '沪B66789',
        status: 'busy',
        lastTask: '苏州 -> 合肥 快消配送'
      }
    ];
  }
};

const fetchVehicles = async () => {
  try {
    const { items } = await getVehicles();
    vehicles.value = items;
  } catch (error) {
    vehicles.value = [
      { id: 1, plate: '沪A12345', model: '冷链厢车', capacity: 5.5, status: 'available' },
      { id: 2, plate: '沪B66789', model: '重型货车', capacity: 10, status: 'busy' },
      { id: 3, plate: '沪C98989', model: '轻型货车', capacity: 3.5, status: 'maintenance' }
    ];
  }
};

const openAssign = () => {
  assignDialog.visible = true;
};

const submitAssign = async () => {
  assignDialog.loading = true;
  try {
    await assignDriverTask(assignDialog.form);
    ElMessage.success('调度成功');
    assignDialog.visible = false;
  } catch (error) {
    ElMessage.info('调度失败或使用示例数据');
    assignDialog.visible = false;
  } finally {
    assignDialog.loading = false;
  }
};

onMounted(() => {
  fetchDrivers();
  fetchVehicles();
});
</script>

<style scoped>
.drivers-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.vehicle-status {
  color: var(--el-text-color-secondary);
  margin-top: 4px;
}
</style>
