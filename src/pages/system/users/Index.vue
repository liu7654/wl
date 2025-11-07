<template>
  <div class="system-users-page">
    <search-form
      v-model="query"
      :fields="searchFields"
      :loading="loading"
      @search="loadUsers"
      @reset="handleReset"
    />

    <div class="page-toolbar">
      <auth-button type="primary" permission="system:user:create" @click="openCreate">
        新建用户
      </auth-button>
    </div>

    <data-table
      :columns="columns"
      :data="users"
      :loading="loading"
      :pagination="pagination"
      @page-change="handlePageChange"
    >
      <template #roles="{ row }">
        <el-tag v-for="role in row.roles" :key="role" type="info" size="small">
          {{ role }}
        </el-tag>
      </template>
      <template #status="{ row }">
        <el-tag :type="row.status === 'active' ? 'success' : 'danger'">
          {{ row.status === 'active' ? '启用' : '禁用' }}
        </el-tag>
      </template>
      <template #actions="{ row }">
        <el-space>
          <auth-button type="primary" link permission="system:user:edit" @click="openEdit(row)">
            编辑
          </auth-button>
          <auth-button type="warning" link permission="system:user:reset" @click="resetPassword(row)">
            重置密码
          </auth-button>
        </el-space>
      </template>
    </data-table>

    <el-drawer v-model="drawer.visible" :title="drawer.title" direction="rtl" size="380px">
      <el-form ref="formRef" :model="drawer.form" :rules="rules" label-width="100px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="drawer.form.username" autocomplete="off" />
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input v-model="drawer.form.name" autocomplete="off" />
        </el-form-item>
        <el-form-item label="角色" prop="roles">
          <el-select v-model="drawer.form.roles" multiple placeholder="请选择角色">
            <el-option v-for="role in roleOptions" :key="role.value" :label="role.label" :value="role.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-switch v-model="drawer.form.status" active-value="active" inactive-value="disabled" />
        </el-form-item>
        <el-form-item v-if="!drawer.form.id" label="初始密码" prop="password">
          <el-input v-model="drawer.form.password" type="password" show-password autocomplete="new-password" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="drawer-footer">
          <el-button @click="drawer.visible = false">取消</el-button>
          <el-button type="primary" :loading="drawer.loading" @click="submitForm">
            保存
          </el-button>
        </div>
      </template>
    </el-drawer>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import SearchForm from '@/components/SearchForm.vue';
import DataTable from '@/components/DataTable.vue';
import AuthButton from '@/components/AuthButton.vue';
import { fetchUsers, createUser, updateUser, resetUserPassword, fetchRoles } from '@/api/system';

const loading = ref(false);
const users = ref([]);
const roleOptions = ref([]);
const query = ref({
  keyword: '',
  role: ''
});
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
});

const drawer = reactive({
  visible: false,
  title: '',
  loading: false,
  form: {
    id: null,
    username: '',
    name: '',
    roles: [],
    status: 'active',
    password: ''
  }
});

const formRef = ref();

const searchFields = computed(() => [
  { prop: 'keyword', label: '关键词', type: 'input' },
  {
    prop: 'role',
    label: '角色',
    type: 'select',
    options: [{ label: '全部', value: '' }, ...roleOptions.value]
  }
]);

const columns = computed(() => [
  { label: '用户名', prop: 'username', minWidth: 140 },
  { label: '姓名', prop: 'name', minWidth: 120 },
  { label: '角色', slot: 'roles', minWidth: 180 },
  { label: '状态', slot: 'status', minWidth: 120 },
  { label: '最近登录', prop: 'lastLoginAt', minWidth: 160 },
  { label: '创建时间', prop: 'createdAt', minWidth: 160 },
  { label: '操作', slot: 'actions', fixed: 'right', minWidth: 180 }
]);

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  roles: [{ required: true, message: '请选择角色', trigger: 'change' }],
  password: [
    {
      validator: (rule, value, callback) => {
        if (!drawer.form.id && !value) {
          callback(new Error('请输入初始密码'));
        } else {
          callback();
        }
      },
      trigger: 'blur'
    }
  ]
};

const loadRoles = async () => {
  try {
    const { items } = await fetchRoles();
    roleOptions.value = items.map((role) => ({ label: role.name, value: role.code }));
  } catch (error) {
    roleOptions.value = [
      { label: '管理员', value: 'admin' },
      { label: '调度员', value: 'manager' },
      { label: '访客', value: 'viewer' }
    ];
  }
};

const loadUsers = async () => {
  loading.value = true;
  try {
    const params = {
      page: pagination.currentPage,
      size: pagination.pageSize,
      ...query.value
    };
    const { items, total } = await fetchUsers(params);
    users.value = items;
    pagination.total = total;
  } catch (error) {
    ElMessage.info('加载用户失败，已使用示例数据');
    const start = (pagination.currentPage - 1) * pagination.pageSize;
    users.value = Array.from({ length: pagination.pageSize }).map((_, idx) => ({
      id: start + idx + 1,
      username: `user${start + idx + 1}`,
      name: ['张三', '李四', '王五'][idx % 3],
      roles: idx % 3 === 0 ? ['admin'] : ['manager'],
      status: idx % 4 === 0 ? 'disabled' : 'active',
      lastLoginAt: '2024-07-12 12:30',
      createdAt: '2024-05-20 09:10'
    }));
    pagination.total = 45;
  } finally {
    loading.value = false;
  }
};

const handlePageChange = ({ page, size }) => {
  pagination.currentPage = page;
  pagination.pageSize = size;
  loadUsers();
};

const handleReset = () => {
  query.value = { keyword: '', role: '' };
  pagination.currentPage = 1;
  loadUsers();
};

const openCreate = () => {
  drawer.title = '新建用户';
  Object.assign(drawer.form, {
    id: null,
    username: '',
    name: '',
    roles: [],
    status: 'active',
    password: ''
  });
  drawer.visible = true;
};

const openEdit = (record) => {
  drawer.title = `编辑用户：${record.username}`;
  Object.assign(drawer.form, {
    id: record.id,
    username: record.username,
    name: record.name,
    roles: [...record.roles],
    status: record.status,
    password: ''
  });
  drawer.visible = true;
};

const submitForm = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return;
    drawer.loading = true;
    try {
      if (drawer.form.id) {
        await updateUser(drawer.form.id, drawer.form);
        ElMessage.success('更新成功');
      } else {
        await createUser(drawer.form);
        ElMessage.success('创建成功');
      }
      drawer.visible = false;
      loadUsers();
    } catch (error) {
      ElMessage.warning('操作失败或使用示例数据');
      drawer.visible = false;
    } finally {
      drawer.loading = false;
    }
  });
};

const resetPassword = (record) => {
  ElMessageBox.confirm(`确认重置用户 ${record.username} 的密码吗？`, '提示', {
    type: 'warning'
  })
    .then(async () => {
      try {
        await resetUserPassword(record.id);
        ElMessage.success('已重置密码');
      } catch (error) {
        ElMessage.info('重置失败或使用示例数据');
      }
    })
    .catch(() => {});
};

loadRoles();
loadUsers();
</script>

<style scoped>
.system-users-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.page-toolbar {
  display: flex;
  justify-content: flex-end;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

@media (max-width: 768px) {
  .page-toolbar {
    justify-content: flex-start;
  }
}
</style>
