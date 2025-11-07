export const mockLogin = {
  code: 0,
  token: 'mock-token-123456',
  user: {
    name: 'Admin',
    roles: ['admin'],
    permissions: [
      'orders:view',
      'orders:edit',
      'orders:create',
      'shipments:create',
      'shipments:edit',
      'shipments:delete',
      'drivers:assign',
      'reports:export'
    ]
  }
};

export const mockOrders = {
  code: 0,
  total: 42,
  items: Array.from({ length: 10 }).map((_, idx) => ({
    id: idx + 1,
    orderNo: `MOCK-ORD-${idx + 1}`,
    customer: ['京东', '天猫', '苏宁'][idx % 3],
    destination: ['上海', '北京', '广州'][idx % 3],
    amount: (Math.random() * 1200).toFixed(2),
    status: ['pending', 'in_transit', 'delivered'][idx % 3],
    updatedAt: '2024-07-12 10:00'
  }))
};

export const mockDashboard = {
  code: 0,
  cards: [
    { key: 'orders', title: '今日订单', value: 186, trend: 12 },
    { key: 'shipments', title: '运输中', value: 92, trend: -4 },
    { key: 'warehouses', title: '仓储周转', value: 74, trend: 6 },
    { key: 'exceptions', title: '异常订单', value: 5, trend: -2 }
  ],
  capacityUsage: 65,
  trend: Array.from({ length: 12 }).map((_, idx) => ({
    time: `${idx + 1}:00`,
    orders: 180 + Math.round(Math.random() * 50)
  })),
  realTime: {
    inTransit: 86,
    delivered: 214,
    exception: 4
  },
  vehicles: [
    { plate: '沪A12345', location: '上海闵行', status: 'on_duty' },
    { plate: '沪B99881', location: '苏州吴江', status: 'on_duty' },
    { plate: '沪C66778', location: '杭州余杭', status: 'idle' }
  ],
  exceptionBreakdown: [
    { name: '延迟', value: 12 },
    { name: '退货', value: 7 },
    { name: '地址异常', value: 5 },
    { name: '货损', value: 3 }
  ]
};

export const mockShipmentDistribution = {
  code: 0,
  heatmap: {
    regions: ['上海', '苏州', '杭州', '合肥', '南京'],
    times: ['0点', '6点', '12点', '18点', '24点'],
    values: Array.from({ length: 25 }).map((_, idx) => [
      idx % 5,
      Math.floor(idx / 5),
      Math.round(Math.random() * 180)
    ])
  },
  warehouse: {
    names: ['上海仓', '苏州仓', '杭州仓', '合肥仓'],
    inbound: [320, 280, 260, 240],
    outbound: [300, 260, 240, 220]
  }
};

export const mockUsers = {
  code: 0,
  total: 12,
  items: [
    {
      id: 1,
      username: 'admin',
      name: '超级管理员',
      roles: ['admin'],
      status: 'active',
      lastLoginAt: '2024-07-12 10:30',
      createdAt: '2024-01-01 09:00'
    }
  ]
};

export const mockRoles = {
  code: 0,
  items: [
    {
      id: 1,
      name: '管理员',
      code: 'admin',
      description: '拥有所有权限',
      permissions: [
        'dashboard:view',
        'orders:view',
        'orders:edit',
        'shipments:create',
        'system:user:create',
        'system:user:edit'
      ]
    },
    {
      id: 2,
      name: '调度员',
      code: 'manager',
      description: '负责调度与跟踪',
      permissions: ['orders:view', 'shipments:create']
    }
  ]
};

export const mockLogs = {
  code: 0,
  items: [
    {
      id: 1,
      createdAt: '2024-07-12 14:20',
      operator: 'Admin',
      action: '创建运单',
      module: '运单管理',
      level: 'info',
      ip: '127.0.0.1',
      userAgent: 'Chrome',
      details: '运单 SHP-1001 已创建'
    }
  ]
};

export const mockAlerts = {
  code: 0,
  items: [
    {
      id: 1,
      title: '冷链车厢温度异常',
      level: 'critical',
      source: '车辆沪A12345',
      status: 'open',
      createdAt: '2024-07-12 15:20'
    }
  ],
  summary: {
    today: 5,
    processing: 2,
    avgResponse: 18
  }
};
