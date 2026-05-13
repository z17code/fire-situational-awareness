<template>
  <div class="drone-container">
    <div class="content-header">
      <h2>消防无人机</h2>
      <div class="header-actions">
        <el-button type="primary" icon="Refresh" @click="handleRefresh">
          刷新状态
        </el-button>
        <el-button type="success" :icon="VideoCamera" @click="handleTakeoff">
          起飞
        </el-button>
        <el-button type="danger" :icon="CircleClose" @click="handleLanding">
          降落
        </el-button>
        <el-button type="info" icon="Setting" @click="handleSetHomePoint">
          设置返航点
        </el-button>
        <el-button type="info" icon="Top" @click="handleReturnHome">
          一键返航
        </el-button>
        <el-button type="warning" icon="CollectionTag" @click="handleTaskAssign">
          任务分配
        </el-button>
        <el-button type="info" icon="Camera" @click="handleLiveFeed">
          实时画面
        </el-button>
        <el-button type="info" icon="ArrowLeft" @click="handleBack">
          返回总览
        </el-button>
      </div>
    </div>

    <!-- 无人机状态与控制区 -->
    <div class="drone-status-control">
      <div class="status-panel">
        <h3>无人机状态</h3>
        <div class="status-grid">
          <div class="status-item">
            <span class="status-label">状态</span>
            <span class="status-value" :class="droneStatus.status === 'online' ? 'status-online' : 'status-offline'">
              {{ getStatusText(droneStatus.status) }}
            </span>
          </div>
          <div class="status-item">
            <span class="status-label">电量</span>
            <span class="status-value">{{ droneStatus.battery }}%</span>
          </div>
          <div class="status-item">
            <span class="status-label">飞行高度</span>
            <span class="status-value">{{ droneStatus.altitude }}m</span>
          </div>
          <div class="status-item">
            <span class="status-label">飞行速度</span>
            <span class="status-value">{{ droneStatus.speed }}m/s</span>
          </div>
          <div class="status-item">
            <span class="status-label">GPS信号</span>
            <span class="status-value">{{ droneStatus.gps }}星</span>
          </div>
          <div class="status-item">
            <span class="status-label">所在位置</span>
            <span class="status-value">{{ droneStatus.location }}</span>
          </div>
        </div>
      </div>
      
      <div class="control-panel">
        <h3>飞行控制</h3>
        <div class="control-grid">
          <div class="control-item">
            <el-button type="primary" @click="handleAscend">上升</el-button>
          </div>
          <div class="control-row">
            <el-button type="primary" @click="handleLeft">左移</el-button>
            <el-button type="primary" @click="handleForward">前进</el-button>
            <el-button type="primary" @click="handleRight">右移</el-button>
          </div>
          <div class="control-item">
            <el-button type="primary" @click="handleDescend">下降</el-button>
          </div>
          <div class="control-row">
            <el-button type="primary" @click="handleYawLeft">左偏航</el-button>
            <el-button type="primary" @click="handleBackward">后退</el-button>
            <el-button type="primary" @click="handleYawRight">右偏航</el-button>
          </div>
        </div>
        <div class="control-settings">
          <el-form :inline="true">
            <el-form-item label="飞行模式">
              <el-select v-model="flightMode" placeholder="选择模式">
                <el-option label="手动模式" value="manual" />
                <el-option label="自动模式" value="auto" />
                <el-option label="巡航模式" value="cruise" />
              </el-select>
            </el-form-item>
            <el-form-item label="速度">
              <el-slider v-model="flightSpeed" :min="0" :max="10" :step="0.5" />
            </el-form-item>
          </el-form>
        </div>
      </div>
    </div>

    <!-- 无人机列表区 -->
    <div class="drone-list-container">
      <div class="drone-list-header">
        <h3>无人机列表</h3>
        <div class="header-actions">
          <el-input v-model="searchQuery" placeholder="搜索无人机" style="width: 200px;" />
          <el-button type="primary" @click="handleSearch">搜索</el-button>
        </div>
      </div>
      <el-table
        :data="droneList"
        style="width: 100%"
        class="drone-table"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="无人机ID" width="120" />
        <el-table-column prop="name" label="无人机名称" />
        <el-table-column prop="model" label="型号" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">{{ getStatusText(scope.row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="battery" label="电量" width="100">
          <template #default="scope">
            <el-progress :percentage="scope.row.battery" :color="getBatteryColor(scope.row.battery)" :status="getBatteryStatus(scope.row.battery)" />
          </template>
        </el-table-column>
        <el-table-column prop="location" label="位置" />
        <el-table-column prop="altitude" label="高度" width="100" />
        <el-table-column prop="task" label="当前任务" />
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleSelectDrone(scope.row)">
              选择
            </el-button>
            <el-button type="info" size="small" @click="handleViewDetails(scope.row)">
              详情
            </el-button>
            <el-button type="warning" size="small" @click="handleAssignTask(scope.row)">
              任务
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
    </div>

    <!-- 实时监控画面 -->
    <div class="monitoring-container">
      <h3>实时监控</h3>
      <div class="video-grid">
        <div class="video-item">
          <div class="video-header">
            <span>主摄像头</span>
            <span class="video-status">在线</span>
          </div>
          <div class="video-content">
            <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=drone%20aerial%20view%20of%20solar%20farm%20with%20fire%20detection&image_size=landscape_16_9" alt="主摄像头" />
          </div>
          <div class="video-controls">
            <el-button type="primary" size="small">
              <el-icon><Camera /></el-icon> 拍照
            </el-button>
            <el-button type="info" size="small">
              <el-icon><VideoPlay /></el-icon> 录像
            </el-button>
          </div>
        </div>
        <div class="video-item">
          <div class="video-header">
            <span>热成像</span>
            <span class="video-status">在线</span>
          </div>
          <div class="video-content">
            <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=thermal%20imaging%20camera%20view%20showing%20heat%20signature&image_size=landscape_16_9" alt="热成像" />
          </div>
          <div class="video-controls">
            <el-button type="primary" size="small">
              <el-icon><Camera /></el-icon> 拍照
            </el-button>
            <el-button type="info" size="small">
              <el-icon><VideoPlay /></el-icon> 录像
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 无人机任务管理 -->
    <div class="task-management-container">
      <h3>任务管理</h3>
      <div class="task-tabs">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="待执行任务" name="pending">
            <el-table :data="pendingTasks" style="width: 100%">
              <el-table-column prop="id" label="任务ID" width="120" />
              <el-table-column prop="name" label="任务名称" />
              <el-table-column prop="type" label="任务类型" width="100" />
              <el-table-column prop="target" label="目标区域" />
              <el-table-column prop="priority" label="优先级" width="100">
                <template #default="scope">
                  <el-tag :type="getPriorityType(scope.row.priority)">{{ scope.row.priority }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="150">
                <template #default="scope">
                  <el-button type="primary" size="small" @click="handleExecuteTask(scope.row)">
                    执行
                  </el-button>
                  <el-button type="danger" size="small" @click="handleCancelTask(scope.row)">
                    取消
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <el-tab-pane label="执行中任务" name="executing">
            <el-table :data="executingTasks" style="width: 100%">
              <el-table-column prop="id" label="任务ID" width="120" />
              <el-table-column prop="name" label="任务名称" />
              <el-table-column prop="type" label="任务类型" width="100" />
              <el-table-column prop="progress" label="进度" width="150">
                <template #default="scope">
                  <el-progress :percentage="scope.row.progress" />
                </template>
              </el-table-column>
              <el-table-column prop="remainingTime" label="剩余时间" width="150" />
              <el-table-column label="操作" width="150">
                <template #default="scope">
                  <el-button type="warning" size="small" @click="handlePauseTask(scope.row)">
                    暂停
                  </el-button>
                  <el-button type="danger" size="small" @click="handleCancelTask(scope.row)">
                    取消
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <el-tab-pane label="已完成任务" name="completed">
            <el-table :data="completedTasks" style="width: 100%">
              <el-table-column prop="id" label="任务ID" width="120" />
              <el-table-column prop="name" label="任务名称" />
              <el-table-column prop="type" label="任务类型" width="100" />
              <el-table-column prop="startTime" label="开始时间" width="180" />
              <el-table-column prop="endTime" label="结束时间" width="180" />
              <el-table-column prop="result" label="任务结果" width="100">
                <template #default="scope">
                  <el-tag :type="scope.row.result === '成功' ? 'success' : 'danger'">{{ scope.row.result }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="100">
                <template #default="scope">
                  <el-button type="info" size="small" @click="handleViewTaskDetail(scope.row)">
                    详情
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>

    <!-- 无人机详情弹窗 -->
    <el-dialog
      v-model="droneDetailDialogVisible"
      title="无人机详情"
      width="600px"
    >
      <div class="drone-detail">
        <div class="detail-section">
          <h4>基本信息</h4>
          <el-form :model="selectedDrone" label-width="120px">
            <el-form-item label="无人机ID">
              <span>{{ selectedDrone.id }}</span>
            </el-form-item>
            <el-form-item label="无人机名称">
              <span>{{ selectedDrone.name }}</span>
            </el-form-item>
            <el-form-item label="型号">
              <span>{{ selectedDrone.model }}</span>
            </el-form-item>
            <el-form-item label="状态">
              <el-tag :type="getStatusType(selectedDrone.status)">{{ getStatusText(selectedDrone.status) }}</el-tag>
            </el-form-item>
            <el-form-item label="电量">
              <span>{{ selectedDrone.battery }}%</span>
            </el-form-item>
            <el-form-item label="位置">
              <span>{{ selectedDrone.location }}</span>
            </el-form-item>
            <el-form-item label="高度">
              <span>{{ selectedDrone.altitude }}m</span>
            </el-form-item>
            <el-form-item label="速度">
              <span>{{ selectedDrone.speed }}m/s</span>
            </el-form-item>
          </el-form>
        </div>
        <div class="detail-section">
          <h4>技术参数</h4>
          <el-form :model="selectedDrone.params" label-width="120px">
            <el-form-item label="最大飞行高度">
              <span>{{ selectedDrone.params.maxAltitude }}m</span>
            </el-form-item>
            <el-form-item label="最大飞行速度">
              <span>{{ selectedDrone.params.maxSpeed }}m/s</span>
            </el-form-item>
            <el-form-item label="续航时间">
              <span>{{ selectedDrone.params.batteryLife }}分钟</span>
            </el-form-item>
            <el-form-item label="最大载荷">
              <span>{{ selectedDrone.params.maxPayload }}kg</span>
            </el-form-item>
            <el-form-item label="摄像头分辨率">
              <span>{{ selectedDrone.params.cameraResolution }}</span>
            </el-form-item>
          </el-form>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="droneDetailDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 任务分配弹窗 -->
    <el-dialog
      v-model="taskAssignDialogVisible"
      title="任务分配"
      width="600px"
    >
      <el-form :model="taskAssignForm" label-width="100px">
        <el-form-item label="任务名称" required>
          <el-input v-model="taskAssignForm.name" placeholder="请输入任务名称" />
        </el-form-item>
        <el-form-item label="任务类型" required>
          <el-select v-model="taskAssignForm.type" placeholder="请选择">
            <el-option label="巡检任务" value="inspection" />
            <el-option label="火情侦察" value="reconnaissance" />
            <el-option label="应急救援" value="rescue" />
          </el-select>
        </el-form-item>
        <el-form-item label="目标区域" required>
          <el-select v-model="taskAssignForm.target" placeholder="请选择">
            <el-option label="风电场A区" value="windA" />
            <el-option label="风电场B区" value="windB" />
            <el-option label="光伏区" value="solar" />
            <el-option label="储能区" value="storage" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级" required>
          <el-select v-model="taskAssignForm.priority" placeholder="请选择">
            <el-option label="低" value="低" />
            <el-option label="中" value="中" />
            <el-option label="高" value="高" />
            <el-option label="紧急" value="紧急" />
          </el-select>
        </el-form-item>
        <el-form-item label="执行时间" required>
          <el-date-picker v-model="taskAssignForm.executionTime" type="datetime" placeholder="选择时间" />
        </el-form-item>
        <el-form-item label="任务描述" required>
          <el-input v-model="taskAssignForm.description" type="textarea" rows="4" placeholder="请详细描述任务内容" />
        </el-form-item>
        <el-form-item label="关联无人机" required>
          <el-select v-model="taskAssignForm.drones" placeholder="请选择" multiple>
            <el-option v-for="drone in droneList" :key="drone.id" :label="drone.name" :value="drone.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="taskAssignDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmitTaskAssign">提交</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { 
  Refresh, VideoCamera, CircleClose, Setting, Top, 
  CollectionTag, Camera, ArrowLeft 
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const router = useRouter()

// 响应式数据
const selectedDrone = ref(null)
const droneDetailDialogVisible = ref(false)
const taskAssignDialogVisible = ref(false)
const selectedRows = ref([])
const searchQuery = ref('')
const activeTab = ref('pending')
const flightMode = ref('manual')
const flightSpeed = ref(5)

// 分页数据
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(50)

// 无人机状态
const droneStatus = ref({
  status: 'online',
  battery: 85,
  altitude: 50,
  speed: 3.5,
  gps: 12,
  location: '风电场A区'
})

// 任务分配表单
const taskAssignForm = ref({
  name: '',
  type: '',
  target: '',
  priority: '',
  executionTime: new Date(),
  description: '',
  drones: []
})

// 模拟数据
const droneList = ref([
  {
    id: 'DR001',
    name: '无人机001',
    model: 'DJI Mavic 3',
    status: 'online',
    battery: 85,
    location: '风电场A区',
    altitude: 50,
    speed: 3.5,
    task: '巡检任务',
    params: {
      maxAltitude: 500,
      maxSpeed: 20,
      batteryLife: 45,
      maxPayload: 1,
      cameraResolution: '4K'
    }
  },
  {
    id: 'DR002',
    name: '无人机002',
    model: 'DJI Mavic 2 Pro',
    status: 'online',
    battery: 60,
    location: '风电场B区',
    altitude: 30,
    speed: 2.8,
    task: '空闲',
    params: {
      maxAltitude: 400,
      maxSpeed: 18,
      batteryLife: 35,
      maxPayload: 0.8,
      cameraResolution: '4K'
    }
  },
  {
    id: 'DR003',
    name: '无人机003',
    model: 'DJI Phantom 4 Pro',
    status: 'offline',
    battery: 20,
    location: '充电站',
    altitude: 0,
    speed: 0,
    task: '充电中',
    params: {
      maxAltitude: 300,
      maxSpeed: 16,
      batteryLife: 30,
      maxPayload: 0.5,
      cameraResolution: '2.7K'
    }
  }
])

const pendingTasks = ref([
  {
    id: 'DT20260418001',
    name: '风电场A区巡检',
    type: '巡检',
    target: '风电场A区',
    priority: '中'
  },
  {
    id: 'DT20260418002',
    name: '光伏区火情侦察',
    type: '侦察',
    target: '光伏区',
    priority: '紧急'
  }
])

const executingTasks = ref([
  {
    id: 'DT20260418003',
    name: '风电场B区巡检',
    type: '巡检',
    progress: 60,
    remainingTime: '10分钟'
  }
])

const completedTasks = ref([
  {
    id: 'DT20260417001',
    name: '储能区巡检',
    type: '巡检',
    startTime: '2026-04-17 09:00',
    endTime: '2026-04-17 09:30',
    result: '成功'
  }
])

// 方法
const handleRefresh = () => {
  ElMessage.success('无人机状态刷新成功')
}

const handleTakeoff = () => {
  ElMessage.success('无人机起飞指令已下发')
}

const handleLanding = () => {
  ElMessage.success('无人机降落指令已下发')
}

const handleSetHomePoint = () => {
  ElMessage.success('返航点已设置')
}

const handleReturnHome = () => {
  ElMessage.success('无人机返航指令已下发')
}

const handleTaskAssign = () => {
  taskAssignDialogVisible.value = true
}

const handleLiveFeed = () => {
  ElMessage.info('打开实时画面')
}

const handleBack = () => {
  router.push('/overview')
}

const handleAscend = () => {
  ElMessage.info('上升')
}

const handleDescend = () => {
  ElMessage.info('下降')
}

const handleForward = () => {
  ElMessage.info('前进')
}

const handleBackward = () => {
  ElMessage.info('后退')
}

const handleLeft = () => {
  ElMessage.info('左移')
}

const handleRight = () => {
  ElMessage.info('右移')
}

const handleYawLeft = () => {
  ElMessage.info('左偏航')
}

const handleYawRight = () => {
  ElMessage.info('右偏航')
}

const handleSearch = () => {
  console.log('搜索参数:', searchQuery.value)
  // 模拟搜索效果，根据搜索查询过滤无人机列表
  const filteredList = droneList.value.filter(drone => {
    return drone.name.includes(searchQuery.value) || 
           drone.id.includes(searchQuery.value) || 
           drone.model.includes(searchQuery.value) ||
           drone.location.includes(searchQuery.value)
  })
  ElMessage.success('搜索成功，共找到 ' + filteredList.length + ' 架无人机')
  // 实际项目中这里应该更新无人机列表
  // droneList.value = filteredList
}

const handleSelectionChange = (val) => {
  selectedRows.value = val
}

const handleSelectDrone = (drone) => {
  ElMessage.success(`已选择无人机: ${drone.name}`)
  droneStatus.value = {
    status: drone.status,
    battery: drone.battery,
    altitude: drone.altitude,
    speed: drone.speed,
    gps: 12,
    location: drone.location
  }
}

const handleViewDetails = (drone) => {
  selectedDrone.value = drone
  droneDetailDialogVisible.value = true
}

const handleAssignTask = (drone) => {
  taskAssignForm.value.drones = [drone.id]
  taskAssignDialogVisible.value = true
}

const handleExecuteTask = (task) => {
  ElMessage.success('任务执行中')
}

const handleCancelTask = (task) => {
  ElMessage.success('任务已取消')
}

const handlePauseTask = (task) => {
  ElMessage.success('任务已暂停')
}

const handleViewTaskDetail = (task) => {
  ElMessage.info('查看任务详情')
}

const handleSubmitTaskAssign = () => {
  // 创建新任务
  const newTask = {
    id: 'DT' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + (pendingTasks.value.length + 1).toString().padStart(3, '0'),
    name: taskAssignForm.value.name,
    type: taskAssignForm.value.type,
    target: taskAssignForm.value.target,
    priority: taskAssignForm.value.priority
  }
  
  // 添加到待执行任务列表
  pendingTasks.value.unshift(newTask)
  
  ElMessage.success('任务分配成功')
  taskAssignDialogVisible.value = false
}

const handleSizeChange = (size) => {
  pageSize.value = size
}

const handleCurrentChange = (current) => {
  currentPage.value = current
}

// 辅助方法
const getStatusType = (status) => {
  switch (status) {
    case 'online': return 'success'
    case 'offline': return 'danger'
    case 'charging': return 'warning'
    case 'flying': return 'primary'
    default: return 'info'
  }
}

const getStatusText = (status) => {
  switch (status) {
    case 'online': return '在线'
    case 'offline': return '离线'
    case 'charging': return '充电中'
    case 'flying': return '飞行中'
    default: return '未知'
  }
}

const getBatteryColor = (battery) => {
  if (battery >= 70) return '#10b981'
  if (battery >= 30) return '#f59e0b'
  return '#ef4444'
}

const getBatteryStatus = (battery) => {
  return battery <= 10 ? 'exception' : ''
}

const getPriorityType = (priority) => {
  switch (priority) {
    case '紧急': return 'danger'
    case '高': return 'warning'
    case '中': return 'info'
    case '低': return 'success'
    default: return 'info'
  }
}
</script>

<style scoped>
.drone-container {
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

/* 状态与控制区 */
.drone-status-control {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.status-panel {
  flex: 1;
  background-color: #0f172a;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.status-panel h3 {
  font-size: 16px;
  font-weight: 600;
  color: #e2e8f0;
  margin: 0 0 20px 0;
}

.status-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}

.status-item {
  background-color: #1e293b;
  border-radius: 6px;
  padding: 15px;
  border: 1px solid #334155;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.status-label {
  font-size: 12px;
  color: #94a3b8;
}

.status-value {
  font-size: 16px;
  font-weight: 500;
  color: #e2e8f0;
}

.status-online {
  color: #10b981;
}

.status-offline {
  color: #ef4444;
}

.control-panel {
  flex: 1;
  background-color: #0f172a;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.control-panel h3 {
  font-size: 16px;
  font-weight: 600;
  color: #e2e8f0;
  margin: 0 0 20px 0;
}

.control-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
  margin-bottom: 20px;
}

.control-row {
  display: flex;
  gap: 10px;
}

.control-settings {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #334155;
}

/* 无人机列表区 */
.drone-list-container {
  background-color: #0f172a;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  margin-bottom: 20px;
}

.drone-list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.drone-list-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #e2e8f0;
  margin: 0;
}

.drone-table {
  margin-bottom: 20px;
}

.pagination {
  display: flex;
  justify-content: flex-end;
}

/* 监控画面区 */
.monitoring-container {
  background-color: #0f172a;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  margin-bottom: 20px;
}

.monitoring-container h3 {
  font-size: 16px;
  font-weight: 600;
  color: #e2e8f0;
  margin: 0 0 20px 0;
}

.video-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
}

.video-item {
  background-color: #1e293b;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #334155;
}

.video-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 15px;
  background-color: #0f172a;
  border-bottom: 1px solid #334155;
}

.video-header span {
  font-size: 14px;
  color: #e2e8f0;
}

.video-status {
  color: #10b981;
  font-size: 12px;
}

.video-content {
  height: 250px;
  overflow: hidden;
}

.video-content img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.video-controls {
  display: flex;
  gap: 10px;
  padding: 10px 15px;
  background-color: #0f172a;
  border-top: 1px solid #334155;
}

/* 任务管理区 */
.task-management-container {
  background-color: #0f172a;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  min-height: 500px;
  overflow: auto;
  display: flex;
  flex-direction: column;
  margin-bottom: 20px;
}

.task-management-container h3 {
  font-size: 16px;
  font-weight: 600;
  color: #e2e8f0;
  margin: 0 0 20px 0;
}

.task-tabs {
  flex: 1;
  overflow: auto;
}

.task-tabs .el-tabs__content {
  min-height: 400px;
  overflow: auto;
}

/* 无人机详情 */
.drone-detail {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-section h4 {
  font-size: 14px;
  font-weight: 500;
  color: #e2e8f0;
  margin: 0 0 15px 0;
  padding-bottom: 5px;
  border-bottom: 1px solid #334155;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .header-actions {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .drone-status-control {
    flex-direction: column;
  }
  
  .video-grid {
    grid-template-columns: 1fr;
  }
}
</style>