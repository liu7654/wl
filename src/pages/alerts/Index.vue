<template>
  <div class="alerts-page">
    <el-row :gutter="16">
      <el-col :lg="8" :xs="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>告警筛选</span>
            </div>
          </template>
          <el-form :model="query" label-width="80px" @submit.prevent>
            <el-form-item label="等级">
              <el-select v-model="query.level" placeholder="全部">
                <el-option label="全部" value="" />
                <el-option label="紧急" value="critical" />
                <el-option label="重要" value="major" />
                <el-option label="提示" value="minor" />
              </el-select>
            </el-form-item>
            <el-form-item label="状态">
              <el-select v-model="query.status" placeholder="全部">
                <el-option label="全部" value="" />
                <el-option label="未处理" value="open" />
                <el-option label="处理中" value="ack" />
                <el-option label="已关闭" value="closed" />
              </el-select>
            </el-form-item>
            <el-form-item label="关键字">
              <el-input v-model="query.keyword" placeholder="仓库/运单/司机" />
            </el-form-item>
            <el-form-item label-width="0">
              <el-button type="primary" @click="loadAlerts">查询</el-button>
              <el-button @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <el-card style="margin-top: 16px">
          <template #header>
            <div class="card-header"><span>指标概览</span></div>
          </template>
          <el-descriptions :column="1" border size="small">
            <el-descriptions-item label="今日告警">{{ summary.today }}</el-descriptions-item>
            <el-descriptions-item label="处理中">{{ summary.processing }}</el-descriptions-item>
            <el-descriptions-item label="平均响应">{{ summary.avgResponse }} 分钟</el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
      <el-col :lg="16" :xs="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>告警列表</span>
            </div>
          </template>
          <el-table :data="alerts" v-loading="loading" stripe>
            <el-table-column prop="title" label="标题" min-width="200" />
            <el-table-column label="等级" min-width="100">
              <template #default="{ row }">
                <el-tag :type="levelTag(row.level)">
                  {{ levelLabel(row.level) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="source" label="来源" min-width="120" />
            <el-table-column prop="createdAt" label="时间" min-width="160" />
            <el-table-column label="状态" min-width="120">
              <template #default="{ row }">
                <el-tag :type="statusTag(row.status)">
                  {{ statusLabel(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" min-width="200">
              <template #default="{ row }">
                <el-space>
                  <auth-button type="primary" link permission="alerts:ack" @click="acknowledge(row)">
                    处理
                  </auth-button>
                  <auth-button type="warning" link permission="alerts:mute" @click="mute(row)">
                    静音 2 小时
                  </auth-button>
                </el-space>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import AuthButton from '@/components/AuthButton.vue';
import { fetchAlerts, acknowledgeAlert, muteAlert } from '@/api/alerts';

const loading = ref(false);
const alerts = ref([]);
const summary = reactive({
  today: 0,
  processing: 0,
  avgResponse: 0
});
const query = reactive({
  level: '',
  status: '',
  keyword: ''
});

const levelTag = (level) => {
  switch (level) {
    case 'critical':
      return 'danger';
    case 'major':
      return 'warning';
    default:
      return 'info';
  }
};

const levelLabel = (level) => {
  const map = {
    critical: '紧急',
    major: '重要',
    minor: '提示'
  };
  return map[level] || level;
};

const statusTag = (status) => {
  switch (status) {
    case 'open':
      return 'danger';
    case 'ack':
      return 'warning';
    case 'closed':
      return 'success';
    default:
      return 'info';
  }
};

const statusLabel = (status) => {
  const map = {
    open: '未处理',
    ack: '处理中',
    closed: '已关闭'
  };
  return map[status] || status;
};

const loadAlerts = async () => {
  loading.value = true;
  try {
    const { items, summary: summaryData } = await fetchAlerts(query);
    alerts.value = items;
    Object.assign(summary, summaryData);
  } catch (error) {
    ElMessage.info('加载告警失败，已使用示例数据');
    alerts.value = [
      {
        id: 1,
        title: '冷链车厢温度异常',
        level: 'critical',
        source: '车辆沪A12345',
        status: 'open',
        createdAt: '2024-07-12 15:20'
      },
      {
        id: 2,
        title: '仓库库存低于阈值',
        level: 'major',
        source: '上海闵行仓',
        status: 'ack',
        createdAt: '2024-07-12 14:05'
      }
    ];
    Object.assign(summary, { today: 5, processing: 2, avgResponse: 18 });
  } finally {
    loading.value = false;
  }
};

const resetQuery = () => {
  query.level = '';
  query.status = '';
  query.keyword = '';
  loadAlerts();
};

const acknowledge = async (row) => {
  try {
    await acknowledgeAlert(row.id);
    ElMessage.success('已标记为处理中');
    loadAlerts();
  } catch (error) {
    ElMessage.info('处理失败或使用示例数据');
  }
};

const mute = async (row) => {
  try {
    await muteAlert(row.id, 120);
    ElMessage.success('已静音 2 小时');
  } catch (error) {
    ElMessage.info('静音失败或使用示例数据');
  }
};

loadAlerts();
</script>

<style scoped>
.alerts-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>
