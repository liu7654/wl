<template>
  <div class="reports-page">
    <search-form
      v-model="searchModel"
      :fields="fields"
      :loading="loading"
      @search="loadReports"
      @reset="resetForm"
    />

    <el-row :gutter="16">
      <el-col :md="8" :xs="24" v-for="card in summaryCards" :key="card.key">
        <el-card class="summary-card">
          <div class="summary-card__title">{{ card.title }}</div>
          <div class="summary-card__value">{{ card.value }}</div>
          <div class="summary-card__sub">{{ card.desc }}</div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16">
      <el-col :md="16" :xs="24">
        <chart-card title="订单量 / 异常趋势" height="360px">
          <div ref="trendChartRef" class="chart"></div>
        </chart-card>
      </el-col>
      <el-col :md="8" :xs="24">
        <chart-card title="异常类型占比" height="360px">
          <div ref="pieChartRef" class="chart"></div>
        </chart-card>
      </el-col>
    </el-row>

    <el-card>
      <template #header>
        <div class="card-header">
          <span>异常订单</span>
          <auth-button type="primary" permission="reports:export" @click="exportReport">
            导出 CSV
          </auth-button>
        </div>
      </template>
      <el-table :data="exceptions" v-loading="loading" stripe>
        <el-table-column prop="orderNo" label="订单号" min-width="160" />
        <el-table-column prop="type" label="异常类型" min-width="120" />
        <el-table-column prop="description" label="描述" min-width="200" />
        <el-table-column prop="createdAt" label="发生时间" min-width="160" />
        <el-table-column prop="status" label="状态" min-width="120" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import * as echarts from 'echarts';
import SearchForm from '@/components/SearchForm.vue';
import ChartCard from '@/components/ChartCard.vue';
import AuthButton from '@/components/AuthButton.vue';
import { getReportSummary, getExceptionOrders } from '@/api/reports';

const loading = ref(false);
const searchModel = ref({
  range: '',
  type: ''
});

const fields = [
  {
    prop: 'range',
    label: '时间范围',
    type: 'date',
    componentProps: {
      type: 'daterange',
      'start-placeholder': '开始日期',
      'end-placeholder': '结束日期',
      clearable: true
    }
  },
  {
    prop: 'type',
    label: '报表类型',
    type: 'select',
    options: [
      { label: '全部', value: '' },
      { label: '订单', value: 'order' },
      { label: '运输', value: 'shipment' }
    ]
  }
];

const summaryCards = ref([]);
const exceptions = ref([]);
const trendChartRef = ref(null);
const pieChartRef = ref(null);
let trendChart = null;
let pieChart = null;
const resizeHandler = () => {
  trendChart?.resize();
  pieChart?.resize();
};

const loadReports = async () => {
  loading.value = true;
  try {
    const [summary, exception] = await Promise.all([
      getReportSummary(searchModel.value),
      getExceptionOrders(searchModel.value)
    ]);
    summaryCards.value = summary.cards;
    exceptions.value = exception.items;
    renderTrendChart(summary.trend);
    renderPieChart(summary.exceptionBreakdown);
  } catch (error) {
    ElMessage.warning('加载报表失败，已使用示例数据');
    summaryCards.value = [
      { key: 'orders', title: '订单总量', value: 982, desc: '较上周 +12%' },
      { key: 'shipments', title: '准时率', value: '92%', desc: '较上周 +3%' },
      { key: 'exceptions', title: '异常订单', value: 34, desc: '较上周 -5%' }
    ];
    const trendMock = Array.from({ length: 7 }).map((_, idx) => ({
      date: `周${idx + 1}`,
      orders: Math.round(120 + Math.random() * 40),
      exceptions: Math.round(Math.random() * 8)
    }));
    const pieMock = [
      { name: '延迟', value: 12 },
      { name: '退货', value: 9 },
      { name: '地址异常', value: 6 },
      { name: '损坏', value: 7 }
    ];
    renderTrendChart(trendMock);
    renderPieChart(pieMock);
    exceptions.value = Array.from({ length: 10 }).map((_, idx) => ({
      orderNo: `ORD-${idx + 1001}`,
      type: ['延迟', '退货', '地址异常'][idx % 3],
      description: '示例异常描述',
      createdAt: '2024-07-12 13:20',
      status: ['处理中', '已解决'][idx % 2]
    }));
  } finally {
    loading.value = false;
  }
};

const renderTrendChart = (trend) => {
  const dates = trend.map((item) => item.date);
  trendChart = echarts.init(trendChartRef.value);
  trendChart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: ['订单量', '异常量'] },
    grid: { left: 16, right: 16, top: 32, bottom: 32 },
    xAxis: { type: 'category', data: dates },
    yAxis: { type: 'value' },
    series: [
      { name: '订单量', type: 'bar', data: trend.map((item) => item.orders) },
      { name: '异常量', type: 'line', data: trend.map((item) => item.exceptions) }
    ]
  });
};

const renderPieChart = (data) => {
  pieChart = echarts.init(pieChartRef.value);
  pieChart.setOption({
    tooltip: { trigger: 'item' },
    series: [
      {
        type: 'pie',
        radius: '70%',
        data
      }
    ]
  });
};

const resetForm = () => {
  searchModel.value = { range: '', type: '' };
  loadReports();
};

const exportReport = () => {
  ElMessage.info('请接入导出接口');
};

onMounted(() => {
  loadReports();
  window.addEventListener('resize', resizeHandler);
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeHandler);
  trendChart?.dispose();
  pieChart?.dispose();
});
</script>

<style scoped>
.reports-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.summary-card {
  min-height: 120px;
}

.summary-card__title {
  color: var(--el-text-color-secondary);
}

.summary-card__value {
  font-size: 24px;
  font-weight: 600;
  margin: 8px 0;
}

.summary-card__sub {
  color: var(--el-text-color-secondary);
}

.chart {
  width: 100%;
  height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
