<template>
  <div class="monitoring-container">
    <div class="content-header">
      <h2>消防监测</h2>
      <div class="header-actions">
        <el-button type="primary" icon="Refresh" @click="handleRefresh">
          刷新监控
        </el-button>
        <el-dropdown>
          <el-button type="info" icon="Folder">
            设备分组 <el-icon class="el-icon--right">
              <ArrowDown />
            </el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item>所有设备</el-dropdown-item>
              <el-dropdown-item>风电场A区摄像头</el-dropdown-item>
              <el-dropdown-item>光伏区传感器</el-dropdown-item>
              <el-dropdown-item>储能区设备</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <el-button type="info" icon="FullScreen" @click="toggleFullScreen">
          全屏监控
        </el-button>
        <el-button :type="aiEnabled ? 'success' : 'info'" icon="Cpu" @click="toggleAI">
          {{ aiEnabled ? '关闭AI识别' : '开启AI识别' }}
        </el-button>
        <el-button type="info" icon="Top" @click="togglePTZControl">
          云台控制
        </el-button>
        <el-button type="info" icon="VideoCamera" @click="handlePlayback">
          录像回放
        </el-button>
        <el-button type="info" icon="ArrowLeft" @click="handleBack">
          返回总览
        </el-button>
      </div>
    </div>

    <!-- 设备筛选区 -->
    <div class="filter-container">
      <el-form :inline="true" class="filter-form">
        <el-form-item label="设备类型">
          <el-select v-model="filterForm.deviceType" placeholder="请选择" style="width: 180px;">
            <el-option label="所有类型" value="" />
            <el-option label="摄像头" value="camera" />
            <el-option label="温度传感器" value="temperature" />
            <el-option label="烟雾传感器" value="smoke" />
            <el-option label="可燃气体传感器" value="gas" />
            <el-option label="NVR" value="nvr" />
          </el-select>
        </el-form-item>
        <el-form-item label="设备状态">
          <el-select v-model="filterForm.status" placeholder="请选择" style="width: 180px;">
            <el-option label="所有状态" value="" />
            <el-option label="在线" value="online" />
            <el-option label="离线" value="offline" />
            <el-option label="故障" value="fault" />
          </el-select>
        </el-form-item>
        <el-form-item label="场站区域">
          <el-select v-model="filterForm.area" placeholder="请选择" style="width: 180px;">
            <el-option label="所有区域" value="" />
            <el-option label="风电场A区" value="windA" />
            <el-option label="风电场B区" value="windB" />
            <el-option label="光伏区" value="solar" />
            <el-option label="储能区" value="storage" />
          </el-select>
        </el-form-item>
        <el-form-item label="设备名称">
          <el-input v-model="filterForm.deviceName" placeholder="请输入" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 监控画面区 -->
    <div class="monitoring-grid">
      <div class="screen-layout">
        <el-button-group>
          <el-button :type="screenLayout === 1 ? 'primary' : 'info'" @click="screenLayout = 1">1画面</el-button>
          <el-button :type="screenLayout === 4 ? 'primary' : 'info'" @click="screenLayout = 4">4画面</el-button>
          <el-button :type="screenLayout === 9 ? 'primary' : 'info'" @click="screenLayout = 9">9画面</el-button>
          <el-button :type="screenLayout === 16 ? 'primary' : 'info'" @click="screenLayout = 16">16画面</el-button>
        </el-button-group>
      </div>

      <div class="monitoring-screens" :class="`layout-${screenLayout}`">
        <div v-for="(screen, index) in monitoringScreens" :key="index" class="monitoring-screen">
          <div class="screen-header">
            <span class="screen-name">{{ screen.name }}</span>
            <span class="screen-status" :class="screen.status">{{ screen.statusText }}</span>
            <span class="screen-time">{{ currentTime }}</span>
            <el-icon v-if="screen.ptz" class="ptz-icon">
              <Top />
            </el-icon>
            <el-icon v-if="screen.important" class="important-icon">
              <Star />
            </el-icon>
          </div>
          <div class="screen-content">
            <div class="screen-placeholder">
              <el-icon class="is-loading">
                <Loading />
              </el-icon>
              <span>监控画面加载中...</span>
            </div>
            <div v-if="screen.aiDetected" class="ai-detection">
              <div class="ai-box">
                <span class="ai-label">{{ screen.aiType }}</span>
              </div>
            </div>
          </div>
          <div class="screen-footer" v-if="screen.sensorData">
            <div class="sensor-item" v-for="(data, key) in screen.sensorData" :key="key">
              <span class="sensor-label">{{ data.label }}:</span>
              <span class="sensor-value" :class="data.status">{{ data.value }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 数据展示区 -->
    <div class="data-container">
      <el-tabs v-model="activeDataTab">
        <el-tab-pane label="实时数据" name="realtime">
          <div class="data-header">
            <span>当前显示 {{ deviceCount }} 台设备，其中异常 {{ errorCount }} 台</span>
            <el-button type="text" size="small" @click="refreshData">
              <el-icon>
                <Refresh />
              </el-icon> 刷新
            </el-button>
          </div>
          <el-table :data="realtimeData" style="width: 100%" class="data-table">
            <el-table-column prop="deviceName" label="设备名称" />
            <el-table-column prop="dataType" label="数据类型" />
            <el-table-column prop="value" label="实时数值" />
            <el-table-column prop="status" label="状态">
              <template #default="scope">
                <span class="status-badge" :class="scope.row.statusClass">{{ scope.row.status }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="updateTime" label="更新时间" />
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="数据趋势" name="trend">
          <div class="trend-header">
            <el-select v-model="selectedDevice" placeholder="请选择设备">
              <el-option v-for="device in deviceList" :key="device.id" :label="device.name" :value="device.id" />
            </el-select>
            <el-select v-model="timeRange" placeholder="时间范围">
              <el-option label="近1小时" value="1h" />
              <el-option label="近24小时" value="24h" />
              <el-option label="近7天" value="7d" />
            </el-select>
          </div>
          <div class="trend-chart">
            <div class="chart-placeholder">
              <el-icon class="is-loading">
                <Loading />
              </el-icon>
              <span>图表加载中...</span>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 云台控制弹窗 -->
    <el-dialog v-model="ptzDialogVisible" title="云台控制" width="400px">
      <div class="ptz-controls">
        <div class="ptz-direction">
          <el-button @click="ptzMove('up')" class="ptz-btn up"><el-icon>
              <Top />
            </el-icon></el-button>
          <div class="ptz-middle">
            <el-button @click="ptzMove('left')" class="ptz-btn left"><el-icon>
                <ArrowLeft />
              </el-icon></el-button>
            <el-button @click="ptzMove('stop')" class="ptz-btn stop">停止</el-button>
            <el-button @click="ptzMove('right')" class="ptz-btn right"><el-icon>
                <ArrowRight />
              </el-icon></el-button>
          </div>
          <el-button @click="ptzMove('down')" class="ptz-btn down"><el-icon>
              <Bottom />
            </el-icon></el-button>
        </div>
        <div class="ptz-zoom">
          <el-slider v-model="zoomLevel" :min="0" :max="100" label="变焦" />
          <el-slider v-model="focusLevel" :min="0" :max="100" label="聚焦" />
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="ptzDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 录像回放弹窗 -->
    <el-dialog v-model="playbackDialogVisible" title="录像回放" width="800px">
      <div class="playback-container">
        <el-form :inline="true" class="playback-form">
          <el-form-item label="设备">
            <el-select v-model="playbackForm.device" placeholder="请选择">
              <el-option v-for="device in deviceList" :key="device.id" :label="device.name" :value="device.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="开始时间">
            <el-date-picker v-model="playbackForm.startTime" type="datetime" placeholder="选择开始时间" />
          </el-form-item>
          <el-form-item label="结束时间">
            <el-date-picker v-model="playbackForm.endTime" type="datetime" placeholder="选择结束时间" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="queryPlayback">查询</el-button>
          </el-form-item>
        </el-form>
        <div class="playback-list">
          <div v-for="(video, index) in playbackList" :key="index" class="playback-item">
            <div class="playback-info">
              <span class="playback-time">{{ video.time }}</span>
              <span class="playback-duration">{{ video.duration }}</span>
            </div>
            <el-button type="primary" size="small" @click="playVideo(video)">播放</el-button>
          </div>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="playbackDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  Refresh, Folder, ArrowDown, FullScreen, Cpu,
  Top, VideoCamera, ArrowLeft, Loading, Star,
  ArrowRight, Bottom
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const router = useRouter()

// 响应式数据
const aiEnabled = ref(false)
const screenLayout = ref(4)
const activeDataTab = ref('realtime')
const currentTime = ref('')
const ptzDialogVisible = ref(false)
const playbackDialogVisible = ref(false)

// 筛选表单
const filterForm = ref({
  deviceType: '',
  status: '',
  area: '',
  deviceName: ''
})

// 云台控制
const zoomLevel = ref(50)
const focusLevel = ref(50)

// 录像回放
const playbackForm = ref({
  device: '',
  startTime: '',
  endTime: ''
})

// 设备选择
const selectedDevice = ref('')
const timeRange = ref('1h')

// 模拟数据
const monitoringScreens = ref([
  {
    id: 1,
    name: '摄像头001',
    status: 'online',
    statusText: '在线',
    ptz: true,
    important: true,
    aiDetected: false,
    sensorData: null
  },
  {
    id: 2,
    name: '摄像头002',
    status: 'online',
    statusText: '在线',
    ptz: true,
    important: false,
    aiDetected: true,
    aiType: '火焰',
    sensorData: null
  },
  {
    id: 3,
    name: '温度传感器001',
    status: 'online',
    statusText: '在线',
    ptz: false,
    important: false,
    aiDetected: false,
    sensorData: {
      temperature: { label: '温度', value: '28℃', status: 'normal' }
    }
  },
  {
    id: 4,
    name: '烟雾传感器001',
    status: 'online',
    statusText: '在线',
    ptz: false,
    important: false,
    aiDetected: false,
    sensorData: {
      smoke: { label: '烟雾浓度', value: '0.1mg/m³', status: 'normal' }
    }
  }
])

const realtimeData = ref([
  {
    deviceName: '摄像头003',
    dataType: '画面清晰度',
    value: '清晰',
    status: '正常',
    statusClass: 'normal',
    updateTime: '2026-04-18 09:15:30'
  },
  {
    deviceName: '温度传感器012',
    dataType: '温度',
    value: '29℃',
    status: '正常',
    statusClass: 'normal',
    updateTime: '2026-04-18 09:15:25'
  },
  {
    deviceName: '烟雾传感器005',
    dataType: '烟雾浓度',
    value: '0.5mg/m³',
    status: '异常',
    statusClass: 'error',
    updateTime: '2026-04-18 09:15:20'
  }
])

const deviceList = ref([
  { id: 1, name: '摄像头001' },
  { id: 2, name: '温度传感器001' },
  { id: 3, name: '烟雾传感器001' }
])

const playbackList = ref([
  { id: 1, time: '2026-04-18 08:00-09:00', duration: '1小时' },
  { id: 2, time: '2026-04-18 07:00-08:00', duration: '1小时' }
])

// 计算属性
const deviceCount = computed(() => realtimeData.value.length)
const errorCount = computed(() => realtimeData.value.filter(item => item.status === '异常').length)

// 方法
const updateCurrentTime = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  const seconds = String(now.getSeconds()).padStart(2, '0')
  currentTime.value = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

const handleRefresh = () => {
  ElMessage.success('监控数据刷新成功')
}

const toggleFullScreen = () => {
  ElMessage.info('全屏模式已切换')
}

const toggleAI = () => {
  aiEnabled.value = !aiEnabled.value
  ElMessage.success(aiEnabled.value ? 'AI识别已开启' : 'AI识别已关闭')
}

const togglePTZControl = () => {
  ptzDialogVisible.value = true
}

const handlePlayback = () => {
  playbackDialogVisible.value = true
}

const handleBack = () => {
  router.push('/overview')
}

const handleSearch = () => {
  console.log('搜索参数:', filterForm.value)
  ElMessage.success('搜索成功')
}

const handleReset = () => {
  filterForm.value = {
    deviceType: '',
    status: '',
    area: '',
    deviceName: ''
  }
}

const refreshData = () => {
  ElMessage.success('数据刷新成功')
}

const ptzMove = (direction) => {
  console.log('云台移动:', direction)
}

const queryPlayback = () => {
  console.log('查询录像:', playbackForm.value)
  ElMessage.success('查询成功')
}

const playVideo = (video) => {
  console.log('播放录像:', video)
  ElMessage.success('开始播放录像')
}

// 生命周期
onMounted(() => {
  updateCurrentTime()
  setInterval(updateCurrentTime, 1000)
})
</script>

<style scoped>
.monitoring-container {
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

/* 筛选区 */
.filter-container {
  background-color: #0f172a;
  border-radius: 8px;
  padding: 15px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  margin-bottom: 20px;
}

.filter-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 15px;
}

/* 监控画面区 */
.monitoring-grid {
  background-color: #0f172a;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  margin-bottom: 20px;
}

.screen-layout {
  margin-bottom: 20px;
}

.monitoring-screens {
  display: grid;
  gap: 15px;
  height: 500px;
}

.layout-1 {
  grid-template-columns: 1fr;
  grid-template-rows: 1fr;
}

.layout-4 {
  grid-template-columns: repeat(2, 1fr);
  grid-template-rows: repeat(2, 1fr);
}

.layout-9 {
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(3, 1fr);
}

.layout-16 {
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: repeat(4, 1fr);
}

.monitoring-screen {
  background-color: #1e293b;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  border: 1px solid #334155;
  transition: all 0.3s;
}

.monitoring-screen:hover {
  border-color: #38bdf8;
  box-shadow: 0 0 10px rgba(56, 189, 248, 0.3);
}

.screen-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  background-color: #0f172a;
  border-bottom: 1px solid #334155;
}

.screen-name {
  font-size: 12px;
  font-weight: 500;
  color: #e2e8f0;
  flex: 1;
}

.screen-status {
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 10px;
  margin: 0 5px;
}

.screen-status.online {
  background-color: rgba(16, 185, 129, 0.2);
  color: #10b981;
  border: 1px solid #10b981;
}

.screen-status.offline {
  background-color: rgba(100, 116, 139, 0.2);
  color: #64748b;
  border: 1px solid #64748b;
}

.screen-status.fault {
  background-color: rgba(239, 68, 68, 0.2);
  color: #ef4444;
  border: 1px solid #ef4444;
}

.screen-time {
  font-size: 10px;
  color: #94a3b8;
  margin-right: 5px;
}

.ptz-icon {
  color: #38bdf8;
  font-size: 12px;
  margin-right: 5px;
}

.important-icon {
  color: #f59e0b;
  font-size: 12px;
}

.screen-content {
  flex: 1;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #0f172a;
}

.screen-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  color: #94a3b8;
}

.screen-placeholder el-icon {
  font-size: 24px;
  animation: spin 2s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

.ai-detection {
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 10;
}

.ai-box {
  border: 2px solid #ef4444;
  border-radius: 4px;
  padding: 5px 10px;
  background-color: rgba(239, 68, 68, 0.2);
  animation: pulse 1s infinite;
}

.ai-label {
  color: #ef4444;
  font-size: 12px;
  font-weight: 500;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4);
  }

  70% {
    box-shadow: 0 0 0 10px rgba(239, 68, 68, 0);
  }

  100% {
    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0);
  }
}

.screen-footer {
  display: flex;
  gap: 10px;
  padding: 10px;
  background-color: #0f172a;
  border-top: 1px solid #334155;
  flex-wrap: wrap;
}

.sensor-item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
}

.sensor-label {
  color: #94a3b8;
}

.sensor-value {
  font-weight: 500;
}

.sensor-value.normal {
  color: #10b981;
}

.sensor-value.error {
  color: #ef4444;
}

/* 数据展示区 */
.data-container {
  background-color: #0f172a;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  flex: 1;
}

.data-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #334155;
}

.data-header span {
  font-size: 14px;
  color: #e2e8f0;
}

.data-table {
  margin-top: 15px;
}

.status-badge {
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
}

.status-badge.normal {
  background-color: rgba(16, 185, 129, 0.2);
  color: #10b981;
  border: 1px solid #10b981;
}

.status-badge.error {
  background-color: rgba(239, 68, 68, 0.2);
  color: #ef4444;
  border: 1px solid #ef4444;
}

.trend-header {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
}

.trend-chart {
  height: 300px;
  background-color: #1e293b;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart-placeholder {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #94a3b8;
}

.chart-placeholder el-icon {
  font-size: 24px;
  animation: spin 2s linear infinite;
}

/* 云台控制 */
.ptz-controls {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.ptz-direction {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.ptz-middle {
  display: flex;
  gap: 10px;
}

.ptz-btn {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ptz-zoom {
  margin-top: 20px;
}

/* 录像回放 */
.playback-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.playback-form {
  margin-bottom: 20px;
}

.playback-list {
  max-height: 300px;
  overflow-y: auto;
}

.playback-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border-bottom: 1px solid #334155;
  transition: all 0.3s;
}

.playback-item:hover {
  background-color: rgba(56, 189, 248, 0.05);
}

.playback-info {
  flex: 1;
}

.playback-time {
  font-size: 14px;
  color: #e2e8f0;
  margin-right: 20px;
}

.playback-duration {
  font-size: 14px;
  color: #94a3b8;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .header-actions {
    flex-direction: column;
    align-items: flex-start;
  }

  .filter-form {
    flex-direction: column;
    align-items: flex-start;
  }

  .monitoring-screens {
    grid-template-columns: 1fr;
    grid-template-rows: repeat(4, 200px);
    height: auto;
  }

  .layout-4,
  .layout-9,
  .layout-16 {
    grid-template-columns: 1fr;
  }
}
</style>