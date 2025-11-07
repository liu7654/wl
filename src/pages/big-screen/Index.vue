<template>
  <div class="big-screen">
    <section class="big-screen__row">
      <div class="panel panel--wide">
        <header class="panel__header">
          <h2>实时订单走势</h2>
          <el-tag effect="dark" type="success">更新于 {{ lastUpdate }}</el-tag>
        </header>
        <div ref="ordersChartRef" class="panel__chart"></div>
      </div>
      <div class="panel">
        <header class="panel__header">
          <h2>运输状态</h2>
        </header>
        <div class="panel__content">
          <el-progress type="circle" :percentage="transportRate" :width="160" />
          <div class="panel__stats">
            <p>运输中：{{ realTimeStats.inTransit }}</p>
            <p>已签收：{{ realTimeStats.delivered }}</p>
            <p>异常单：{{ realTimeStats.exception }}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="big-screen__row">
      <div class="panel">
        <header class="panel__header">
          <h2>区域运量</h2>
        </header>
        <div ref="mapChartRef" class="panel__chart"></div>
      </div>
      <div class="panel">
        <header class="panel__header">
          <h2>仓储吞吐量</h2>
        </header>
        <div ref="warehouseChartRef" class="panel__chart"></div>
      </div>
      <div class="panel">
        <header class="panel__header">
          <h2>实时车辆</h2>
        </header>
        <ul class="panel__list">
          <li v-for="vehicle in vehicles" :key="vehicle.plate">
            <span>{{ vehicle.plate }}</span>
            <span>{{ vehicle.location }}</span>
            <el-tag :type="vehicle.status === 'on_duty' ? 'success' : 'warning'" size="small">
              {{ statusLabel(vehicle.status) }}
            </el-tag>
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import * as echarts from 'echarts';
import { useSettingsStore } from '@/store/settings';
import { getDashboardOverview, getShipmentDistribution } from '@/api/dashboard';

const settingsStore = useSettingsStore();
const ordersChartRef = ref(null);
const mapChartRef = ref(null);
const warehouseChartRef = ref(null);
let ordersChart = null;
let mapChart = null;
let warehouseChart = null;
let timer = null;

const lastUpdate = ref('');
const orderTrend = ref([]);
const realTimeStats = reactive({
  inTransit: 0,
  delivered: 0,
  exception: 0
});
const vehicles = ref([]);

const transportRate = computed(() => {
  const total = realTimeStats.inTransit + realTimeStats.delivered;
  if (!total) return 0;
  return Math.round((realTimeStats.delivered / total) * 100);
});

const statusLabel = (status) => {
  const map = {
    on_duty: '执行中',
    idle: '待命',
    offline: '离线'
  };
  return map[status] || status;
};

const fetchBigScreenData = async () => {
  try {
    const [overview, distribution] = await Promise.all([
      getDashboardOverview(),
      getShipmentDistribution()
    ]);
    orderTrend.value = overview.trend || [];
    realTimeStats.inTransit = overview.realTime.inTransit;
    realTimeStats.delivered = overview.realTime.delivered;
    realTimeStats.exception = overview.realTime.exception;
    vehicles.value = overview.vehicles || [];
    renderOrdersChart();
    renderMapChart(distribution.heatmap);
    renderWarehouseChart(distribution.warehouse);
  } catch (error) {
    ElMessage.info('加载实时数据失败，使用示例数据展示');
    orderTrend.value = Array.from({ length: 12 }).map((_, idx) => ({
      time: `${idx + 1}:00`,
      orders: 200 + Math.round(Math.random() * 80)
    }));
    realTimeStats.inTransit = 86;
    realTimeStats.delivered = 214;
    realTimeStats.exception = 4;
    vehicles.value = [
      { plate: '沪A12345', location: '上海闵行', status: 'on_duty' },
      { plate: '沪B98765', location: '苏州吴江', status: 'on_duty' },
      { plate: '沪C66778', location: '杭州滨江', status: 'idle' }
    ];
    renderOrdersChart();
    renderMapChart({
      regions: ['上海', '苏州', '杭州', '南京'],
      times: ['0点', '6点', '12点', '18点'],
      values: [
        [0, 0, 80],
        [0, 1, 120],
        [1, 1, 98],
        [2, 2, 86],
        [3, 3, 130]
      ]
    });
    renderWarehouseChart({
      names: ['上海仓', '苏州仓', '杭州仓'],
      inbound: [320, 280, 240],
      outbound: [280, 260, 210]
    });
  } finally {
    lastUpdate.value = new Date().toLocaleTimeString();
  }
};

const renderOrdersChart = () => {
  if (!ordersChart) {
    ordersChart = echarts.init(ordersChartRef.value);
  }
  ordersChart.setOption({
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: orderTrend.value.map((item) => item.time) },
    yAxis: { type: 'value' },
    series: [
      {
        type: 'line',
        smooth: true,
        areaStyle: {},
        data: orderTrend.value.map((item) => item.orders)
      }
    ]
  });
};

const renderMapChart = (heatmap) => {
  if (!mapChart) {
    mapChart = echarts.init(mapChartRef.value);
  }
  mapChart.setOption({
    tooltip: {},
    visualMap: {
      min: 0,
      max: 200,
      calculable: true,
      orient: 'vertical',
      right: 0,
      top: 20,
      textStyle: { color: '#dbe2ff' }
    },
    xAxis: {
      type: 'category',
      data: heatmap.regions,
      axisLabel: { color: '#dbe2ff' }
    },
    yAxis: {
      type: 'category',
      data: heatmap.times,
      axisLabel: { color: '#dbe2ff' }
    },
    series: [
      {
        type: 'heatmap',
        data: heatmap.values,
        label: { show: true, color: '#fff' }
      }
    ]
  });
};

const renderWarehouseChart = (warehouse) => {
  if (!warehouseChart) {
    warehouseChart = echarts.init(warehouseChartRef.value);
  }
  warehouseChart.setOption({
    color: ['#409EFF', '#67C23A'],
    tooltip: { trigger: 'axis' },
    legend: {
      data: ['入库', '出库'],
      textStyle: { color: '#dbe2ff' }
    },
    grid: { left: 16, right: 16, top: 32, bottom: 32 },
    xAxis: {
      type: 'category',
      data: warehouse.names,
      axisLabel: { color: '#dbe2ff' }
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#dbe2ff' }
    },
    series: [
      { name: '入库', type: 'bar', data: warehouse.inbound },
      { name: '出库', type: 'bar', data: warehouse.outbound }
    ]
  });
};

const setupAutoRefresh = () => {
  clearInterval(timer);
  if (!settingsStore.bigScreenAutoRefresh) return;
  timer = setInterval(fetchBigScreenData, settingsStore.bigScreenRefreshInterval);
};

watch(
  () => settingsStore.bigScreenAutoRefresh,
  () => setupAutoRefresh()
);

watch(
  () => settingsStore.bigScreenRefreshInterval,
  () => setupAutoRefresh()
);

onMounted(() => {
  fetchBigScreenData();
  setupAutoRefresh();
  window.addEventListener('resize', () => {
    ordersChart?.resize();
    mapChart?.resize();
    warehouseChart?.resize();
  });
});

onBeforeUnmount(() => {
  clearInterval(timer);
  ordersChart?.dispose();
  mapChart?.dispose();
  warehouseChart?.dispose();
});
</script>

<style scoped>
.big-screen {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.big-screen__row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
}

.panel {
  background: rgba(16, 30, 60, 0.8);
  border: 1px solid rgba(64, 158, 255, 0.3);
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  min-height: 260px;
  color: #dbe2ff;
}

.panel--wide {
  grid-column: span 2;
}

.panel__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.panel__chart {
  flex: 1;
  min-height: 220px;
}

.panel__content {
  display: flex;
  justify-content: space-around;
  align-items: center;
  flex: 1;
}

.panel__stats {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.panel__list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.panel__list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
