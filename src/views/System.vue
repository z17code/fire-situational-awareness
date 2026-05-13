<template>
  <div class="system-container">
    <div class="content-header">
      <h2>系统管理</h2>
      <div class="header-actions">
        <el-button type="primary" icon="Refresh" @click="handleRefresh">
          刷新数据
        </el-button>
        <el-button type="info" icon="Setting" @click="handleSystemSettings">
          系统设置
        </el-button>
        <el-button type="info" icon="DataAnalysis" @click="handleSystemLogs">
          系统日志
        </el-button>
        <el-button type="info" icon="ArrowLeft" @click="handleBack">
          返回总览
        </el-button>
      </div>
    </div>

    <!-- 系统管理标签页 -->
    <div class="system-tabs">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="用户管理" name="user">
          <div class="tab-content">
            <div class="tab-header">
              <h3>用户管理</h3>
              <div class="header-actions">
                <el-button type="success" icon="Plus" @click="handleAddUser">
                  添加用户
                </el-button>
                <el-button type="info" icon="Upload" @click="handleImportUsers">
                  导入用户
                </el-button>
                <el-button type="info" icon="Download" @click="handleExportUsers">
                  导出用户
                </el-button>
              </div>
            </div>
            
            <div class="filter-container">
              <el-form :inline="true" class="filter-form">
                <el-form-item label="用户名">
                  <el-input v-model="userFilter.username" placeholder="请输入" />
                </el-form-item>
                <el-form-item label="角色">
                  <el-select v-model="userFilter.role" placeholder="请选择" style="width: 180px;">
                    <el-option label="所有角色" value="" />
                    <el-option label="管理员" value="admin" />
                    <el-option label="运维人员" value="operator" />
                    <el-option label="查看人员" value="viewer" />
                  </el-select>
                </el-form-item>
                <el-form-item label="状态">
                  <el-select v-model="userFilter.status" placeholder="请选择" style="width: 180px;">
                    <el-option label="所有状态" value="" />
                    <el-option label="启用" value="active" />
                    <el-option label="禁用" value="inactive" />
                  </el-select>
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="handleSearchUsers">查询</el-button>
                  <el-button @click="handleResetUserFilter">重置</el-button>
                </el-form-item>
              </el-form>
            </div>
            
            <el-table :data="userList" style="width: 100%" class="user-table">
              <el-table-column prop="id" label="用户ID" width="120" />
              <el-table-column prop="username" label="用户名" />
              <el-table-column prop="name" label="姓名" />
              <el-table-column prop="role" label="角色" width="100">
                <template #default="scope">
                  <el-tag :type="getRoleType(scope.row.role)">{{ getRoleText(scope.row.role) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="department" label="部门" width="150" />
              <el-table-column prop="phone" label="电话" width="120" />
              <el-table-column prop="email" label="邮箱" />
              <el-table-column prop="status" label="状态" width="100">
                <template #default="scope">
                  <el-tag :type="scope.row.status === 'active' ? 'success' : 'danger'">{{ scope.row.status === 'active' ? '启用' : '禁用' }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="createTime" label="创建时间" width="180" />
              <el-table-column label="操作" width="200">
                <template #default="scope">
                  <el-button type="primary" size="small" @click="handleViewUser(scope.row)">
                    查看
                  </el-button>
                  <el-button type="success" size="small" @click="handleEditUser(scope.row)">
                    编辑
                  </el-button>
                  <el-button type="danger" size="small" @click="handleDeleteUser(scope.row)">
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="角色管理" name="role">
          <div class="tab-content">
            <div class="tab-header">
              <h3>角色管理</h3>
              <div class="header-actions">
                <el-button type="success" icon="Plus" @click="handleAddRole">
                  添加角色
                </el-button>
              </div>
            </div>
            
            <el-table :data="roleList" style="width: 100%" class="role-table">
              <el-table-column prop="id" label="角色ID" width="120" />
              <el-table-column prop="name" label="角色名称" />
              <el-table-column prop="description" label="角色描述" />
              <el-table-column prop="userCount" label="用户数量" width="100" />
              <el-table-column prop="createTime" label="创建时间" width="180" />
              <el-table-column label="操作" width="200">
                <template #default="scope">
                  <el-button type="primary" size="small" @click="handleViewRole(scope.row)">
                    查看
                  </el-button>
                  <el-button type="success" size="small" @click="handleEditRole(scope.row)">
                    编辑
                  </el-button>
                  <el-button type="danger" size="small" @click="handleDeleteRole(scope.row)">
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="权限管理" name="permission">
          <div class="tab-content">
            <div class="tab-header">
              <h3>权限管理</h3>
              <div class="header-actions">
                <el-button type="primary" icon="Refresh" @click="handleRefreshPermissions">
                  刷新权限
                </el-button>
              </div>
            </div>
            
            <div class="permission-tree">
              <el-tree
                :data="permissionTree"
                show-checkbox
                node-key="id"
                default-expand-all
                :expand-on-click-node="false"
              />
            </div>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="系统设置" name="settings">
          <div class="tab-content">
            <div class="tab-header">
              <h3>系统设置</h3>
              <div class="header-actions">
                <el-button type="primary" @click="handleSaveSettings">
                  保存设置
                </el-button>
              </div>
            </div>
            
            <el-form :model="systemSettings" label-width="150px" class="settings-form">
              <el-form-item label="系统名称">
                <el-input v-model="systemSettings.systemName" />
              </el-form-item>
              <el-form-item label="系统版本">
                <el-input v-model="systemSettings.systemVersion" disabled />
              </el-form-item>
              <el-form-item label="API地址">
                <el-input v-model="systemSettings.apiUrl" />
              </el-form-item>
              <el-form-item label="数据刷新间隔(秒)">
                <el-input v-model="systemSettings.refreshInterval" type="number" />
              </el-form-item>
              <el-form-item label="告警阈值设置">
                <el-card class="threshold-card">
                  <el-form-item label="温度阈值(℃)">
                    <el-input v-model="systemSettings.thresholds.temperature" type="number" />
                  </el-form-item>
                  <el-form-item label="烟雾阈值(%)">
                    <el-input v-model="systemSettings.thresholds.smoke" type="number" />
                  </el-form-item>
                  <el-form-item label="可燃气体阈值(%)">
                    <el-input v-model="systemSettings.thresholds.gas" type="number" />
                  </el-form-item>
                </el-card>
              </el-form-item>
              <el-form-item label="通知设置">
                <el-card class="notification-card">
                  <el-form-item label="邮件通知">
                    <el-switch v-model="systemSettings.notifications.email" />
                  </el-form-item>
                  <el-form-item label="短信通知">
                    <el-switch v-model="systemSettings.notifications.sms" />
                  </el-form-item>
                  <el-form-item label="系统通知">
                    <el-switch v-model="systemSettings.notifications.system" />
                  </el-form-item>
                </el-card>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="系统日志" name="logs">
          <div class="tab-content">
            <div class="tab-header">
              <h3>系统日志</h3>
              <div class="header-actions">
                <el-button type="info" icon="Download" @click="handleExportLogs">
                  导出日志
                </el-button>
                <el-button type="danger" icon="Delete" @click="handleClearLogs">
                  清空日志
                </el-button>
              </div>
            </div>
            
            <div class="filter-container">
              <el-form :inline="true" class="filter-form">
                <el-form-item label="操作类型">
                  <el-select v-model="logFilter.type" placeholder="请选择">
                    <el-option label="所有类型" value="" />
                    <el-option label="登录" value="login" />
                    <el-option label="操作" value="operation" />
                    <el-option label="异常" value="error" />
                  </el-select>
                </el-form-item>
                <el-form-item label="操作人">
                  <el-input v-model="logFilter.operator" placeholder="请输入" />
                </el-form-item>
                <el-form-item label="时间范围">
                  <el-date-picker v-model="logFilter.timeRange" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="handleSearchLogs">查询</el-button>
                  <el-button @click="handleResetLogFilter">重置</el-button>
                </el-form-item>
              </el-form>
            </div>
            
            <el-table :data="logList" style="width: 100%" class="log-table">
              <el-table-column prop="id" label="日志ID" width="120" />
              <el-table-column prop="type" label="操作类型" width="100">
                <template #default="scope">
                  <el-tag :type="getLogType(scope.row.type)">{{ getLogTypeText(scope.row.type) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="operator" label="操作人" width="120" />
              <el-table-column prop="content" label="操作内容" />
              <el-table-column prop="ip" label="IP地址" width="120" />
              <el-table-column prop="time" label="操作时间" width="180" />
            </el-table>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 添加/编辑用户弹窗 -->
    <el-dialog
      v-model="userDialogVisible"
      :title="userDialogTitle"
      width="600px"
    >
      <el-form :model="userForm" label-width="100px">
        <el-form-item label="用户名" required>
          <el-input v-model="userForm.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码" :required="!userForm.id">
          <el-input v-model="userForm.password" type="password" placeholder="请输入密码" />
        </el-form-item>
        <el-form-item label="姓名" required>
          <el-input v-model="userForm.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="角色" required>
          <el-select v-model="userForm.role" placeholder="请选择">
            <el-option label="管理员" value="admin" />
            <el-option label="运维人员" value="operator" />
            <el-option label="查看人员" value="viewer" />
          </el-select>
        </el-form-item>
        <el-form-item label="部门" required>
          <el-input v-model="userForm.department" placeholder="请输入部门" />
        </el-form-item>
        <el-form-item label="电话" required>
          <el-input v-model="userForm.phone" placeholder="请输入电话" />
        </el-form-item>
        <el-form-item label="邮箱" required>
          <el-input v-model="userForm.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="userForm.status" active-value="active" inactive-value="inactive" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="userForm.remark" type="textarea" rows="2" placeholder="请填写备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="userDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSaveUser">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 添加/编辑角色弹窗 -->
    <el-dialog
      v-model="roleDialogVisible"
      :title="roleDialogTitle"
      width="600px"
    >
      <el-form :model="roleForm" label-width="100px">
        <el-form-item label="角色名称" required>
          <el-input v-model="roleForm.name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="角色描述">
          <el-input v-model="roleForm.description" type="textarea" rows="3" placeholder="请输入角色描述" />
        </el-form-item>
        <el-form-item label="权限设置">
          <el-tree
            :data="permissionTree"
            show-checkbox
            node-key="id"
            default-expand-all
            v-model="roleForm.permissions"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="roleDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSaveRole">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 用户详情面板 -->
    <div v-if="selectedUser" class="user-detail-container">
      <div class="detail-header">
        <h3>用户详情</h3>
        <el-button type="text" @click="selectedUser = null">关闭</el-button>
      </div>
      <div class="detail-content">
        <div class="detail-section">
          <h4>基本信息</h4>
          <el-form :model="selectedUser" label-width="120px" class="detail-form">
            <el-form-item label="用户ID">
              <span>{{ selectedUser.id }}</span>
            </el-form-item>
            <el-form-item label="用户名">
              <span>{{ selectedUser.username }}</span>
            </el-form-item>
            <el-form-item label="姓名">
              <span>{{ selectedUser.name }}</span>
            </el-form-item>
            <el-form-item label="角色">
              <span>{{ selectedUser.role }}</span>
            </el-form-item>
            <el-form-item label="部门">
              <span>{{ selectedUser.department }}</span>
            </el-form-item>
            <el-form-item label="电话">
              <span>{{ selectedUser.phone }}</span>
            </el-form-item>
            <el-form-item label="邮箱">
              <span>{{ selectedUser.email }}</span>
            </el-form-item>
            <el-form-item label="状态">
              <el-tag :type="selectedUser.status === 'active' ? 'success' : 'danger'">
                {{ selectedUser.status === 'active' ? '启用' : '禁用' }}
              </el-tag>
            </el-form-item>
            <el-form-item label="创建时间">
              <span>{{ selectedUser.createTime }}</span>
            </el-form-item>
          </el-form>
        </div>
      </div>
    </div>

    <!-- 角色详情面板 -->
    <div v-if="selectedRole" class="role-detail-container">
      <div class="detail-header">
        <h3>角色详情</h3>
        <el-button type="text" @click="selectedRole = null">关闭</el-button>
      </div>
      <div class="detail-content">
        <div class="detail-section">
          <h4>基本信息</h4>
          <el-form :model="selectedRole" label-width="120px" class="detail-form">
            <el-form-item label="角色ID">
              <span>{{ selectedRole.id }}</span>
            </el-form-item>
            <el-form-item label="角色名称">
              <span>{{ selectedRole.name }}</span>
            </el-form-item>
            <el-form-item label="角色描述">
              <span>{{ selectedRole.description }}</span>
            </el-form-item>
            <el-form-item label="用户数量">
              <span>{{ selectedRole.userCount }}</span>
            </el-form-item>
            <el-form-item label="创建时间">
              <span>{{ selectedRole.createTime }}</span>
            </el-form-item>
          </el-form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { 
  Refresh, Plus, Upload, Download, 
  Setting, DataAnalysis, ArrowLeft, Delete
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const router = useRouter()

// 响应式数据
const activeTab = ref('user')
const userDialogVisible = ref(false)
const roleDialogVisible = ref(false)
const userDialogTitle = ref('添加用户')
const roleDialogTitle = ref('添加角色')
const selectedUser = ref(null)
const selectedRole = ref(null)

// 用户筛选
const userFilter = ref({
  username: '',
  role: '',
  status: ''
})

// 日志筛选
const logFilter = ref({
  type: '',
  operator: '',
  timeRange: []
})

// 用户表单
const userForm = ref({
  id: '',
  username: '',
  password: '',
  name: '',
  role: '',
  department: '',
  phone: '',
  email: '',
  status: 'active',
  remark: ''
})

// 角色表单
const roleForm = ref({
  id: '',
  name: '',
  description: '',
  permissions: []
})

// 系统设置
const systemSettings = ref({
  systemName: '新能源火灾态势感知与主动消防系统',
  systemVersion: 'v1.0.0',
  apiUrl: 'http://localhost:8080/api',
  refreshInterval: 10,
  thresholds: {
    temperature: 80,
    smoke: 50,
    gas: 30
  },
  notifications: {
    email: true,
    sms: false,
    system: true
  }
})

// 模拟数据
const userList = ref([
  {
    id: 'USER001',
    username: 'admin',
    name: '系统管理员',
    role: 'admin',
    department: '信息中心',
    phone: '13800138001',
    email: 'admin@example.com',
    status: 'active',
    createTime: '2026-01-01 00:00:00'
  },
  {
    id: 'USER002',
    username: 'operator',
    name: '运维人员',
    role: 'operator',
    department: '运维部',
    phone: '13900139001',
    email: 'operator@example.com',
    status: 'active',
    createTime: '2026-01-02 00:00:00'
  },
  {
    id: 'USER003',
    username: 'viewer',
    name: '查看人员',
    role: 'viewer',
    department: '监控中心',
    phone: '13700137001',
    email: 'viewer@example.com',
    status: 'inactive',
    createTime: '2026-01-03 00:00:00'
  }
])

const roleList = ref([
  {
    id: 'ROLE001',
    name: '管理员',
    description: '系统管理员，拥有所有权限',
    userCount: 1,
    createTime: '2026-01-01 00:00:00'
  },
  {
    id: 'ROLE002',
    name: '运维人员',
    description: '运维人员，拥有设备管理和任务执行权限',
    userCount: 5,
    createTime: '2026-01-01 00:00:00'
  },
  {
    id: 'ROLE003',
    name: '查看人员',
    description: '查看人员，仅拥有查看权限',
    userCount: 10,
    createTime: '2026-01-01 00:00:00'
  }
])

const permissionTree = ref([
  {
    id: 'overview',
    label: '系统总览',
    children: [
      { id: 'overview:view', label: '查看' }
    ]
  },
  {
    id: 'monitoring',
    label: '消防监测',
    children: [
      { id: 'monitoring:view', label: '查看' },
      { id: 'monitoring:control', label: '控制' }
    ]
  },
  {
    id: 'alarm',
    label: '火灾告警',
    children: [
      { id: 'alarm:view', label: '查看' },
      { id: 'alarm:dispose', label: '处置' }
    ]
  },
  {
    id: 'task',
    label: '消防任务',
    children: [
      { id: 'task:view', label: '查看' },
      { id: 'task:create', label: '创建' },
      { id: 'task:execute', label: '执行' }
    ]
  },
  {
    id: 'drone',
    label: '消防无人机',
    children: [
      { id: 'drone:view', label: '查看' },
      { id: 'drone:control', label: '控制' }
    ]
  },
  {
    id: 'device',
    label: '设备管理',
    children: [
      { id: 'device:view', label: '查看' },
      { id: 'device:add', label: '添加' },
      { id: 'device:edit', label: '编辑' },
      { id: 'device:delete', label: '删除' }
    ]
  },
  {
    id: 'station',
    label: '场站管理',
    children: [
      { id: 'station:view', label: '查看' },
      { id: 'station:add', label: '添加' },
      { id: 'station:edit', label: '编辑' },
      { id: 'station:delete', label: '删除' }
    ]
  },
  {
    id: 'system',
    label: '系统管理',
    children: [
      { id: 'system:user', label: '用户管理' },
      { id: 'system:role', label: '角色管理' },
      { id: 'system:permission', label: '权限管理' },
      { id: 'system:settings', label: '系统设置' },
      { id: 'system:logs', label: '系统日志' }
    ]
  }
])

const logList = ref([
  {
    id: 'LOG001',
    type: 'login',
    operator: 'admin',
    content: '用户登录',
    ip: '192.168.1.100',
    time: '2026-04-18 08:00:00'
  },
  {
    id: 'LOG002',
    type: 'operation',
    operator: 'operator',
    content: '执行任务',
    ip: '192.168.1.101',
    time: '2026-04-18 09:00:00'
  },
  {
    id: 'LOG003',
    type: 'error',
    operator: 'system',
    content: '设备离线',
    ip: '192.168.1.102',
    time: '2026-04-18 10:00:00'
  }
])

// 方法
const handleRefresh = () => {
  ElMessage.success('数据刷新成功')
}

const handleSystemSettings = () => {
  activeTab.value = 'settings'
}

const handleSystemLogs = () => {
  activeTab.value = 'logs'
}

const handleBack = () => {
  router.push('/overview')
}

// 用户管理
const handleAddUser = () => {
  userDialogTitle.value = '添加用户'
  userForm.value = {
    id: '',
    username: '',
    password: '',
    name: '',
    role: '',
    department: '',
    phone: '',
    email: '',
    status: 'active',
    remark: ''
  }
  userDialogVisible.value = true
}

const handleImportUsers = () => {
  ElMessage.success('用户导入成功')
}

const handleExportUsers = () => {
  ElMessage.success('用户导出成功')
}

const handleSearchUsers = () => {
  ElMessage.success('搜索成功')
}

const handleResetUserFilter = () => {
  userFilter.value = {
    username: '',
    role: '',
    status: ''
  }
}

const handleViewUser = (user) => {
  selectedUser.value = user
  ElMessage.info('查看用户详情')
}

const handleEditUser = (user) => {
  userDialogTitle.value = '编辑用户'
  userForm.value = {
    ...user,
    password: ''
  }
  userDialogVisible.value = true
}

const handleDeleteUser = (user) => {
  // 从userList中删除对应的用户
  const index = userList.value.findIndex(item => item.id === user.id)
  if (index !== -1) {
    userList.value.splice(index, 1)
  }
  ElMessage.success('用户已删除')
}

const handleSaveUser = () => {
  // 如果是编辑现有用户，更新userList
  if (userForm.value.id) {
    const index = userList.value.findIndex(item => item.id === userForm.value.id)
    if (index !== -1) {
      userList.value[index] = {
        ...userList.value[index],
        username: userForm.value.username,
        name: userForm.value.name,
        role: userForm.value.role,
        department: userForm.value.department,
        phone: userForm.value.phone,
        email: userForm.value.email,
        status: userForm.value.status
      }
    }
  } else {
    // 如果是添加新用户，添加到userList
    const newUser = {
      id: 'USER' + (userList.value.length + 1).toString().padStart(3, '0'),
      username: userForm.value.username,
      name: userForm.value.name,
      role: userForm.value.role,
      department: userForm.value.department,
      phone: userForm.value.phone,
      email: userForm.value.email,
      status: userForm.value.status,
      createTime: new Date().toLocaleString('zh-CN')
    }
    userList.value.push(newUser)
  }
  
  ElMessage.success('用户保存成功')
  userDialogVisible.value = false
}

// 角色管理
const handleAddRole = () => {
  roleDialogTitle.value = '添加角色'
  roleForm.value = {
    id: '',
    name: '',
    description: '',
    permissions: []
  }
  roleDialogVisible.value = true
}

const handleViewRole = (role) => {
  selectedRole.value = role
  ElMessage.info('查看角色详情')
}

const handleEditRole = (role) => {
  roleDialogTitle.value = '编辑角色'
  roleForm.value = {
    ...role,
    permissions: []
  }
  roleDialogVisible.value = true
}

const handleDeleteRole = (role) => {
  // 从roleList中删除对应的角色
  const index = roleList.value.findIndex(item => item.id === role.id)
  if (index !== -1) {
    roleList.value.splice(index, 1)
  }
  ElMessage.success('角色已删除')
}

const handleSaveRole = () => {
  // 如果是编辑现有角色，更新roleList
  if (roleForm.value.id) {
    const index = roleList.value.findIndex(item => item.id === roleForm.value.id)
    if (index !== -1) {
      roleList.value[index] = {
        ...roleList.value[index],
        name: roleForm.value.name,
        description: roleForm.value.description
      }
    }
  } else {
    // 如果是添加新角色，添加到roleList
    const newRole = {
      id: 'ROLE' + (roleList.value.length + 1).toString().padStart(3, '0'),
      name: roleForm.value.name,
      description: roleForm.value.description,
      userCount: 0,
      createTime: new Date().toLocaleString('zh-CN')
    }
    roleList.value.push(newRole)
  }
  
  ElMessage.success('角色保存成功')
  roleDialogVisible.value = false
}

// 权限管理
const handleRefreshPermissions = () => {
  ElMessage.success('权限刷新成功')
}

// 系统设置
const handleSaveSettings = () => {
  ElMessage.success('系统设置保存成功')
}

// 系统日志
const handleExportLogs = () => {
  ElMessage.success('日志导出成功')
}

const handleClearLogs = () => {
  ElMessage.success('日志清空成功')
}

const handleSearchLogs = () => {
  ElMessage.success('搜索成功')
}

const handleResetLogFilter = () => {
  logFilter.value = {
    type: '',
    operator: '',
    timeRange: []
  }
}

// 辅助方法
const getRoleType = (role) => {
  switch (role) {
    case 'admin': return 'primary'
    case 'operator': return 'success'
    case 'viewer': return 'info'
    default: return 'info'
  }
}

const getRoleText = (role) => {
  switch (role) {
    case 'admin': return '管理员'
    case 'operator': return '运维人员'
    case 'viewer': return '查看人员'
    default: return '未知'
  }
}

const getLogType = (type) => {
  switch (type) {
    case 'login': return 'info'
    case 'operation': return 'success'
    case 'error': return 'danger'
    default: return 'info'
  }
}

const getLogTypeText = (type) => {
  switch (type) {
    case 'login': return '登录'
    case 'operation': return '操作'
    case 'error': return '异常'
    default: return '未知'
  }
}
</script>

<style scoped>
.system-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.content-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.content-header h2 {
  font-size: 20px;
  font-weight: 600;
  color: #e2e8f0;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}

/* 标签页内容 */
.system-tabs {
  flex: 1;
  background-color: #0f172a;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  overflow: auto;
  display: flex;
  flex-direction: column;
}

.tab-content {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.tab-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.tab-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #e2e8f0;
  margin: 0;
}

/* 筛选区 */
.filter-container {
  background-color: #1e293b;
  border-radius: 8px;
  padding: 15px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2);
  margin-bottom: 20px;
}

.filter-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 15px;
}

/* 表格 */
.user-table,
.role-table,
.log-table {
  flex: 1;
  overflow: auto;
}

/* 权限树 */
.permission-tree {
  flex: 1;
  background-color: #1e293b;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2);
  overflow: auto;
}

/* 设置表单 */
.settings-form {
  flex: 1;
  overflow: auto;
}

.threshold-card,
.notification-card {
  margin-top: 10px;
  background-color: #1e293b;
  border-color: #334155;
}

/* 响应式设计 */
/* 详情面板样式 */
.user-detail-container,
.role-detail-container {
  position: fixed;
  top: 0;
  right: 0;
  width: 400px;
  height: 100vh;
  background-color: #0f172a;
  border-left: 1px solid #334155;
  box-shadow: -2px 0 8px rgba(0, 0, 0, 0.3);
  z-index: 1000;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #334155;
}

.detail-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #e2e8f0;
  margin: 0;
}

.detail-content {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

.detail-section {
  margin-bottom: 30px;
}

.detail-section h4 {
  font-size: 14px;
  font-weight: 500;
  color: #e2e8f0;
  margin: 0 0 15px 0;
  padding-bottom: 5px;
  border-bottom: 1px solid #334155;
}

.detail-form {
  margin-top: 10px;
}

.detail-form .el-form-item {
  margin-bottom: 10px;
}

.detail-form .el-form-item__content {
  color: #94a3b8;
}

@media (max-width: 1200px) {
  .header-actions {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .filter-form {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .user-detail-container,
  .role-detail-container {
    width: 100%;
  }
}
</style>