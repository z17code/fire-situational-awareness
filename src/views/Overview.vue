<template>
  <div class="overview-container">
    <div class="content-header">
      <h2>态势总览</h2>
      <div class="header-actions">
        <el-button type="primary" icon="Refresh" @click="handleRefresh">
          刷新全局数据
        </el-button>
        <el-dropdown>
          <el-button type="info" icon="OfficeBuilding">
            切换场站 <el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item>所有场站</el-dropdown-item>
              <el-dropdown-item>华能XX风电场</el-dropdown-item>
              <el-dropdown-item>华能XX光伏电站</el-dropdown-item>
              <el-dropdown-item>华能XX储能电站</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <el-button type="danger" icon="Warning" @click="handleEmergencyAlarm">
          紧急告警处置
        </el-button>
        <el-button type="info" icon="Setting" @click="handleSystemSetting">
          系统设置
        </el-button>
        <el-button type="info" icon="SwitchButton" @click="handleLogout">
          退出登录
        </el-button>
      </div>
    </div>

    <!-- 核心指标卡片区 -->
    <div class="metrics-cards">
      <div class="metric-card online-rate">
        <div class="metric-header">
          <h3>设备在线率</h3>
          <el-icon><Connection /></el-icon>
        </div>
        <div class="metric-value">98.5%</div>
        <div class="metric-desc">197/200</div>
        <div class="metric-footer">
          <el-button type="text" @click="gotoDeviceManagement">查看详情</el-button>
        </div>
      </div>

      <div class="metric-card alarm-count">
        <div class="metric-header">
          <h3>当前告警数</h3>
          <el-icon><Warning /></el-icon>
        </div>
        <div class="metric-value">12</div>
        <div class="metric-desc">紧急2条 · 重要5条 · 一般5条</div>
        <div class="metric-footer">
          <el-button type="text" @click="gotoAlarmManagement">查看详情</el-button>
        </div>
      </div>

      <div class="metric-card task-completion">
        <div class="metric-header">
          <h3>任务完成率</h3>
          <el-icon><Check /></el-icon>
        </div>
        <div class="metric-value">89.2%</div>
        <div class="metric-desc">80/89</div>
        <div class="metric-footer">
          <el-button type="text" @click="gotoTaskManagement">查看详情</el-button>
        </div>
      </div>

      <div class="metric-card drone-coverage">
        <div class="metric-header">
          <h3>无人机巡检覆盖率</h3>
          <el-icon><TakeawayBox /></el-icon>
        </div>
        <div class="metric-value">92.3%</div>
        <div class="metric-desc">461.5/500 万㎡</div>
        <div class="metric-footer">
          <el-button type="text" @click="gotoDroneManagement">查看详情</el-button>
        </div>
      </div>

      <div class="metric-card rectification-rate">
        <div class="metric-header">
          <h3>隐患整改率</h3>
          <el-icon><Check /></el-icon>
        </div>
        <div class="metric-value">78.5%</div>
        <div class="metric-desc">22/28</div>
        <div class="metric-footer">
          <el-button type="text" @click="gotoTaskManagement">查看详情</el-button>
        </div>
      </div>
    </div>

    <!-- 场站地图监控区 -->
    <div class="map-container">
      <div class="map-header">
        <h3>场站地图监控</h3>
        <div class="map-tools">
          <el-button type="info" size="small" @click="zoomIn">
            <el-icon><ZoomIn /></el-icon> 放大
          </el-button>
          <el-button type="info" size="small" @click="zoomOut">
            <el-icon><ZoomOut /></el-icon> 缩小
          </el-button>
          <el-button type="info" size="small" @click="togglePan">
            <el-icon><Position /></el-icon> 平移
          </el-button>
          <el-dropdown size="small">
            <el-button type="info" size="small">
              <el-icon><Collection /></el-icon> 图层筛选
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item><el-checkbox v-model="mapLayers.device">设备分布</el-checkbox></el-dropdown-item>
                <el-dropdown-item><el-checkbox v-model="mapLayers.alarm">告警位置</el-checkbox></el-dropdown-item>
                <el-dropdown-item><el-checkbox v-model="mapLayers.drone">无人机位置</el-checkbox></el-dropdown-item>
                <el-dropdown-item><el-checkbox v-model="mapLayers.route">巡检路线</el-checkbox></el-dropdown-item>
                <el-dropdown-item><el-checkbox v-model="mapLayers.boundary">场站边界</el-checkbox></el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <el-dropdown size="small">
            <el-button type="info" size="small">
              <el-icon><Monitor /></el-icon> 设备定位
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="locateDevice('camera')">摄像头</el-dropdown-item>
                <el-dropdown-item @click="locateDevice('sensor')">传感器</el-dropdown-item>
                <el-dropdown-item @click="locateDevice('drone')">无人机</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <el-button type="info" size="small" @click="locateAlarm">
            <el-icon><Warning /></el-icon> 告警定位
          </el-button>
        </div>
      </div>
      <div class="map-content">
        <!-- 地图容器 -->
        <div v-if="isMapLoading" class="map-placeholder">
          <div class="map-loading">
            <el-icon class="is-loading"><Loading /></el-icon>
            <span>地图加载中...</span>
          </div>
        </div>
        <div v-else class="map-content-inner">
          <!-- 模拟地图内容 -->
          <div class="map-marker" style="top: 30%; left: 20%;" title="华能XX风电场">
            <div class="marker-icon online"></div>
            <div class="marker-label">风电场</div>
          </div>
          <div class="map-marker" style="top: 50%; left: 60%;" title="华能XX光伏电站">
            <div class="marker-icon online"></div>
            <div class="marker-label">光伏电站</div>
          </div>
          <div class="map-marker" style="top: 70%; left: 40%;" title="华能XX储能电站">
            <div class="marker-icon online"></div>
            <div class="marker-label">储能电站</div>
          </div>
          <div class="map-alarm" style="top: 35%; left: 22%;" title="火焰告警">
            <div class="alarm-icon danger"></div>
            <div class="alarm-label">火焰告警</div>
          </div>
        </div>
      </div>
    </div>

    <div class="bottom-section">
      <!-- 告警与任务提醒区 -->
      <div class="reminder-container">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="紧急告警提醒" name="alarm">
            <div class="reminder-header">
              <span>未处置紧急告警 <el-badge :value="emergencyAlarmCount" type="danger" /></span>
              <el-button type="text" size="small" @click="refreshReminders">
                <el-icon><Refresh /></el-icon> 刷新
              </el-button>
            </div>
            <div class="reminder-list">
              <div v-for="(alarm, index) in emergencyAlarms" :key="index" class="reminder-item">
                <div class="reminder-item-content">
                  <div class="reminder-time">{{ alarm.time }}</div>
                  <div class="reminder-location">{{ alarm.location }}</div>
                  <div class="reminder-type">{{ alarm.type }}</div>
                  <div class="reminder-device">{{ alarm.device }}</div>
                </div>
                <el-button type="danger" size="small" @click="handleAlarm(alarm)">
                  快速处置
                </el-button>
              </div>
            </div>
          </el-tab-pane>
          <el-tab-pane label="待办任务提醒" name="task">
            <div class="reminder-header">
              <span>未完成任务 <el-badge :value="pendingTaskCount" type="warning" /></span>
              <el-button type="text" size="small" @click="refreshReminders">
                <el-icon><Refresh /></el-icon> 刷新
              </el-button>
            </div>
            <div class="reminder-list">
              <div v-for="(task, index) in pendingTasks" :key="index" class="reminder-item">
                <div class="reminder-item-content">
                  <div class="reminder-time">{{ task.time }}</div>
                  <div class="reminder-location">{{ task.name }}</div>
                  <div class="reminder-type">{{ task.executor }}</div>
                  <div class="reminder-device">{{ task.type }}</div>
                </div>
                <el-button type="primary" size="small" @click="handleTask(task)">
                  查看任务
                </el-button>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>

      <!-- 数据统计图表区 -->
      <div class="chart-container">
        <div class="chart-item">
          <h3>告警趋势图</h3>
          <div v-if="isChartLoading.alarm" class="chart-placeholder">
            <el-icon class="is-loading"><Loading /></el-icon>
            <span>图表加载中...</span>
          </div>
          <div v-else class="chart-content">
            <div class="chart-bar-container">
              <div class="chart-bar" style="height: 30%;" title="10">
                <div class="bar-fill danger"></div>
                <div class="bar-label">10</div>
              </div>
              <div class="chart-bar" style="height: 45%;" title="15">
                <div class="bar-fill danger"></div>
                <div class="bar-label">15</div>
              </div>
              <div class="chart-bar" style="height: 25%;" title="8">
                <div class="bar-fill danger"></div>
                <div class="bar-label">8</div>
              </div>
              <div class="chart-bar" style="height: 60%;" title="20">
                <div class="bar-fill danger"></div>
                <div class="bar-label">20</div>
              </div>
              <div class="chart-bar" style="height: 35%;" title="12">
                <div class="bar-fill danger"></div>
                <div class="bar-label">12</div>
              </div>
              <div class="chart-bar" style="height: 50%;" title="16">
                <div class="bar-fill danger"></div>
                <div class="bar-label">16</div>
              </div>
            </div>
            <div class="chart-x-axis">
              <span>1月</span>
              <span>2月</span>
              <span>3月</span>
              <span>4月</span>
              <span>5月</span>
              <span>6月</span>
            </div>
          </div>
        </div>
        <div class="chart-item">
          <h3>设备状态分布</h3>
          <div v-if="isChartLoading.device" class="chart-placeholder">
            <el-icon class="is-loading"><Loading /></el-icon>
            <span>图表加载中...</span>
          </div>
          <div v-else class="chart-content">
            <div class="chart-pie-container">
              <div class="pie-chart">
                <div class="pie-segment" style="--size: 70%; --color: #10b981;"></div>
                <div class="pie-segment" style="--size: 15%; --color: #ef4444;"></div>
                <div class="pie-segment" style="--size: 10%; --color: #f59e0b;"></div>
                <div class="pie-segment" style="--size: 5%; --color: #64748b;"></div>
                <div class="pie-center">
                  <div class="pie-value">200</div>
                  <div class="pie-label">设备总数</div>
                </div>
              </div>
              <div class="pie-legend">
                <div class="legend-item">
                  <div class="legend-color" style="background-color: #10b981;"></div>
                  <span>在线 (70%)</span>
                </div>
                <div class="legend-item">
                  <div class="legend-color" style="background-color: #ef4444;"></div>
                  <span>离线 (15%)</span>
                </div>
                <div class="legend-item">
                  <div class="legend-color" style="background-color: #f59e0b;"></div>
                  <span>故障 (10%)</span>
                </div>
                <div class="legend-item">
                  <div class="legend-color" style="background-color: #64748b;"></div>
                  <span>维护中 (5%)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="chart-item">
          <h3>任务完成趋势</h3>
          <div v-if="isChartLoading.task" class="chart-placeholder">
            <el-icon class="is-loading"><Loading /></el-icon>
            <span>图表加载中...</span>
          </div>
          <div v-else class="chart-content">
            <div class="chart-line-container">
              <svg viewBox="0 0 300 200" class="line-chart">
                <polyline points="0,150 50,140 100,120 150,100 200,80 250,60" 
                  stroke="#38bdf8" stroke-width="2" fill="none"/>
                <polyline points="0,150 50,140 100,120 150,100 200,80 250,60" 
                  stroke="none" stroke-width="0" fill="url(#lineGradient)"/>
                <defs>
                  <linearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style="stop-color:#38bdf8;stop-opacity:0.3" />
                    <stop offset="100%" style="stop-color:#38bdf8;stop-opacity:0" />
                  </linearGradient>
                </defs>
                <circle cx="0" cy="150" r="4" fill="#38bdf8"/>
                <circle cx="50" cy="140" r="4" fill="#38bdf8"/>
                <circle cx="100" cy="120" r="4" fill="#38bdf8"/>
                <circle cx="150" cy="100" r="4" fill="#38bdf8"/>
                <circle cx="200" cy="80" r="4" fill="#38bdf8"/>
                <circle cx="250" cy="60" r="4" fill="#38bdf8"/>
              </svg>
            </div>
            <div class="chart-x-axis">
              <span>1月</span>
              <span>2月</span>
              <span>3月</span>
              <span>4月</span>
              <span>5月</span>
              <span>6月</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { 
  Refresh, OfficeBuilding, ArrowDown, Warning, 
  Setting, SwitchButton, Connection, Check, 
  TakeawayBox, ZoomIn, ZoomOut, 
  Position, Collection, Monitor, Loading 
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const router = useRouter()

// 响应式数据
const mapLayers = ref({
  device: true,
  alarm: true,
  drone: true,
  route: true,
  boundary: true
})

const activeTab = ref('alarm')
const emergencyAlarmCount = ref(2)
const pendingTaskCount = ref(5)
const isMapLoading = ref(true)
const isRefreshing = ref(false)
const isChartLoading = ref({
  alarm: true,
  device: true,
  task: true
})

// 模拟数据
const emergencyAlarms = ref([
  {
    time: '2026-04-18 08:50',
    location: 'XX风电场光伏区A区',
    type: '火焰告警',
    device: '摄像头003'
  },
  {
    time: '2026-04-18 08:30',
    location: 'XX光伏电站B区',
    type: '烟雾告警',
    device: '烟雾传感器012'
  }
])

const pendingTasks = ref([
  {
    time: '2026-04-18 09:00-11:00',
    name: 'XX风电场传感器巡检',
    executor: '张三',
    type: '巡检任务'
  },
  {
    time: '2026-04-18 10:00-12:00',
    name: 'XX光伏电站隐患排查',
    executor: '李四',
    type: '隐患排查任务'
  },
  {
    time: '2026-04-18 14:00-16:00',
    name: 'XX储能电站应急演练',
    executor: '王五',
    type: '应急演练任务'
  }
])

// 方法
const handleRefresh = () => {
  isRefreshing.value = true
  // 模拟数据刷新
  setTimeout(() => {
    isRefreshing.value = false
    isMapLoading.value = true
    // 模拟地图加载
    setTimeout(() => {
      isMapLoading.value = false
    }, 1000)
    // 模拟图表加载
    isChartLoading.value = {
      alarm: true,
      device: true,
      task: true
    }
    setTimeout(() => {
      isChartLoading.value = {
        alarm: false,
        device: false,
        task: false
      }
    }, 1500)
    ElMessage.success('数据刷新成功')
  }, 1000)
}

const handleEmergencyAlarm = () => {
  router.push('/alarm')
}

const handleSystemSetting = () => {
  router.push('/system')
}

const handleLogout = () => {
  ElMessage.info('退出登录')
}

const gotoDeviceManagement = () => {
  router.push('/device')
}

const gotoAlarmManagement = () => {
  router.push('/alarm')
}

const gotoTaskManagement = () => {
  router.push('/task')
}

const gotoDroneManagement = () => {
  router.push('/drone')
}

const zoomIn = () => {
  console.log('放大地图')
}

const zoomOut = () => {
  console.log('缩小地图')
}

const togglePan = () => {
  console.log('切换平移模式')
}

const locateDevice = (type) => {
  console.log('定位设备:', type)
}

const locateAlarm = () => {
  console.log('定位告警')
}

const refreshReminders = () => {
  ElMessage.success('提醒列表刷新成功')
}

const handleAlarm = (alarm) => {
  router.push('/alarm')
}

const handleTask = (task) => {
  router.push('/task')
}
</script>

<style scoped>
.overview-container {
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
}

/* 核心指标卡 */
.metrics-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.metric-card {
  background-color: #0f172a;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  transition: all 0.3s;
  border: 1px solid #334155;
}

.metric-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.metric-card.online-rate {
  border-left: 4px solid #10b981;
}

.metric-card.alarm-count {
  border-left: 4px solid #ef4444;
}

.metric-card.task-completion {
  border-left: 4px solid #38bdf8;
}

.metric-card.drone-coverage {
  border-left: 4px solid #f59e0b;
}

.metric-card.rectification-rate {
  border-left: 4px solid #8b5cf6;
}

.metric-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.metric-header h3 {
  font-size: 14px;
  font-weight: 500;
  color: #94a3b8;
  margin: 0;
}

.metric-header el-icon {
  font-size: 18px;
  color: #94a3b8;
}

.metric-value {
  font-size: 28px;
  font-weight: 600;
  color: #e2e8f0;
  margin-bottom: 5px;
}

.metric-desc {
  font-size: 12px;
  color: #94a3b8;
  margin-bottom: 15px;
}

.metric-footer {
  display: flex;
  justify-content: flex-end;
}

/* 地图监控区 */
.map-container {
  background-color: #0f172a;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  flex: 1;
  display: flex;
  flex-direction: column;
}

.map-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.map-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #e2e8f0;
  margin: 0;
}

.map-tools {
  display: flex;
  gap: 10px;
  align-items: center;
}

.map-content {
  flex: 1;
  border-radius: 8px;
  overflow: hidden;
  background-color: #1e293b;
  position: relative;
}

.map-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #1e293b;
}

.map-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  color: #94a3b8;
}

.map-loading el-icon {
  font-size: 32px;
  animation: spin 2s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 地图内容样式 */
.map-content-inner {
  width: 100%;
  height: 100%;
  position: relative;
  background-color: #1e293b;
  background-image: radial-gradient(circle at 50% 50%, #334155 0%, #1e293b 70%);
}

.map-marker {
  position: absolute;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  transition: all 0.3s;
}

.map-marker:hover {
  transform: translate(-50%, -55%);
}

.marker-icon {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  margin-bottom: 5px;
  position: relative;
}

.marker-icon.online {
  background-color: #10b981;
  box-shadow: 0 0 10px rgba(16, 185, 129, 0.6);
}

.marker-icon.offline {
  background-color: #ef4444;
  box-shadow: 0 0 10px rgba(239, 68, 68, 0.6);
}

.marker-label {
  background-color: rgba(15, 23, 42, 0.8);
  color: #e2e8f0;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
  border: 1px solid #334155;
}

.map-alarm {
  position: absolute;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  transition: all 0.3s;
}

.map-alarm:hover {
  transform: translate(-50%, -55%);
}

.alarm-icon {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  margin-bottom: 5px;
  position: relative;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.5);
    opacity: 0.7;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.alarm-icon.danger {
  background-color: #ef4444;
  box-shadow: 0 0 10px rgba(239, 68, 68, 0.6);
}

.alarm-icon.warning {
  background-color: #f59e0b;
  box-shadow: 0 0 10px rgba(245, 158, 11, 0.6);
}

.alarm-label {
  background-color: rgba(239, 68, 68, 0.8);
  color: #e2e8f0;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
  border: 1px solid #ef4444;
}

/* 底部区域 */
.bottom-section {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 20px;
  margin-top: 20px;
  flex-shrink: 0;
}

/* 提醒区 */
.reminder-container {
  background-color: #0f172a;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  height: 400px;
}

.reminder-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #334155;
}

.reminder-header span {
  font-size: 14px;
  font-weight: 500;
  color: #e2e8f0;
}

.reminder-list {
  max-height: 300px;
  overflow-y: auto;
}

.reminder-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border-bottom: 1px solid #334155;
  transition: all 0.3s;
}

.reminder-item:hover {
  background-color: rgba(56, 189, 248, 0.05);
}

.reminder-item-content {
  flex: 1;
}

.reminder-time {
  font-size: 12px;
  color: #94a3b8;
  margin-bottom: 4px;
}

.reminder-location {
  font-size: 14px;
  font-weight: 500;
  color: #e2e8f0;
  margin-bottom: 4px;
}

.reminder-type {
  font-size: 12px;
  color: #94a3b8;
  margin-bottom: 4px;
}

.reminder-device {
  font-size: 12px;
  color: #94a3b8;
}

/* 图表区 */
.chart-container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  height: 400px;
}

.chart-item {
  background-color: #0f172a;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
}

.chart-item h3 {
  font-size: 14px;
  font-weight: 500;
  color: #e2e8f0;
  margin: 0 0 15px 0;
}

.chart-placeholder {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #1e293b;
  border-radius: 4px;
  color: #94a3b8;
}

.chart-placeholder el-icon {
  font-size: 24px;
  margin-right: 10px;
  animation: spin 2s linear infinite;
}

/* 图表内容样式 */
.chart-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 10px;
}

/* 柱状图样式 */
.chart-bar-container {
  flex: 1;
  display: flex;
  align-items: flex-end;
  gap: 10px;
  padding-bottom: 10px;
}

.chart-bar {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 20px;
}

.bar-fill {
  width: 100%;
  border-radius: 4px 4px 0 0;
  transition: height 1s ease;
}

.bar-fill.danger {
  background-color: #ef4444;
  box-shadow: 0 0 5px rgba(239, 68, 68, 0.6);
}

.bar-fill.warning {
  background-color: #f59e0b;
  box-shadow: 0 0 5px rgba(245, 158, 11, 0.6);
}

.bar-fill.success {
  background-color: #10b981;
  box-shadow: 0 0 5px rgba(16, 185, 129, 0.6);
}

.bar-label {
  font-size: 10px;
  color: #94a3b8;
  margin-top: 5px;
}

/* 饼图样式 */
.chart-pie-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px;
}

.pie-chart {
  position: relative;
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background-color: #1e293b;
  overflow: hidden;
}

.pie-segment {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: var(--color);
  clip-path: polygon(50% 50%, 50% 0%, 100% 0%, 100% 100%, 50% 100%);
  transform-origin: 50% 50%;
  transform: rotate(calc((100 - var(--size)) * 3.6deg));
}

.pie-center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background-color: #0f172a;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 2px solid #334155;
}

.pie-value {
  font-size: 14px;
  font-weight: 600;
  color: #e2e8f0;
}

.pie-label {
  font-size: 10px;
  color: #94a3b8;
}

.pie-legend {
  flex: 1;
  margin-left: 20px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  font-size: 12px;
  color: #94a3b8;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 2px;
}

/* 折线图样式 */
.chart-line-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding-bottom: 10px;
}

.line-chart {
  width: 100%;
  height: 100%;
}

/* X轴样式 */
.chart-x-axis {
  display: flex;
  justify-content: space-between;
  margin-top: 10px;
  font-size: 10px;
  color: #94a3b8;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .bottom-section {
    grid-template-columns: 1fr;
  }
  
  .reminder-container {
    height: 300px;
  }
  
  .chart-container {
    grid-template-columns: 1fr;
    height: auto;
  }
  
  .chart-item {
    height: 300px;
  }
}
</style>