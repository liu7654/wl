<template>
  <div class="dashboard-page">
    <el-row :gutter="16">
      <el-col :md="6" :sm="12" :xs="24" v-for="card in overviewCards" :key="card.key">
        <el-card shadow="hover" class="dashboard-card">
          <div class="dashboard-card__title">{{ card.title }}</div>
          <div class="dashboard-card__value">{{ card.value }}</div>
          <div class="dashboard-card__trend" :class="{ up: card.trend >= 0, down: card.trend < 0 }">
            环比 {{ Math.abs(card.trend) }}%
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="dashboard-section">
      <el-col :md="16" :xs="24">
        <chart-card title="订单趋势" height="360px">
          <div ref="orderChartRef" class="chart"></div>
        </chart-card>
      </el-col>
      <el-col :md="8" :xs="24">
        <chart-card title="运力占用">
          <el-progress
            type="dashboard"
            :percentage="capacityUsage"
            :color="capacityColor"
            :stroke-width="12"
          />
          <div class="dashboard-center-text">
            当前运力使用率
          </div>
        </chart-card>
      </el-col>
    </el-row>

    <el-row :gutter="16">
      <el-col :md="12" :xs="24">
        <chart-card title="配送区域热力图" height="400px">
          <div ref="heatmapRef" class="chart"></div>
        </chart-card>
      </el-col>
      <el-col :md="12" :xs="24">
        <chart-card title="异常订单分布" height="400px">
          <div ref="exceptionRef" class="chart"></div>
        </chart-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref, computed, watch } from 'vue';
import * as echarts from 'echarts';
import { useDashboardData } from './useDashboardData';
import ChartCard from '@/components/ChartCard.vue';

const orderChartRef = ref(null);
const heatmapRef = ref(null);
const exceptionRef = ref(null);
let orderChart = null;
let heatmapChart = null;
let exceptionChart = null;

const { overviewCards, orderTrend, capacityUsage, heatmapData, exceptionData } = useDashboardData();

const capacityColor = computed(() => {
  if (capacityUsage.value > 85) return '#f56c6c';
  if (capacityUsage.value > 60) return '#e6a23c';
  return '#67c23a';
});

const renderOrderChart = () => {
  if (!orderChartRef.value) return;
  orderChart = orderChart || echarts.init(orderChartRef.value);
  orderChart.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 16, right: 16, top: 32, bottom: 16 },
    xAxis: { type: 'category', data: orderTrend.value.map((item) => item.date) },
    yAxis: { type: 'value' },
    series: [
      {
        type: 'line',
        smooth: true,
        data: orderTrend.value.map((item) => item.value),
        areaStyle: { opacity: 0.2 }
      }
    ]
  });
};

const renderHeatmapChart = () => {
  if (!heatmapRef.value) return;
  heatmapChart = heatmapChart || echarts.init(heatmapRef.value);
  heatmapChart.setOption({
    tooltip: {},
    visualMap: {
      min: 0,
      max: 200,
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: 0
    },
    xAxis: {
      type: 'category',
      data: heatmapData.value.regions,
      splitArea: { show: true }
    },
    yAxis: {
      type: 'category',
      data: heatmapData.value.times,
      splitArea: { show: true }
    },
    series: [
      {
        name: '配送量',
        type: 'heatmap',
        data: heatmapData.value.values,
        label: { show: true },
        emphasis: {
          itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0, 0, 0, 0.5)' }
        }
      }
    ]
  });
};

const renderExceptionChart = () => {
  if (!exceptionRef.value) return;
  exceptionChart = exceptionChart || echarts.init(exceptionRef.value);
  exceptionChart.setOption({
    tooltip: { trigger: 'item' },
    legend: { bottom: 0 },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        label: { show: false, position: 'center' },
        emphasis: {
          label: { show: true, fontSize: 16, fontWeight: 'bold' }
        },
        labelLine: { show: false },
        data: exceptionData.value
      }
    ]
  });
};

const resizeCharts = () => {
  orderChart?.resize();
  heatmapChart?.resize();
  exceptionChart?.resize();
};

onMounted(() => {
  renderOrderChart();
  renderHeatmapChart();
  renderExceptionChart();
  window.addEventListener('resize', resizeCharts);
});

watch(orderTrend, () => renderOrderChart(), { deep: true });
watch(heatmapData, () => renderHeatmapChart(), { deep: true });
watch(exceptionData, () => renderExceptionChart(), { deep: true });

onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeCharts);
  orderChart?.dispose();
  heatmapChart?.dispose();
  exceptionChart?.dispose();
});
</script>

<style scoped>
.dashboard-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.dashboard-card {
  min-height: 120px;
}

.dashboard-card__title {
  font-size: 14px;
  color: var(--el-text-color-secondary);
}

.dashboard-card__value {
  font-size: 28px;
  font-weight: 600;
  margin: 8px 0;
}

.dashboard-card__trend.up {
  color: #67c23a;
}

.dashboard-card__trend.down {
  color: #f56c6c;
}

.dashboard-section {
  align-items: stretch;
}

.chart {
  width: 100%;
  height: 100%;
}

.dashboard-center-text {
  margin-top: 16px;
  text-align: center;
  color: var(--el-text-color-secondary);
}
</style>
