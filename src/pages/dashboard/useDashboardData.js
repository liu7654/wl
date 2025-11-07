import { onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import {
  getDashboardOverview,
  getOrderTrend,
  getShipmentDistribution
} from '@/api/dashboard';

export const useDashboardData = () => {
  const overviewCards = ref([
    { key: 'orders', title: '今日订单', value: 0, trend: 0 },
    { key: 'shipments', title: '运输中', value: 0, trend: 0 },
    { key: 'warehouses', title: '仓储周转', value: 0, trend: 0 },
    { key: 'exceptions', title: '异常订单', value: 0, trend: 0 }
  ]);
  const orderTrend = ref([]);
  const capacityUsage = ref(0);
  const heatmapData = ref({ regions: [], times: [], values: [] });
  const exceptionData = ref([]);

  const loadData = async () => {
    try {
      const [overview, trend, shipment] = await Promise.all([
        getDashboardOverview(),
        getOrderTrend(),
        getShipmentDistribution()
      ]);
      overviewCards.value = overview.cards;
      capacityUsage.value = overview.capacityUsage;
      orderTrend.value = trend.items;
      heatmapData.value = shipment.heatmap;
      exceptionData.value = overview.exceptionBreakdown;
    } catch (error) {
      ElMessage.error('加载仪表盘数据失败，已使用示例数据');
      overviewCards.value = [
        { key: 'orders', title: '今日订单', value: 152, trend: 12 },
        { key: 'shipments', title: '运输中', value: 89, trend: -5 },
        { key: 'warehouses', title: '仓储周转', value: 73, trend: 8 },
        { key: 'exceptions', title: '异常订单', value: 6, trend: -2 }
      ];
      capacityUsage.value = 68;
      orderTrend.value = Array.from({ length: 12 }).map((_, idx) => ({
        date: `2024-${idx + 1}`,
        value: Math.round(80 + Math.random() * 60)
      }));
      heatmapData.value = {
        regions: ['华北', '华东', '华南', '西南', '东北'],
        times: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
        values: Array.from({ length: 35 }).map((_, idx) => [
          Math.floor(idx / 7),
          idx % 7,
          Math.round(Math.random() * 180)
        ])
      };
      exceptionData.value = [
        { name: '延迟', value: 12 },
        { name: '退货', value: 8 },
        { name: '地址异常', value: 4 }
      ];
    }
  };

  onMounted(loadData);

  return {
    overviewCards,
    orderTrend,
    capacityUsage,
    heatmapData,
    exceptionData
  };
};
