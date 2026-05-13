<template>
  <div class="dji-container">
    <div class="content-header">
      <h2>DJI调测</h2>
      <div class="header-actions">
        <el-button type="primary" icon="Refresh" @click="handleRefresh">
          刷新状态
        </el-button>
        <el-button type="success" :icon="VideoPlay" @click="handleConnect">
          连接设备
        </el-button>
        <el-button type="danger" :icon="Close" @click="handleDisconnect">
          断开连接
        </el-button>
        <el-button type="info" icon="Download" @click="handleFirmwareUpdate">
          固件更新
        </el-button>
        <el-button type="info" icon="ArrowLeft" @click="handleBack">
          返回总览
        </el-button>
      </div>
    </div>

    <!-- 设备状态区 -->
    <div class="device-status-container">
      <div class="status-card">
        <h3>设备状态</h3>
        <div class="status-grid">
          <div class="status-item">
            <span class="status-label">连接状态</span>
            <span class="status-value" :class="djiStatus.connected ? 'status-online' : 'status-offline'">
              {{ djiStatus.connected ? '已连接' : '未连接' }}
            </span>
          </div>
          <div class="status-item">
            <span class="status-label">设备型号</span>
            <span class="status-value">{{ djiStatus.model || '未知' }}</span>
          </div>
          <div class="status-item">
            <span class="status-label">固件版本</span>
            <span class="status-value">{{ djiStatus.firmware || '未知' }}</span>
          </div>
          <div class="status-item">
            <span class="status-label">电池电量</span>
            <span class="status-value">{{ djiStatus.battery }}%</span>
          </div>
          <div class="status-item">
            <span class="status-label">GPS信号</span>
            <span class="status-value">{{ djiStatus.gps }}星</span>
          </div>
          <div class="status-item">
            <span class="status-label">飞行模式</span>
            <span class="status-value">{{ djiStatus.flightMode || '未知' }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 调测功能区 -->
    <div class="test-container">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="基础测试" name="basic">
          <div class="tab-content">
            <div class="test-grid">
              <div class="test-item">
                <h4>电机测试</h4>
                <div class="test-controls">
                  <el-button type="primary" @click="handleMotorTest">启动电机测试</el-button>
                  <el-button type="danger" @click="handleStopMotorTest">停止测试</el-button>
                </div>
                <div class="test-result">
                  <p>{{ testResults.motor }}</p>
                </div>
              </div>
              <div class="test-item">
                <h4>传感器测试</h4>
                <div class="test-controls">
                  <el-button type="primary" @click="handleSensorTest">启动传感器测试</el-button>
                </div>
                <div class="test-result">
                  <p>{{ testResults.sensor }}</p>
                </div>
              </div>
              <div class="test-item">
                <h4>相机测试</h4>
                <div class="test-controls">
                  <el-button type="primary" @click="handleCameraTest">启动相机测试</el-button>
                  <el-button type="info" @click="handleTakePhoto">拍照</el-button>
                </div>
                <div class="test-result">
                  <p>{{ testResults.camera }}</p>
                </div>
              </div>
              <div class="test-item">
                <h4>GPS测试</h4>
                <div class="test-controls">
                  <el-button type="primary" @click="handleGpsTest">启动GPS测试</el-button>
                </div>
                <div class="test-result">
                  <p>{{ testResults.gps }}</p>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="高级设置" name="advanced">
          <div class="tab-content">
            <el-form :model="advancedSettings" label-width="150px" class="settings-form">
              <el-form-item label="飞行参数">
                <el-card class="param-card">
                  <el-form-item label="最大飞行高度(m)">
                    <el-input v-model="advancedSettings.maxAltitude" type="number" />
                  </el-form-item>
                  <el-form-item label="最大飞行速度(m/s)">
                    <el-input v-model="advancedSettings.maxSpeed" type="number" />
                  </el-form-item>
                  <el-form-item label="返航高度(m)">
                    <el-input v-model="advancedSettings.returnAltitude" type="number" />
                  </el-form-item>
                </el-card>
              </el-form-item>
              <el-form-item label="相机设置">
                <el-card class="param-card">
                  <el-form-item label="拍照模式">
                    <el-select v-model="advancedSettings.cameraMode">
                      <el-option label="单拍" value="single" />
                      <el-option label="连拍" value="burst" />
                      <el-option label="定时拍" value="timelapse" />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="视频分辨率">
                    <el-select v-model="advancedSettings.videoResolution">
                      <el-option label="1080p" value="1080p" />
                      <el-option label="2.7K" value="2.7k" />
                      <el-option label="4K" value="4k" />
                    </el-select>
                  </el-form-item>
                </el-card>
              </el-form-item>
              <el-form-item label="安全设置">
                <el-card class="param-card">
                  <el-form-item label="低电量报警阈值(%)">
                    <el-input v-model="advancedSettings.lowBatteryThreshold" type="number" />
                  </el-form-item>
                  <el-form-item label="严重低电量报警阈值(%)">
                    <el-input v-model="advancedSettings.criticalBatteryThreshold" type="number" />
                  </el-form-item>
                  <el-form-item label="禁飞区提示">
                    <el-switch v-model="advancedSettings.noFlyZoneWarning" />
                  </el-form-item>
                </el-card>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleSaveSettings">保存设置</el-button>
                <el-button @click="handleResetSettings">重置设置</el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="飞行日志" name="logs">
          <div class="tab-content">
            <div class="filter-container">
              <el-form :inline="true" class="filter-form">
                <el-form-item label="时间范围">
                  <el-date-picker v-model="logFilter.timeRange" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" />
                </el-form-item>
                <el-form-item label="日志类型">
                  <el-select v-model="logFilter.type" placeholder="请选择">
                    <el-option label="所有类型" value="" />
                    <el-option label="飞行日志" value="flight" />
                    <el-option label="错误日志" value="error" />
                    <el-option label="警告日志" value="warning" />
                  </el-select>
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="handleSearchLogs">查询</el-button>
                  <el-button @click="handleResetLogFilter">重置</el-button>
                </el-form-item>
              </el-form>
            </div>
            
            <el-table :data="logList" style="width: 100%" class="log-table">
              <el-table-column prop="id" label="日志ID" width="120" />
              <el-table-column prop="type" label="日志类型" width="100">
                <template #default="scope">
                  <el-tag :type="getLogType(scope.row.type)">{{ getLogTypeText(scope.row.type) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="content" label="日志内容" />
              <el-table-column prop="time" label="时间" width="180" />
              <el-table-column label="操作" width="100">
                <template #default="scope">
                  <el-button type="info" size="small" @click="handleViewLog(scope.row)">
                    查看
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            
            <div class="log-actions">
              <el-button type="info" icon="Download" @click="handleExportLogs">
                导出日志
              </el-button>
              <el-button type="danger" icon="Delete" @click="handleClearLogs">
                清空日志
              </el-button>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 实时监控画面 -->
    <div class="monitoring-container">
      <h3>实时监控</h3>
      <div class="video-container">
        <div class="video-content">
          <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=dji%20drone%20testing%20interface%20with%20control%20panel%20and%20drone%20status%20monitoring&image_size=landscape_16_9" alt="实时画面" />
        </div>
        <div class="video-controls">
          <el-button type="primary" @click="handleStartStream">
            <el-icon><VideoPlay /></el-icon> 开始直播
          </el-button>
          <el-button type="danger" @click="handleStopStream">
            <el-icon><VideoPause /></el-icon> 停止直播
          </el-button>
          <el-button type="info" @click="handleTakePhoto">
            <el-icon><Camera /></el-icon> 拍照
          </el-button>
          <el-button type="info" @click="handleStartRecording">
            <el-icon><VideoCamera /></el-icon> 开始录像
          </el-button>
          <el-button type="info" @click="handleStopRecording">
            <el-icon><VideoCamera /></el-icon> 停止录像
          </el-button>
        </div>
      </div>
    </div>

    <!-- 固件更新弹窗 -->
    <el-dialog
      v-model="firmwareDialogVisible"
      title="固件更新"
      width="500px"
    >
      <div class="firmware-update">
        <div class="current-firmware">
          <h4>当前固件版本</h4>
          <p>{{ djiStatus.firmware || '未知' }}</p>
        </div>
        <div class="new-firmware">
          <h4>最新固件版本</h4>
          <p>v1.0.1</p>
        </div>
        <div class="update-info">
          <h4>更新内容</h4>
          <ul>
            <li>修复了飞行稳定性问题</li>
            <li>优化了相机性能</li>
            <li>增加了新的飞行模式</li>
          </ul>
        </div>
        <div class="update-progress" v-if="firmwareUpdating">
          <el-progress :percentage="firmwareProgress" />
          <p class="progress-text">{{ firmwareStatus }}</p>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="firmwareDialogVisible = false">取消</el-button>
          <el-button v-if="!firmwareUpdating" type="primary" @click="handleStartUpdate">开始更新</el-button>
          <el-button v-else type="danger" @click="handleCancelUpdate">取消更新</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { 
  Refresh, VideoPlay, Close, Download, 
  ArrowLeft, VideoPause, 
  Camera, VideoCamera, Delete
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const router = useRouter()

// 响应式数据
const activeTab = ref('basic')
const firmwareDialogVisible = ref(false)
const firmwareUpdating = ref(false)
const firmwareProgress = ref(0)
const firmwareStatus = ref('准备更新...')
const isStreaming = ref(false)
const isRecording = ref(false)
const selectedLog = ref(null)

// 设备状态
const djiStatus = ref({
  connected: false,
  model: 'DJI Mavic 3',
  firmware: 'v1.0.0',
  battery: 85,
  gps: 12,
  flightMode: '手动模式'
})

// 测试结果
const testResults = ref({
  motor: '未测试',
  sensor: '未测试',
  camera: '未测试',
  gps: '未测试'
})

// 高级设置
const advancedSettings = ref({
  maxAltitude: 500,
  maxSpeed: 20,
  returnAltitude: 30,
  cameraMode: 'single',
  videoResolution: '4k',
  lowBatteryThreshold: 30,
  criticalBatteryThreshold: 15,
  noFlyZoneWarning: true
})

// 日志筛选
const logFilter = ref({
  timeRange: [],
  type: ''
})

// 模拟数据
const logList = ref([
  {
    id: 'LOG001',
    type: 'flight',
    content: '起飞',
    time: '2026-04-18 08:00:00'
  },
  {
    id: 'LOG002',
    type: 'flight',
    content: '到达目标高度',
    time: '2026-04-18 08:01:00'
  },
  {
    id: 'LOG003',
    type: 'warning',
    content: '电量低',
    time: '2026-04-18 08:30:00'
  },
  {
    id: 'LOG004',
    type: 'flight',
    content: '降落',
    time: '2026-04-18 08:35:00'
  }
])

// 方法
const handleRefresh = () => {
  ElMessage.success('设备状态刷新成功')
  // 模拟刷新效果，更新电池电量和GPS信号
  djiStatus.value.battery = Math.floor(Math.random() * 20) + 70 // 70-90%
  djiStatus.value.gps = Math.floor(Math.random() * 5) + 10 // 10-15星
  // 添加一条刷新日志
  logList.value.unshift({
    id: 'LOG' + (logList.value.length + 1).toString().padStart(3, '0'),
    type: 'flight',
    content: '刷新设备状态',
    time: new Date().toLocaleString('zh-CN')
  })
}

const handleConnect = () => {
  djiStatus.value.connected = true
  ElMessage.success('设备连接成功')
  // 添加一条连接日志
  logList.value.unshift({
    id: 'LOG' + (logList.value.length + 1).toString().padStart(3, '0'),
    type: 'flight',
    content: '连接DJI设备',
    time: new Date().toLocaleString('zh-CN')
  })
}

const handleDisconnect = () => {
  djiStatus.value.connected = false
  ElMessage.success('设备断开连接')
  // 添加一条断开连接日志
  logList.value.unshift({
    id: 'LOG' + (logList.value.length + 1).toString().padStart(3, '0'),
    type: 'flight',
    content: '断开DJI设备连接',
    time: new Date().toLocaleString('zh-CN')
  })
}

const handleFirmwareUpdate = () => {
  firmwareDialogVisible.value = true
}

const handleBack = () => {
  router.push('/overview')
}

// 基础测试
const handleMotorTest = () => {
  testResults.value.motor = '电机测试中...'
  setTimeout(() => {
    testResults.value.motor = '电机测试通过'
    ElMessage.success('电机测试通过')
  }, 2000)
}

const handleStopMotorTest = () => {
  testResults.value.motor = '电机测试已停止'
  ElMessage.success('电机测试已停止')
}

const handleSensorTest = () => {
  testResults.value.sensor = '传感器测试中...'
  setTimeout(() => {
    testResults.value.sensor = '传感器测试通过'
    ElMessage.success('传感器测试通过')
  }, 3000)
}

const handleCameraTest = () => {
  testResults.value.camera = '相机测试中...'
  setTimeout(() => {
    testResults.value.camera = '相机测试通过'
    ElMessage.success('相机测试通过')
  }, 2000)
}

const handleGpsTest = () => {
  testResults.value.gps = 'GPS测试中...'
  setTimeout(() => {
    testResults.value.gps = 'GPS测试通过'
    ElMessage.success('GPS测试通过')
  }, 3000)
}

// 高级设置
const handleSaveSettings = () => {
  ElMessage.success('设置保存成功')
  // 模拟保存效果，更新飞行模式
  djiStatus.value.flightMode = '自定义模式'
  // 添加一条设置保存日志
  logList.value.unshift({
    id: 'LOG' + (logList.value.length + 1).toString().padStart(3, '0'),
    type: 'flight',
    content: '保存高级设置',
    time: new Date().toLocaleString('zh-CN')
  })
}

const handleResetSettings = () => {
  advancedSettings.value = {
    maxAltitude: 500,
    maxSpeed: 20,
    returnAltitude: 30,
    cameraMode: 'single',
    videoResolution: '4k',
    lowBatteryThreshold: 30,
    criticalBatteryThreshold: 15,
    noFlyZoneWarning: true
  }
  // 模拟重置效果，更新飞行模式
  djiStatus.value.flightMode = '手动模式'
  ElMessage.success('设置已重置')
  // 添加一条设置重置日志
  logList.value.unshift({
    id: 'LOG' + (logList.value.length + 1).toString().padStart(3, '0'),
    type: 'flight',
    content: '重置高级设置',
    time: new Date().toLocaleString('zh-CN')
  })
}

// 日志管理
const handleSearchLogs = () => {
  console.log('搜索参数:', logFilter.value)
  // 模拟搜索效果，根据筛选条件过滤日志
  const filteredList = logList.value.filter(log => {
    const typeMatch = !logFilter.value.type || log.type === logFilter.value.type
    // 时间范围过滤
    let timeMatch = true
    if (logFilter.value.timeRange && logFilter.value.timeRange.length === 2) {
      const logTime = new Date(log.time)
      const startTime = new Date(logFilter.value.timeRange[0])
      const endTime = new Date(logFilter.value.timeRange[1])
      timeMatch = logTime >= startTime && logTime <= endTime
    }
    return typeMatch && timeMatch
  })
  ElMessage.success('搜索成功，共找到 ' + filteredList.length + ' 条日志')
  // 模拟搜索效果，添加一条搜索日志
  logList.value.unshift({
    id: 'LOG' + (logList.value.length + 1).toString().padStart(3, '0'),
    type: 'flight',
    content: '执行日志搜索',
    time: new Date().toLocaleString('zh-CN')
  })
}

const handleResetLogFilter = () => {
  logFilter.value = {
    timeRange: [],
    type: ''
  }
  ElMessage.success('筛选条件已重置')
}

const handleViewLog = (log) => {
  selectedLog.value = log
  ElMessage.info(`查看日志: ${log.content}`)
}

const handleExportLogs = () => {
  ElMessage.success('日志导出成功')
  // 模拟导出效果，添加一条导出日志
  logList.value.unshift({
    id: 'LOG' + (logList.value.length + 1).toString().padStart(3, '0'),
    type: 'flight',
    content: '导出日志文件',
    time: new Date().toLocaleString('zh-CN')
  })
}

const handleClearLogs = () => {
  logList.value = []
  ElMessage.success('日志清空成功')
}

// 视频控制
const handleStartStream = () => {
  isStreaming.value = true
  ElMessage.success('直播已开始')
  // 模拟直播开始效果，添加一条直播日志
  logList.value.unshift({
    id: 'LOG' + (logList.value.length + 1).toString().padStart(3, '0'),
    type: 'flight',
    content: '开始直播',
    time: new Date().toLocaleString('zh-CN')
  })
}

const handleStopStream = () => {
  isStreaming.value = false
  ElMessage.success('直播已停止')
  // 模拟直播停止效果，添加一条直播日志
  logList.value.unshift({
    id: 'LOG' + (logList.value.length + 1).toString().padStart(3, '0'),
    type: 'flight',
    content: '停止直播',
    time: new Date().toLocaleString('zh-CN')
  })
}

const handleTakePhoto = () => {
  ElMessage.success('拍照成功')
  // 模拟拍照效果，更新相机测试结果
  testResults.value.camera = '拍照成功'
  // 添加一条拍照日志
  logList.value.unshift({
    id: 'LOG' + (logList.value.length + 1).toString().padStart(3, '0'),
    type: 'flight',
    content: '执行拍照操作',
    time: new Date().toLocaleString('zh-CN')
  })
}

const handleStartRecording = () => {
  isRecording.value = true
  ElMessage.success('录像已开始')
  // 模拟录像开始效果，添加一条录像日志
  logList.value.unshift({
    id: 'LOG' + (logList.value.length + 1).toString().padStart(3, '0'),
    type: 'flight',
    content: '开始录像',
    time: new Date().toLocaleString('zh-CN')
  })
}

const handleStopRecording = () => {
  isRecording.value = false
  ElMessage.success('录像已停止')
  // 模拟录像停止效果，添加一条录像日志
  logList.value.unshift({
    id: 'LOG' + (logList.value.length + 1).toString().padStart(3, '0'),
    type: 'flight',
    content: '停止录像',
    time: new Date().toLocaleString('zh-CN')
  })
}

// 固件更新
const handleStartUpdate = () => {
  firmwareUpdating.value = true
  firmwareProgress.value = 0
  firmwareStatus.value = '正在下载固件...'
  
  const interval = setInterval(() => {
    firmwareProgress.value += 5
    if (firmwareProgress.value < 30) {
      firmwareStatus.value = '正在下载固件...'
    } else if (firmwareProgress.value < 70) {
      firmwareStatus.value = '正在刷写固件...'
    } else if (firmwareProgress.value < 100) {
      firmwareStatus.value = '正在验证固件...'
    } else {
      firmwareStatus.value = '更新完成'
      clearInterval(interval)
      setTimeout(() => {
        firmwareDialogVisible.value = false
        firmwareUpdating.value = false
        // 更新固件版本
        djiStatus.value.firmware = 'v1.0.1'
        ElMessage.success('固件更新成功')
        // 添加一条固件更新日志
        logList.value.unshift({
          id: 'LOG' + (logList.value.length + 1).toString().padStart(3, '0'),
          type: 'flight',
          content: '固件更新至 v1.0.1',
          time: new Date().toLocaleString('zh-CN')
        })
      }, 1000)
    }
  }, 200)
}

const handleCancelUpdate = () => {
  firmwareUpdating.value = false
  firmwareProgress.value = 0
  firmwareStatus.value = '准备更新...'
  ElMessage.success('更新已取消')
}

// 辅助方法
const getLogType = (type) => {
  switch (type) {
    case 'flight': return 'success'
    case 'error': return 'danger'
    case 'warning': return 'warning'
    default: return 'info'
  }
}

const getLogTypeText = (type) => {
  switch (type) {
    case 'flight': return '飞行日志'
    case 'error': return '错误日志'
    case 'warning': return '警告日志'
    default: return '未知'
  }
}
</script>

<style scoped>
.dji-container {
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

/* 设备状态区 */
.device-status-container {
  background-color: #0f172a;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  margin-bottom: 20px;
}

.status-card h3 {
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

/* 调测功能区 */
.test-container {
  min-height: 600px;
  background-color: #0f172a;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  overflow: auto;
  display: flex;
  flex-direction: column;
  margin-bottom: 20px;
}

.tab-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 基础测试 */
.test-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.test-item {
  background-color: #1e293b;
  border-radius: 8px;
  padding: 20px;
  border: 1px solid #334155;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.test-item h4 {
  font-size: 14px;
  font-weight: 500;
  color: #e2e8f0;
  margin: 0;
  padding-bottom: 10px;
  border-bottom: 1px solid #334155;
}

.test-controls {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.test-result {
  flex: 1;
  background-color: #0f172a;
  border-radius: 4px;
  padding: 15px;
  border: 1px solid #334155;
  color: #e2e8f0;
}

/* 高级设置 */
.settings-form {
  flex: 1;
  overflow: auto;
}

.param-card {
  margin-top: 10px;
  background-color: #1e293b;
  border-color: #334155;
}

/* 日志管理 */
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

.log-table {
  min-height: 300px;
  overflow: auto;
}

.log-actions {
  margin-top: 20px;
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

/* 实时监控 */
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

.video-container {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.video-content {
  height: 400px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #334155;
}

.video-content img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.video-controls {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

/* 固件更新 */
.firmware-update {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.current-firmware,
.new-firmware {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background-color: #1e293b;
  border-radius: 4px;
  border: 1px solid #334155;
}

.current-firmware h4,
.new-firmware h4 {
  font-size: 14px;
  font-weight: 500;
  color: #94a3b8;
  margin: 0;
}

.current-firmware p,
.new-firmware p {
  font-size: 16px;
  font-weight: 500;
  color: #e2e8f0;
  margin: 0;
}

.update-info {
  padding: 15px;
  background-color: #1e293b;
  border-radius: 4px;
  border: 1px solid #334155;
}

.update-info h4 {
  font-size: 14px;
  font-weight: 500;
  color: #94a3b8;
  margin: 0 0 10px 0;
}

.update-info ul {
  margin: 0;
  padding-left: 20px;
  color: #e2e8f0;
}

.update-progress {
  margin-top: 10px;
}

.progress-text {
  margin-top: 10px;
  text-align: center;
  color: #94a3b8;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .header-actions {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .test-grid {
    grid-template-columns: 1fr;
  }
  
  .filter-form {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .video-content {
    height: 300px;
  }
  
  .video-controls {
    flex-direction: column;
  }
}
</style>