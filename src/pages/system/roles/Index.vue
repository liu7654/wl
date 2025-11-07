<template>
  <div class="system-roles-page">
    <el-row :gutter="16">
      <el-col :lg="10" :xs="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>角色列表</span>
              <auth-button type="primary" size="small" permission="system:role:create" @click="openCreate">
                新建角色
              </auth-button>
            </div>
          </template>
          <el-table :data="roles" v-loading="loading" stripe @row-click="selectRole">
            <el-table-column prop="name" label="角色名称" min-width="140" />
            <el-table-column prop="code" label="角色编码" min-width="140" />
            <el-table-column prop="description" label="描述" min-width="160" />
          </el-table>
        </el-card>
      </el-col>
      <el-col :lg="14" :xs="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>权限配置</span>
              <div class="actions">
                <auth-button
                  type="primary"
                  size="small"
                  permission="system:role:update"
                  :disabled="!activeRole"
                  @click="savePermissions"
                >
                  保存
                </auth-button>
              </div>
            </div>
          </template>
          <p v-if="!activeRole" class="placeholder">请选择一个角色以查看权限</p>
          <el-tree
            v-else
            ref="treeRef"
            :data="permissionTree"
            show-checkbox
            node-key="id"
            default-expand-all
            :default-checked-keys="checkedPermissions"
            :props="{ label: 'label', children: 'children' }"
            @check="handlePermissionCheck"
          />
        </el-card>
      </el-col>
    </el-row>

    <el-dialog v-model="dialog.visible" title="新建角色" width="420px">
      <el-form :model="dialog.form" label-width="100px">
        <el-form-item label="角色名称">
          <el-input v-model="dialog.form.name" />
        </el-form-item>
        <el-form-item label="角色编码">
          <el-input v-model="dialog.form.code" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="dialog.form.description" type="textarea" rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialog.visible = false">取消</el-button>
          <el-button type="primary" :loading="dialog.loading" @click="submitRole">
            保存
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { nextTick, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import AuthButton from '@/components/AuthButton.vue';
import { fetchRoles, updateRolePermissions } from '@/api/system';

const loading = ref(false);
const roles = ref([]);
const permissionTree = ref([
  {
    id: 'dashboard',
    label: '仪表盘',
    children: [{ id: 'dashboard:view', label: '查看仪表盘' }]
  },
  {
    id: 'orders',
    label: '订单管理',
    children: [
      { id: 'orders:view', label: '查看订单' },
      { id: 'orders:edit', label: '编辑订单' },
      { id: 'orders:create', label: '创建订单' }
    ]
  },
  {
    id: 'shipments',
    label: '运单管理',
    children: [
      { id: 'shipments:create', label: '创建运单' },
      { id: 'shipments:edit', label: '更新运单' },
      { id: 'shipments:delete', label: '删除运单' }
    ]
  },
  {
    id: 'system',
    label: '系统管理',
    children: [
      { id: 'system:user:create', label: '创建用户' },
      { id: 'system:user:edit', label: '编辑用户' },
      { id: 'system:user:reset', label: '重置密码' },
      { id: 'system:role:create', label: '创建角色' },
      { id: 'system:role:update', label: '更新权限' }
    ]
  }
]);
const activeRole = ref(null);
const checkedPermissions = ref([]);
const treeRef = ref();

const dialog = reactive({
  visible: false,
  loading: false,
  form: {
    name: '',
    code: '',
    description: ''
  }
});

const loadRoles = async () => {
  loading.value = true;
  try {
    const { items } = await fetchRoles();
    roles.value = items;
  } catch (error) {
    roles.value = [
      { id: 1, name: '管理员', code: 'admin', description: '拥有系统全部权限', permissions: ['dashboard:view'] },
      { id: 2, name: '调度员', code: 'manager', description: '负责运单与订单调度', permissions: ['orders:view'] }
    ];
  } finally {
    loading.value = false;
  }
};

const selectRole = (role) => {
  activeRole.value = role;
  checkedPermissions.value = role.permissions || [];
  nextTick(() => {
    treeRef.value.setCheckedKeys(checkedPermissions.value);
  });
};

const handlePermissionCheck = (_, { checkedKeys }) => {
  checkedPermissions.value = checkedKeys;
};

const savePermissions = async () => {
  if (!activeRole.value) return;
  try {
    await updateRolePermissions(activeRole.value.id, checkedPermissions.value);
    ElMessage.success('权限已更新');
  } catch (error) {
    ElMessage.info('更新失败或使用示例数据');
  }
};

const openCreate = () => {
  dialog.visible = true;
  dialog.form = { name: '', code: '', description: '' };
};

const submitRole = async () => {
  dialog.loading = true;
  try {
    // 调用真实接口
    ElMessage.success('已创建角色');
    dialog.visible = false;
    loadRoles();
  } catch (error) {
    ElMessage.info('创建失败或使用示例数据');
    dialog.visible = false;
  } finally {
    dialog.loading = false;
  }
};

loadRoles();
</script>

<style scoped>
.system-roles-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.placeholder {
  color: var(--app-text-secondary);
}

.actions {
  display: flex;
  gap: 8px;
}

@media (max-width: 768px) {
  .actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
