<template>
  <div class="app-container">
    <!-- 顶部导航栏 -->
    <header class="header">
      <div class="header-left">
        <h1>华能西安热工院主动消防系统</h1>
      </div>
      <div class="header-right">
        <span class="user-info">系统管理员，您好！</span>
        <span class="current-time">{{ currentTime }}</span>
        <el-badge :value="notificationCount" class="notification-icon">
          <el-icon size="20"><Bell /></el-icon>
        </el-badge>
      </div>
    </header>

    <div class="main-content">
      <!-- 左侧侧边栏 -->
      <aside class="sidebar">
        <el-menu
          :default-active="activeMenu"
          class="sidebar-menu"
          background-color="#0f172a"
          text-color="#94a3b8"
          active-text-color="#38bdf8"
          router
        >
          <el-menu-item index="overview">
            <el-icon><PieChart /></el-icon>
            <span>态势总览</span>
          </el-menu-item>
          <el-menu-item index="monitoring">
            <el-icon><View /></el-icon>
            <span>消防监测</span>
          </el-menu-item>
          <el-menu-item index="alarm">
            <el-icon><Warning /></el-icon>
            <span>火灾告警</span>
          </el-menu-item>
          <el-menu-item index="task">
            <el-icon><List /></el-icon>
            <span>消防任务</span>
          </el-menu-item>
          <el-menu-item index="drone">
            <el-icon><TakeawayBox /></el-icon>
            <span>消防无人机</span>
          </el-menu-item>
          <el-menu-item index="device" class="active-menu-item">
            <el-icon><Monitor /></el-icon>
            <span>设备管理</span>
          </el-menu-item>
          <el-menu-item index="station">
            <el-icon><OfficeBuilding /></el-icon>
            <span>场站管理</span>
          </el-menu-item>
          <el-menu-item index="system">
            <el-icon><Setting /></el-icon>
            <span>系统管理</span>
          </el-menu-item>
          <el-menu-item index="dji">
            <el-icon><Cpu /></el-icon>
            <span>DJI调测</span>
          </el-menu-item>
        </el-menu>
      </aside>

      <!-- 主内容区 -->
      <main class="content">
        <div class="content-header">
          <h2>设备管理</h2>
        </div>

        <!-- 搜索筛选栏 -->
        <div class="search-filter">
          <el-form :inline="true" class="search-form">
            <el-form-item label="风电场">
              <el-select v-model="searchForm.windFarm" placeholder="请选择">
                <el-option label="风电场1" value="1" />
                <el-option label="风电场2" value="2" />
                <el-option label="风电场3" value="3" />
              </el-select>
            </el-form-item>
            <el-form-item label="设备类型">
              <el-select v-model="searchForm.deviceType" placeholder="请选择">
                <el-option label="传感器" value="sensor" />
                <el-option label="控制器" value="controller" />
                <el-option label="执行器" value="executor" />
              </el-select>
            </el-form-item>
            <el-form-item label="状态">
              <el-select v-model="searchForm.status" placeholder="请选择">
                <el-option label="在线" value="online" />
                <el-option label="离线" value="offline" />
                <el-option label="故障" value="fault" />
              </el-select>
            </el-form-item>
            <el-form-item label="设备名称">
              <el-input v-model="searchForm.deviceName" placeholder="请输入" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSearch">查询</el-button>
              <el-button @click="handleReset">重置</el-button>
            </el-form-item>
          </el-form>
        </div>

        <!-- 功能按钮栏 -->
        <div class="action-buttons">
          <div class="left-buttons">
            <el-button type="primary" icon="Plus" @click="handleAddDevice">
              新增设备
            </el-button>
            <el-button type="success" icon="Upload" @click="handleBatchImport">
              批量导入
            </el-button>
          </div>
          <div class="right-buttons">
            <el-button type="info" icon="Download" @click="handleDownloadTemplate">
              下载模板
            </el-button>
            <el-button type="warning" icon="Share" @click="handleExport">
              导出
            </el-button>
          </div>
        </div>

        <!-- 数据表格 -->
        <el-table
          :data="deviceData"
          style="width: 100%"
          class="device-table"
        >
          <el-table-column prop="index" label="序号" width="80" />
          <el-table-column prop="stationName" label="场站名称" />
          <el-table-column prop="deviceName" label="设备名称" />
          <el-table-column prop="deviceCode" label="设备编码" />
          <el-table-column prop="deviceType" label="设备类型" />
          <el-table-column prop="relatedDevice" label="关联设备" />
          <el-table-column prop="status" label="设备状态">
            <template #default="scope">
              <div class="status-indicator">
                <span class="status-dot" :class="scope.row.statusClass"></span>
                <span>{{ scope.row.statusText }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="responsiblePerson" label="设备负责人" />
          <el-table-column prop="location" label="位置" />
          <el-table-column label="操作" width="120">
            <template #default="scope">
              <el-button type="primary" size="small" @click="handleEdit(scope.row)">
                编辑
              </el-button>
              <el-button type="danger" size="small" @click="handleDelete(scope.row)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页控件 -->
        <div class="pagination">
          <el-pagination
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="currentPage"
            :page-sizes="[10, 20, 50, 100]"
            :page-size="pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
          />
        </div>
      </main>
    </div>

    <!-- 新增/编辑设备弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="500px"
      class="device-dialog"
    >
      <el-form :model="deviceForm" label-width="100px">
        <el-form-item label="设备名称">
          <el-input v-model="deviceForm.deviceName" placeholder="请输入设备名称" />
        </el-form-item>
        <el-form-item label="设备编码">
          <el-input v-model="deviceForm.deviceCode" placeholder="请输入设备编码" />
        </el-form-item>
        <el-form-item label="设备类型">
          <el-select v-model="deviceForm.deviceType" placeholder="请选择">
            <el-option label="传感器" value="传感器" />
            <el-option label="控制器" value="控制器" />
            <el-option label="执行器" value="执行器" />
            <el-option label="NVR" value="NVR" />
            <el-option label="HPN控制器" value="HPN控制器" />
          </el-select>
        </el-form-item>
        <el-form-item label="风电场">
          <el-select v-model="deviceForm.stationName" placeholder="请选择">
            <el-option label="神池护驾池" value="神池护驾池" />
            <el-option label="神池护甲池VR" value="神池护甲池VR" />
          </el-select>
        </el-form-item>
        <el-form-item label="负责人">
          <el-input v-model="deviceForm.responsiblePerson" placeholder="请输入负责人" />
        </el-form-item>
        <el-form-item label="位置">
          <el-input v-model="deviceForm.location" placeholder="请输入位置" />
        </el-form-item>
        <el-form-item label="IP地址">
          <el-input v-model="deviceForm.ipAddress" placeholder="请输入IP地址" />
        </el-form-item>
        <el-form-item label="端口">
          <el-input v-model="deviceForm.port" placeholder="请输入端口" />
        </el-form-item>
        <el-form-item label="用户名">
          <el-input v-model="deviceForm.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="deviceForm.password" type="password" placeholder="请输入密码" />
        </el-form-item>
        <el-form-item label="是否在线">
          <el-select v-model="deviceForm.isOnline" placeholder="请选择">
            <el-option label="是" value="是" />
            <el-option label="否" value="否" />
          </el-select>
        </el-form-item>
        <el-form-item label="设备照片">
          <div class="upload-container">
            <el-upload
              class="avatar-uploader"
              action="#"
              :show-file-list="false"
              :on-change="handleImageChange"
              :auto-upload="false"
            >
              <div v-if="deviceForm.deviceImage" class="image-preview">
                <img :src="deviceForm.deviceImage" alt="设备照片" />
              </div>
              <div v-else class="upload-placeholder">
                <el-icon><Plus /></el-icon>
                <span>上传照片</span>
              </div>
            </el-upload>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSaveDevice">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 批量导入弹窗 -->
    <el-dialog
      v-model="importDialogVisible"
      title="批量导入设备"
      width="400px"
      class="import-dialog"
    >
      <el-form>
        <el-form-item label="上传文件">
          <el-upload
            class="upload-file"
            action="#"
            :show-file-list="true"
            :on-change="handleFileChange"
            :auto-upload="false"
          >
            <el-button type="primary" icon="Upload">选择文件</el-button>
            <template #tip>
              <div class="el-upload__tip">
                请上传Excel文件，支持.xlsx格式
              </div>
            </template>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="importDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleImportConfirm">导入</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 删除确认对话框 -->
    <el-dialog
      v-model="deleteDialogVisible"
      title="确认删除"
      width="300px"
      class="delete-dialog"
    >
      <p>确定要删除此设备吗？</p>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="deleteDialogVisible = false">取消</el-button>
          <el-button type="danger" @click="handleDeleteConfirm">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { 
  Bell, PieChart, View, Warning, List, TakeawayBox, 
  Monitor, OfficeBuilding, Setting, Cpu, Plus, Upload, 
  Download, Share 
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

// 响应式数据
const currentTime = ref('')
const notificationCount = ref(3)
const activeMenu = ref('device')
const searchForm = ref({
  windFarm: '',
  deviceType: '',
  status: '',
  deviceName: ''
})

// 模拟设备数据
const deviceData = ref([
  {
    index: 1,
    stationName: '神池护驾池',
    deviceName: '新能源烟感',
    deviceCode: '新能源烟感123',
    deviceType: 'HPN控制器',
    relatedDevice: '消防控制器',
    status: 'online',
    statusClass: 'online',
    statusText: '在线',
    responsiblePerson: '张三',
    location: 'A区1号塔',
    ipAddress: '192.168.1.100',
    port: '8080',
    username: 'admin',
    password: '123456',
    isOnline: '是'
  },
  {
    index: 2,
    stationName: '神池护甲池VR',
    deviceName: '新能源NVR',
    deviceCode: '11111111',
    deviceType: 'NVR',
    relatedDevice: '消防控制器',
    status: 'online',
    statusClass: 'online',
    statusText: '在线',
    responsiblePerson: '李四',
    location: 'B区3号塔',
    ipAddress: '192.168.1.101',
    port: '8080',
    username: 'admin',
    password: '123456',
    isOnline: '是'
  }
])

// 分页数据
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(2)

// 弹窗相关数据
const dialogVisible = ref(false)
const importDialogVisible = ref(false)
const deleteDialogVisible = ref(false)
const dialogTitle = ref('新增设备')
const currentDevice = ref(null)

// 设备表单数据
const deviceForm = ref({
  deviceName: '',
  deviceCode: '',
  deviceType: '',
  stationName: '',
  responsiblePerson: '',
  location: '',
  ipAddress: '',
  port: '',
  username: '',
  password: '',
  isOnline: '',
  deviceImage: ''
})

// 导入文件数据
const importFile = ref(null)

// 计算属性
const formattedTime = computed(() => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  const seconds = String(now.getSeconds()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
})

// 方法
const updateCurrentTime = () => {
  currentTime.value = formattedTime.value
}

const handleSearch = () => {
  console.log('搜索参数:', searchForm.value)
  // 这里可以添加搜索逻辑
}

const handleReset = () => {
  searchForm.value = {
    windFarm: '',
    deviceType: '',
    status: '',
    deviceName: ''
  }
}

// 新增设备
const handleAddDevice = () => {
  dialogTitle.value = '新增设备'
  currentDevice.value = null
  deviceForm.value = {
    deviceName: '',
    deviceCode: '',
    deviceType: '',
    stationName: '',
    responsiblePerson: '',
    location: '',
    ipAddress: '',
    port: '',
    username: '',
    password: '',
    isOnline: '',
    deviceImage: ''
  }
  dialogVisible.value = true
}

// 编辑设备
const handleEdit = (row) => {
  dialogTitle.value = '编辑设备'
  currentDevice.value = row
  deviceForm.value = {
    deviceName: row.deviceName,
    deviceCode: row.deviceCode,
    deviceType: row.deviceType,
    stationName: row.stationName,
    responsiblePerson: row.responsiblePerson,
    location: row.location,
    ipAddress: row.ipAddress || '',
    port: row.port || '',
    username: row.username || '',
    password: row.password || '',
    isOnline: row.isOnline || '',
    deviceImage: row.deviceImage || ''
  }
  dialogVisible.value = true
}

// 保存设备
const handleSaveDevice = () => {
  if (currentDevice.value) {
    // 编辑设备
    const index = deviceData.value.findIndex(item => item.index === currentDevice.value.index)
    if (index !== -1) {
      deviceData.value[index] = {
        ...deviceData.value[index],
        ...deviceForm.value,
        status: deviceForm.value.isOnline === '是' ? 'online' : 'offline',
        statusClass: deviceForm.value.isOnline === '是' ? 'online' : 'offline',
        statusText: deviceForm.value.isOnline === '是' ? '在线' : '离线'
      }
    }
  } else {
    // 新增设备
    const newDevice = {
      index: deviceData.value.length + 1,
      ...deviceForm.value,
      relatedDevice: '消防控制器',
      status: deviceForm.value.isOnline === '是' ? 'online' : 'offline',
      statusClass: deviceForm.value.isOnline === '是' ? 'online' : 'offline',
      statusText: deviceForm.value.isOnline === '是' ? '在线' : '离线'
    }
    deviceData.value.push(newDevice)
    total.value++
  }
  dialogVisible.value = false
  ElMessage.success('设备保存成功')
}

// 删除设备
const handleDelete = (row) => {
  currentDevice.value = row
  deleteDialogVisible.value = true
}

// 确认删除
const handleDeleteConfirm = () => {
  if (currentDevice.value) {
    const index = deviceData.value.findIndex(item => item.index === currentDevice.value.index)
    if (index !== -1) {
      deviceData.value.splice(index, 1)
      total.value--
      // 更新序号
      deviceData.value.forEach((item, i) => {
        item.index = i + 1
      })
    }
  }
  deleteDialogVisible.value = false
  ElMessage.success('设备删除成功')
}

// 批量导入
const handleBatchImport = () => {
  importDialogVisible.value = true
}

// 处理文件选择
const handleFileChange = (file) => {
  importFile.value = file.raw
  console.log('选择的文件:', file.raw)
}

// 确认导入
const handleImportConfirm = () => {
  if (importFile.value) {
    // 这里可以添加文件上传和导入逻辑
    console.log('导入文件:', importFile.value)
    importDialogVisible.value = false
    ElMessage.success('设备导入成功')
  } else {
    ElMessage.warning('请选择要导入的文件')
  }
}

// 下载模板
const handleDownloadTemplate = () => {
  // 这里可以添加下载模板的逻辑
  console.log('下载模板')
  ElMessage.success('模板下载成功')
}

// 导出
const handleExport = () => {
  // 这里可以添加导出逻辑
  console.log('导出设备数据')
  ElMessage.success('设备数据导出成功')
}

// 处理图片上传
const handleImageChange = (file) => {
  // 这里可以添加图片上传逻辑
  console.log('选择的图片:', file.raw)
  // 模拟图片上传，使用本地图片路径
  deviceForm.value.deviceImage = URL.createObjectURL(file.raw)
}

const handleSizeChange = (size) => {
  pageSize.value = size
  console.log(`每页 ${size} 条`)
}

const handleCurrentChange = (current) => {
  currentPage.value = current
  console.log(`当前页: ${current}`)
}

// 生命周期
onMounted(() => {
  updateCurrentTime()
  setInterval(updateCurrentTime, 1000)
})
</script>

<style scoped>
.app-container {
  height: 100vh;
  background-color: #0f172a;
  color: #e2e8f0;
  display: flex;
  flex-direction: column;
}

/* 顶部导航栏 */
.header {
  height: 60px;
  background-color: #1e293b;
  border-bottom: 1px solid #334155;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

.header-left h1 {
  font-size: 18px;
  font-weight: 600;
  color: #38bdf8;
  margin: 0;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.user-info {
  font-size: 14px;
  color: #94a3b8;
}

.current-time {
  font-size: 14px;
  color: #94a3b8;
}

.notification-icon {
  cursor: pointer;
}

/* 主内容区 */
.main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

/* 左侧侧边栏 */
.sidebar {
  width: 200px;
  background-color: #0f172a;
  border-right: 1px solid #334155;
  overflow-y: auto;
}

.sidebar-menu {
  border-right: none;
  height: 100%;
}

.active-menu-item {
  background-color: rgba(56, 189, 248, 0.1) !important;
}

/* 右侧内容区 */
.content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  background-color: #1e293b;
}

.content-header h2 {
  font-size: 20px;
  font-weight: 600;
  color: #e2e8f0;
  margin: 0 0 20px 0;
}

/* 搜索筛选栏 */
.search-filter {
  background-color: #0f172a;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.search-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 15px;
}

/* 功能按钮栏 */
.action-buttons {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.left-buttons, .right-buttons {
  display: flex;
  gap: 10px;
}

/* 数据表格 */
.device-table {
  background-color: #0f172a;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  margin-bottom: 20px;
}

.el-table th {
  background-color: #1e293b !important;
  color: #94a3b8 !important;
  border-bottom: 1px solid #334155 !important;
}

.el-table tr {
  background-color: #0f172a !important;
  color: #e2e8f0 !important;
  border-bottom: 1px solid #334155 !important;
}

.el-table tr:hover {
  background-color: rgba(56, 189, 248, 0.05) !important;
}

/* 状态指示器 */
.status-indicator {
  display: flex;
  align-items: center;
  gap: 6px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-dot.online {
  background-color: #10b981;
  box-shadow: 0 0 8px rgba(16, 185, 129, 0.5);
}

.status-dot.offline {
  background-color: #64748b;
}

.status-dot.fault {
  background-color: #ef4444;
  box-shadow: 0 0 8px rgba(239, 68, 68, 0.5);
}

/* 分页控件 */
.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.el-pagination {
  --el-pagination-fill-color: #0f172a;
  --el-pagination-button-color: #94a3b8;
  --el-pagination-button-hover-color: #38bdf8;
  --el-pagination-button-active-color: #38bdf8;
}

/* 滚动条样式 */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: #0f172a;
}

::-webkit-scrollbar-thumb {
  background: #334155;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #475569;
}

/* 弹窗样式 */
.device-dialog,
.import-dialog,
.delete-dialog {
  --el-dialog-background-color: #0f172a;
  --el-dialog-border-color: #334155;
  --el-dialog-title-color: #e2e8f0;
}

.device-dialog .el-form-item__label {
  color: #94a3b8;
}

.device-dialog .el-input__wrapper,
.device-dialog .el-select {
  background-color: #1e293b;
  border-color: #334155;
}

.device-dialog .el-input__wrapper:hover,
.device-dialog .el-select:hover {
  border-color: #38bdf8;
}

.device-dialog .el-input__input,
.device-dialog .el-select__caret {
  color: #e2e8f0;
}

/* 上传组件样式 */
.upload-container {
  display: flex;
  align-items: center;
}

.avatar-uploader {
  width: 120px;
  height: 120px;
}

.image-preview {
  width: 120px;
  height: 120px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #334155;
}

.image-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.upload-placeholder {
  width: 120px;
  height: 120px;
  border: 1px dashed #334155;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
  cursor: pointer;
  transition: all 0.3s;
}

.upload-placeholder:hover {
  border-color: #38bdf8;
  color: #38bdf8;
}

.upload-placeholder el-icon {
  font-size: 24px;
  margin-bottom: 8px;
}

.upload-file .el-upload__tip {
  color: #94a3b8;
}

/* 对话框底部按钮 */
.dialog-footer .el-button {
  margin-left: 10px;
}

/* 表单样式 */
.device-dialog .el-form {
  max-height: 400px;
  overflow-y: auto;
}

/* 消息提示样式 */
.el-message {
  min-width: 280px;
  background-color: rgba(15, 23, 42, 0.9);
  border-color: #334155;
  color: #e2e8f0;
}

.el-message--success {
  background-color: rgba(16, 185, 129, 0.1);
  border-color: #10b981;
}

.el-message--warning {
  background-color: rgba(245, 158, 11, 0.1);
  border-color: #f59e0b;
}

.el-message--error {
  background-color: rgba(239, 68, 68, 0.1);
  border-color: #ef4444;
}
</style>