<template>
  <el-card v-loading="loading" class="order-detail">
    <template #header>
      <div class="order-detail__header">
        <span>订单详情：{{ order?.orderNo }}</span>
        <el-button link type="primary" @click="goBack">返回</el-button>
      </div>
    </template>
    <el-descriptions v-if="order" :column="2" border>
      <el-descriptions-item label="订单号">{{ order.orderNo }}</el-descriptions-item>
      <el-descriptions-item label="客户">{{ order.customer }}</el-descriptions-item>
      <el-descriptions-item label="状态">
        <el-tag :type="statusTagType(order.status)">
          {{ statusLabel(order.status) }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="金额">{{ order.amount }} 元</el-descriptions-item>
      <el-descriptions-item label="出发仓">{{ order.origin }}</el-descriptions-item>
      <el-descriptions-item label="目的地">{{ order.destination }}</el-descriptions-item>
      <el-descriptions-item label="更新时间">{{ order.updatedAt }}</el-descriptions-item>
      <el-descriptions-item label="备注">{{ order.remark || '-' }}</el-descriptions-item>
    </el-descriptions>

    <el-divider />

    <h3>状态追踪</h3>
    <el-timeline>
      <el-timeline-item
        v-for="item in order?.timeline || []"
        :key="item.time"
        :timestamp="item.time"
        :type="item.type"
      >
        {{ item.content }}
      </el-timeline-item>
    </el-timeline>
  </el-card>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getOrderDetail } from '@/api/orders';

const router = useRouter();
const route = useRoute();
const loading = ref(false);
const order = ref(null);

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

const statusLabel = (status) => {
  const map = {
    pending: '待发货',
    in_transit: '运输中',
    delivered: '已签收',
    exception: '异常'
  };
  return map[status] || status;
};

const loadDetail = async () => {
  loading.value = true;
  try {
    const data = await getOrderDetail(route.params.id);
    order.value = data;
  } catch (error) {
    ElMessage.warning('加载失败，已使用示例数据');
    order.value = {
      id: route.params.id,
      orderNo: `ORD-${route.params.id}`,
      customer: '京东物流',
      status: 'in_transit',
      amount: 1120.5,
      origin: '上海闵行仓',
      destination: '北京朝阳区',
      updatedAt: '2024-07-12 14:20',
      remark: '需冷链运输',
      timeline: [
        { time: '2024-07-12 08:00', content: '订单创建', type: 'primary' },
        { time: '2024-07-12 09:30', content: '已发货', type: 'primary' },
        { time: '2024-07-12 11:00', content: '到达上海虹桥枢纽', type: 'warning' },
        { time: '2024-07-12 13:00', content: '前往北京配送中心', type: 'primary' }
      ]
    };
  } finally {
    loading.value = false;
  }
};

const goBack = () => {
  router.back();
};

onMounted(loadDetail);
</script>

<style scoped>
.order-detail__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
