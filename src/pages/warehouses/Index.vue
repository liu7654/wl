<template>
  <div class="warehouses-page">
    <el-row :gutter="16">
      <el-col :md="16" :xs="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>仓库列表</span>
              <el-input
                v-model="keyword"
                placeholder="搜索仓库名称"
                clearable
                class="search-input"
                @input="handleSearch"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
            </div>
          </template>
          <el-table :data="filteredWarehouses" stripe>
            <el-table-column prop="name" label="仓库名称" min-width="180" />
            <el-table-column prop="location" label="所在地" min-width="180" />
            <el-table-column prop="capacity" label="容量（m³）" min-width="120" />
            <el-table-column prop="utilization" label="利用率" min-width="120">
              <template #default="{ row }">
                <el-progress :percentage="row.utilization" :stroke-width="12" />
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :md="8" :xs="24">
        <chart-card title="库位分布" height="320px">
          <div ref="storageChartRef" class="chart"></div>
        </chart-card>
        <chart-card title="库存进出趋势" height="320px" style="margin-top: 16px">
          <div ref="flowChartRef" class="chart"></div>
        </chart-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import * as echarts from 'echarts';
import { Search } from '@element-plus/icons-vue';
import ChartCard from '@/components/ChartCard.vue';
import { getWarehouses, getWarehouseInventoryFlow } from '@/api/warehouses';

const warehouses = ref([]);
const keyword = ref('');
const storageChartRef = ref(null);
const flowChartRef = ref(null);
let storageChart = null;
let flowChart = null;
const resizeHandler = () => {
  storageChart?.resize();
  flowChart?.resize();
};

const filteredWarehouses = computed(() =>
  warehouses.value.filter((item) =>
    item.name.toLowerCase().includes(keyword.value.toLowerCase())
  )
);

const handleSearch = () => {
  // 触发 computed 过滤
};

const fetchWarehouses = async () => {
  try {
    const { items } = await getWarehouses();
    warehouses.value = items;
  } catch (error) {
    ElMessage.warning('加载仓库数据失败，已使用示例数据');
    warehouses.value = [
      { id: 1, name: '上海闵行仓', location: '上海市闵行区', capacity: 12000, utilization: 70 },
      { id: 2, name: '北京顺义仓', location: '北京市顺义区', capacity: 10000, utilization: 55 },
      { id: 3, name: '广州番禺仓', location: '广州市番禺区', capacity: 9000, utilization: 80 }
    ];
  }
};

const initStorageChart = () => {
  storageChart = echarts.init(storageChartRef.value);
  storageChart.setOption({
    tooltip: { trigger: 'item' },
    legend: { bottom: 0 },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        data: warehouses.value.map((item) => ({
          name: item.name,
          value: item.capacity * (item.utilization / 100)
        }))
      }
    ]
  });
};

const initFlowChart = async () => {
  try {
    const { items } = await getWarehouseInventoryFlow();
    renderFlowChart(items);
  } catch (error) {
    const mock = Array.from({ length: 7 }).map((_, idx) => ({
      date: `周${idx + 1}`,
      inbound: Math.round(Math.random() * 500),
      outbound: Math.round(Math.random() * 450)
    }));
    renderFlowChart(mock);
  }
};

const renderFlowChart = (data) => {
  flowChart = echarts.init(flowChartRef.value);
  flowChart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: ['入库', '出库'] },
    grid: { top: 32, left: 16, right: 16, bottom: 32 },
    xAxis: { type: 'category', data: data.map((item) => item.date) },
    yAxis: { type: 'value' },
    series: [
      { name: '入库', type: 'bar', data: data.map((item) => item.inbound) },
      { name: '出库', type: 'bar', data: data.map((item) => item.outbound) }
    ]
  });
};

onMounted(async () => {
  await fetchWarehouses();
  initStorageChart();
  await initFlowChart();
  window.addEventListener('resize', resizeHandler);
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeHandler);
  storageChart?.dispose();
  flowChart?.dispose();
});
</script>

<style scoped>
.warehouses-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-input {
  width: 220px;
}

.chart {
  width: 100%;
  height: 100%;
}
</style>
