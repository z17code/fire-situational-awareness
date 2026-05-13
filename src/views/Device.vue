<template>
  <div class="device-container">
    <div class="content-header">
      <h2>设备管理</h2>
      <div class="header-actions">
        <el-button type="primary" icon="Refresh" @click="handleRefresh">
          刷新设备
        </el-button>
        <el-button type="success" icon="Plus" @click="handleAddDevice">
          添加设备
        </el-button>
        <el-button type="info" icon="Upload" @click="handleBatchImport">
          批量导入
        </el-button>
        <el-button type="info" icon="Download" @click="handleBatchExport">
          批量导出
        </el-button>
        <el-button type="info" icon="DataAnalysis" @click="handleStatistics">
          设备统计
        </el-button>
        <el-button type="warning" icon="Check" @click="handleBatchOperation">
          批量操作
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
          <el-select v-model="filterForm.type" placeholder="请选择" style="width: 180px;">
            <el-option label="所有类型" value="" />
            <el-option label="摄像头" value="camera" />
            <el-option label="温度传感器" value="temperature" />
            <el-option label="烟雾传感器" value="smoke" />
            <el-option label="可燃气体传感器" value="gas" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="设备状态">
          <el-select v-model="filterForm.status" placeholder="请选择" style="width: 180px;">
            <el-option label="所有状态" value="" />
            <el-option label="在线" value="online" />
            <el-option label="离线" value="offline" />
            <el-option label="故障" value="fault" />
            <el-option label="维护中" value="maintenance" />
          </el-select>
        </el-form-item>
        <el-form-item label="所属场站">
          <el-select v-model="filterForm.station" placeholder="请选择" style="width: 180px;">
            <el-option label="所有场站" value="" />
            <el-option label="华能XX风电场" value="wind" />
            <el-option label="华能XX光伏电站" value="solar" />
            <el-option label="华能XX储能电站" value="storage" />
          </el-select>
        </el-form-item>
        <el-form-item label="安装位置">
          <el-input v-model="filterForm.location" placeholder="请输入" />
        </el-form-item>
        <el-form-item label="设备编号">
          <el-input v-model="filterForm.code" placeholder="请输入" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 设备列表区 -->
    <div class="device-list-container">
      <el-table
        :data="deviceList"
        style="width: 100%"
        class="device-table"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="设备ID" width="120" />
        <el-table-column prop="name" label="设备名称" />
        <el-table-column prop="type" label="设备类型" width="100">
          <template #default="scope">
            <el-tag :type="getTypeType(scope.row.type)">{{ getTypeText(scope.row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="code" label="设备编号" width="120" />
        <el-table-column prop="status" label="设备状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">{{ getStatusText(scope.row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="station" label="所属场站" width="150" />
        <el-table-column prop="location" label="安装位置" />
        <el-table-column prop="installDate" label="安装日期" width="150" />
        <el-table-column prop="ip" label="IP地址" width="120" />
        <el-table-column prop="firmware" label="固件版本" width="120" />
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleView(scope.row)">
              查看
            </el-button>
            <el-button type="success" size="small" @click="handleEdit(scope.row)">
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
    </div>

    <!-- 设备详情区 -->
    <transition name="slide-right">
      <div v-if="selectedDevice" class="device-detail-container">
        <div class="device-detail-header">
          <h3>设备详情</h3>
          <el-button type="text" @click="closeDetail">
            <el-icon><Close /></el-icon>
            关闭
          </el-button>
        </div>
        <div class="device-detail-content">
          <div class="detail-section">
            <h4>基本信息</h4>
            <el-form :model="selectedDevice" label-width="120px" class="detail-form">
              <el-form-item label="设备ID">
                <span>{{ selectedDevice.id }}</span>
              </el-form-item>
              <el-form-item label="设备名称">
                <span>{{ selectedDevice.name }}</span>
              </el-form-item>
              <el-form-item label="设备类型">
                <el-tag :type="getTypeType(selectedDevice.type)">{{ getTypeText(selectedDevice.type) }}</el-tag>
              </el-form-item>
              <el-form-item label="设备编号">
                <span>{{ selectedDevice.code }}</span>
              </el-form-item>
              <el-form-item label="设备状态">
                <el-tag :type="getStatusType(selectedDevice.status)">{{ getStatusText(selectedDevice.status) }}</el-tag>
              </el-form-item>
              <el-form-item label="所属场站">
                <span>{{ selectedDevice.station }}</span>
              </el-form-item>
              <el-form-item label="安装位置">
                <span>{{ selectedDevice.location }}</span>
              </el-form-item>
              <el-form-item label="安装日期">
                <span>{{ selectedDevice.installDate }}</span>
              </el-form-item>
              <el-form-item label="IP地址">
                <span>{{ selectedDevice.ip }}</span>
              </el-form-item>
              <el-form-item label="固件版本">
                <span>{{ selectedDevice.firmware }}</span>
              </el-form-item>
              <el-form-item label="负责人">
                <span>{{ selectedDevice.responsible }}</span>
              </el-form-item>
            </el-form>
          </div>
          <div class="detail-section">
            <h4>设备参数</h4>
            <el-form v-if="selectedDevice && selectedDevice.params" :model="selectedDevice.params" label-width="120px" class="detail-form">
              <el-form-item label="制造商">
                <span>{{ selectedDevice.params.manufacturer }}</span>
              </el-form-item>
              <el-form-item label="型号">
                <span>{{ selectedDevice.params.model }}</span>
              </el-form-item>
              <el-form-item label="通信协议">
                <span>{{ selectedDevice.params.protocol }}</span>
              </el-form-item>
              <el-form-item label="工作电压">
                <span>{{ selectedDevice.params.voltage }}</span>
              </el-form-item>
              <el-form-item label="工作温度">
                <span>{{ selectedDevice.params.temperatureRange }}</span>
              </el-form-item>
            </el-form>
            <div v-else class="empty-state">
              <span>暂无设备参数信息</span>
            </div>
          </div>
          <div class="detail-section">
            <h4>维护记录</h4>
            <div v-if="selectedDevice && selectedDevice.maintenanceRecords && selectedDevice.maintenanceRecords.length > 0" class="maintenance-records">
              <div v-for="(record, index) in selectedDevice.maintenanceRecords" :key="index" class="maintenance-record">
                <div class="record-header">
                  <span class="record-time">{{ record.time }}</span>
                  <span class="record-type">{{ record.type }}</span>
                </div>
                <div class="record-content">
                  <p>{{ record.content }}</p>
                  <p class="record-person">维护人员：{{ record.person }}</p>
                </div>
              </div>
            </div>
            <div v-else class="no-records">
              暂无维护记录
            </div>
          </div>
        </div>
        <div class="device-detail-footer">
          <el-button type="primary" @click="handleEdit(selectedDevice)">
            编辑设备
          </el-button>
          <el-button type="info" @click="handleAddMaintenance(selectedDevice)">
            添加维护记录
          </el-button>
          <el-button type="warning" @click="handleReboot(selectedDevice)">
            重启设备
          </el-button>
          <el-button type="danger" @click="handleDelete(selectedDevice)">
            删除设备
          </el-button>
        </div>
      </div>
    </transition>

    <!-- 添加/编辑设备弹窗 -->
    <el-dialog
      v-model="deviceDialogVisible"
      :title="dialogTitle"
      width="600px"
    >
      <el-form :model="deviceForm" label-width="100px">
        <el-form-item label="设备名称" required>
          <el-input v-model="deviceForm.name" placeholder="请输入设备名称" />
        </el-form-item>
        <el-form-item label="设备类型" required>
          <el-select v-model="deviceForm.type" placeholder="请选择">
            <el-option label="摄像头" value="camera" />
            <el-option label="温度传感器" value="temperature" />
            <el-option label="烟雾传感器" value="smoke" />
            <el-option label="可燃气体传感器" value="gas" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="设备编号" required>
          <el-input v-model="deviceForm.code" placeholder="请输入设备编号" />
        </el-form-item>
        <el-form-item label="所属场站" required>
          <el-select v-model="deviceForm.station" placeholder="请选择">
            <el-option label="华能XX风电场" value="华能XX风电场" />
            <el-option label="华能XX光伏电站" value="华能XX光伏电站" />
            <el-option label="华能XX储能电站" value="华能XX储能电站" />
          </el-select>
        </el-form-item>
        <el-form-item label="安装位置" required>
          <el-input v-model="deviceForm.location" placeholder="请输入安装位置" />
        </el-form-item>
        <el-form-item label="安装日期" required>
          <el-date-picker v-model="deviceForm.installDate" type="date" placeholder="选择日期" />
        </el-form-item>
        <el-form-item label="IP地址" required>
          <el-input v-model="deviceForm.ip" placeholder="请输入IP地址" />
        </el-form-item>
        <el-form-item label="固件版本">
          <el-input v-model="deviceForm.firmware" placeholder="请输入固件版本" />
        </el-form-item>
        <el-form-item label="负责人" required>
          <el-input v-model="deviceForm.responsible" placeholder="请输入负责人" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="deviceForm.remark" type="textarea" rows="2" placeholder="请填写备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="deviceDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSaveDevice">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 批量操作弹窗 -->
    <el-dialog
      v-model="batchOperationDialogVisible"
      title="批量操作"
      width="500px"
    >
      <el-form :model="batchOperationForm" label-width="100px">
        <el-form-item label="操作类型" required>
          <el-select v-model="batchOperationForm.type" placeholder="请选择">
            <el-option label="启用设备" value="enable" />
            <el-option label="禁用设备" value="disable" />
            <el-option label="批量删除" value="delete" />
            <el-option label="批量导出" value="export" />
          </el-select>
        </el-form-item>
        <el-form-item label="操作原因">
          <el-input v-model="batchOperationForm.reason" type="textarea" rows="3" placeholder="请填写操作原因" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="batchOperationDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleBatchSubmit">确认</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 批量导入弹窗 -->
    <el-dialog
      v-model="importDialogVisible"
      title="批量导入设备"
      width="500px"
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
        <el-form-item>
          <el-button type="info" @click="handleDownloadTemplate">下载模板</el-button>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="importDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleImportConfirm">导入</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { 
  Refresh, Plus, Upload, Download, 
  DataAnalysis, Check, ArrowLeft, Loading, Close
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
// 导入API服务
import * as deviceApi from '@/api/device'
// 模拟API调用，实际项目中会使用真实API
const useMockData = true

const router = useRouter()

// 响应式数据
const selectedDevice = ref(null)
const deviceDialogVisible = ref(false)
const batchOperationDialogVisible = ref(false)
const importDialogVisible = ref(false)
const selectedRows = ref([])
const dialogTitle = ref('添加设备')

// 筛选表单
const filterForm = ref({
  type: '',
  status: '',
  station: '',
  location: '',
  code: ''
})

// 分页数据
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(50)

// 设备表单
const deviceForm = ref({
  name: '',
  type: '',
  code: '',
  station: '',
  location: '',
  installDate: '',
  ip: '',
  firmware: '',
  responsible: '',
  remark: ''
})

// 批量操作表单
const batchOperationForm = ref({
  type: '',
  reason: ''
})

// 原始模拟数据
const originalDeviceList = [
  {
    id: 'DEV20260418001',
    name: '摄像头001',
    type: 'camera',
    code: 'CAM001',
    status: 'online',
    station: '华能XX风电场',
    location: '风电场A区',
    installDate: '2026-01-01',
    ip: '192.168.1.101',
    firmware: 'v1.0.0',
    responsible: '张三'
  },
  {
    id: 'DEV20260418002',
    name: '温度传感器001',
    type: 'temperature',
    code: 'TEMP001',
    status: 'online',
    station: '华能XX光伏电站',
    location: '光伏区B排',
    installDate: '2026-01-02',
    ip: '192.168.1.102',
    firmware: 'v1.0.0',
    responsible: '李四'
  },
  {
    id: 'DEV20260418003',
    name: '烟雾传感器001',
    type: 'smoke',
    code: 'SMOKE001',
    status: 'fault',
    station: '华能XX储能电站',
    location: '储能区C区',
    installDate: '2026-01-03',
    ip: '192.168.1.103',
    firmware: 'v1.0.0',
    responsible: '王五'
  },
  {
    id: 'DEV20260418004',
    name: '可燃气体传感器001',
    type: 'gas',
    code: 'GAS001',
    status: 'offline',
    station: '华能XX风电场',
    location: '风电场B区',
    installDate: '2026-01-04',
    ip: '192.168.1.104',
    firmware: 'v1.0.0',
    responsible: '张三'
  }
]

// 用于显示的设备列表
const deviceList = ref([...originalDeviceList])

// 方法
const handleRefresh = async () => {
  try {
    if (useMockData) {
      // 使用模拟数据
      deviceList.value = [...originalDeviceList]
      ElMessage.success('设备数据刷新成功')
    } else {
      // 调用真实API
      const response = await deviceApi.getDeviceList({
        page: currentPage.value,
        size: pageSize.value
      })
      deviceList.value = response.data.list
      total.value = response.data.total
      ElMessage.success('设备数据刷新成功')
    }
  } catch (error) {
    console.error('刷新失败:', error)
    ElMessage.error('刷新失败，请稍后重试')
  }
}

const handleAddDevice = () => {
  dialogTitle.value = '添加设备'
  selectedDevice.value = null
  deviceForm.value = {
    name: '',
    type: '',
    code: '',
    station: '',
    location: '',
    installDate: '',
    ip: '',
    firmware: '',
    responsible: '',
    remark: ''
  }
  deviceDialogVisible.value = true
}

const handleBatchImport = () => {
  importDialogVisible.value = true
}

const handleBatchExport = () => {
  ElMessage.success('设备数据导出成功')
}

const handleStatistics = () => {
  ElMessage.info('跳转到设备统计页面')
}

const handleBatchOperation = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请选择要批量操作的设备')
    return
  }
  batchOperationDialogVisible.value = true
}

const handleBack = () => {
  router.push('/overview')
}

const handleSearch = async () => {
  console.log('搜索参数:', filterForm.value)
  try {
    if (useMockData) {
      // 使用模拟数据
      const filteredList = originalDeviceList.filter(device => {
        const typeMatch = !filterForm.value.type || device.type === filterForm.value.type
        const statusMatch = !filterForm.value.status || device.status === filterForm.value.status
        const stationMatch = !filterForm.value.station || device.station === filterForm.value.station
        const locationMatch = !filterForm.value.location || device.location.toLowerCase().includes(filterForm.value.location.toLowerCase())
        const codeMatch = !filterForm.value.code || device.code.toLowerCase().includes(filterForm.value.code.toLowerCase())
        return typeMatch && statusMatch && stationMatch && locationMatch && codeMatch
      })
      ElMessage.success('搜索成功，共找到 ' + filteredList.length + ' 条设备')
      // 更新设备列表
      deviceList.value = filteredList
    } else {
      // 调用真实API
      const response = await deviceApi.getDeviceList({
        ...filterForm.value,
        page: currentPage.value,
        size: pageSize.value
      })
      deviceList.value = response.data.list
      total.value = response.data.total
      ElMessage.success('搜索成功，共找到 ' + response.data.total + ' 条设备')
    }
  } catch (error) {
    console.error('搜索失败:', error)
    ElMessage.error('搜索失败，请稍后重试')
  }
}

const handleReset = () => {
  filterForm.value = {
    type: '',
    status: '',
    station: '',
    location: '',
    code: ''
  }
  // 重置为原始数据
  deviceList.value = [...originalDeviceList]
  ElMessage.info('筛选条件已重置')
}

const handleSelectionChange = (val) => {
  selectedRows.value = val
}

const handleView = (row) => {
  // 模拟设备详情数据
  selectedDevice.value = {
    ...row,
    params: {
      manufacturer: '华为',
      model: 'H100',
      protocol: 'Modbus TCP',
      voltage: '24V DC',
      temperatureRange: '-40~85℃'
    },
    maintenanceRecords: [
      {
        time: '2026-04-10 10:00:00',
        type: '定期维护',
        content: '设备清洁，固件更新',
        person: '张三'
      },
      {
        time: '2026-03-15 14:00:00',
        type: '故障维修',
        content: '更换传感器探头',
        person: '李四'
      }
    ]
  }
}

const handleEdit = (device) => {
  dialogTitle.value = '编辑设备'
  // 不需要设置selectedDevice，因为编辑操作不需要显示详情面板
  deviceForm.value = {
    ...device,
    remark: ''
  }
  deviceDialogVisible.value = true
}

const handleDelete = (device) => {
  ElMessage.success('设备已删除')
  // 从deviceList中删除该设备
  const index = deviceList.value.findIndex(item => item.id === device.id)
  if (index !== -1) {
    deviceList.value.splice(index, 1)
  }
}

const handleAddMaintenance = (device) => {
  ElMessage.info('添加维护记录')
}

const handleReboot = (device) => {
  ElMessage.success('设备重启指令已下发')
  // 更新deviceList中的状态为维护中
  const index = deviceList.value.findIndex(item => item.id === device.id)
  if (index !== -1) {
    deviceList.value[index].status = 'maintenance'
  }
}

const handleSaveDevice = () => {
  // 如果是编辑现有设备，更新deviceList
  if (deviceForm.value.id) {
    const index = deviceList.value.findIndex(item => item.id === deviceForm.value.id)
    if (index !== -1) {
      deviceList.value[index] = {
        ...deviceList.value[index],
        name: deviceForm.value.name,
        type: deviceForm.value.type,
        code: deviceForm.value.code,
        station: deviceForm.value.station,
        location: deviceForm.value.location,
        installDate: deviceForm.value.installDate,
        ip: deviceForm.value.ip,
        firmware: deviceForm.value.firmware,
        responsible: deviceForm.value.responsible
      }
    }
  } else {
    // 如果是添加新设备，添加到deviceList
    const newDevice = {
      id: 'DEV' + new Date().getTime(),
      name: deviceForm.value.name,
      type: deviceForm.value.type,
      code: deviceForm.value.code,
      status: 'online',
      station: deviceForm.value.station,
      location: deviceForm.value.location,
      installDate: deviceForm.value.installDate,
      ip: deviceForm.value.ip,
      firmware: deviceForm.value.firmware,
      responsible: deviceForm.value.responsible
    }
    deviceList.value.push(newDevice)
  }
  
  ElMessage.success('设备保存成功')
  deviceDialogVisible.value = false
}

const handleBatchSubmit = () => {
  ElMessage.success('批量操作成功')
  batchOperationDialogVisible.value = false
  // 根据操作类型更新deviceList
  selectedRows.value.forEach(device => {
    const index = deviceList.value.findIndex(item => item.id === device.id)
    if (index !== -1) {
      switch (batchOperationForm.value.type) {
        case 'enable':
          deviceList.value[index].status = 'online'
          break
        case 'disable':
          deviceList.value[index].status = 'offline'
          break
        case 'delete':
          deviceList.value.splice(index, 1)
          break
      }
    }
  })
  // 清空选择
  selectedRows.value = []
}

const handleDownloadTemplate = () => {
  ElMessage.success('模板下载成功')
}

const handleImportConfirm = () => {
  ElMessage.success('设备导入成功')
  importDialogVisible.value = false
}

const handleFileChange = (file) => {
  console.log('选择的文件:', file.raw)
}

const handleSizeChange = (size) => {
  pageSize.value = size
}

const handleCurrentChange = (current) => {
  currentPage.value = current
}

// 辅助方法
const getTypeType = (type) => {
  switch (type) {
    case 'camera': return 'primary'
    case 'temperature': return 'warning'
    case 'smoke': return 'danger'
    case 'gas': return 'success'
    case 'other': return 'info'
    default: return 'info'
  }
}

const getTypeText = (type) => {
  switch (type) {
    case 'camera': return '摄像头'
    case 'temperature': return '温度传感器'
    case 'smoke': return '烟雾传感器'
    case 'gas': return '可燃气体传感器'
    case 'other': return '其他'
    default: return '未知'
  }
}

const getStatusType = (status) => {
  switch (status) {
    case 'online': return 'success'
    case 'offline': return 'danger'
    case 'fault': return 'warning'
    case 'maintenance': return 'info'
    default: return 'info'
  }
}

const getStatusText = (status) => {
  switch (status) {
    case 'online': return '在线'
    case 'offline': return '离线'
    case 'fault': return '故障'
    case 'maintenance': return '维护中'
    default: return '未知'
  }
}

const closeDetail = () => {
  selectedDevice.value = null
}
</script>

<style scoped>
.device-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 16px;
  background-color: #0f172a;
}

.content-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 20px;
  background-color: #1e293b;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
}

.content-header:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  transform: translateY(-1px);
}

.content-header h2 {
  font-size: 20px;
  font-weight: 600;
  color: #e2e8f0;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  letter-spacing: 0.5px;
}

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
  padding: 8px;
  background-color: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  transition: all 0.3s ease;
}

.header-actions:hover {
  background-color: rgba(255, 255, 255, 0.1);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.header-actions .el-button {
  transition: all 0.3s ease;
  border-radius: 6px;
}

.header-actions .el-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

/* 筛选区 */
.filter-container {
  background-color: #1e293b;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  margin-bottom: 20px;
  transition: all 0.3s ease;
}

.filter-container:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  transform: translateY(-1px);
}

.filter-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  padding: 8px;
  background-color: rgba(255, 255, 255, 0.05);
  border-radius: 6px;
}

.filter-form .el-form-item {
  margin-bottom: 0;
  transition: all 0.3s ease;
}

.filter-form .el-form-item:hover {
  transform: translateY(-1px);
}

.filter-form .el-select,
.filter-form .el-input {
  transition: all 0.3s ease;
  border-radius: 6px;
}

.filter-form .el-select:hover,
.filter-form .el-input:hover {
  box-shadow: 0 2px 8px rgba(56, 189, 248, 0.2);
}

/* 设备列表区 */
.device-list-container {
  background-color: #1e293b;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease;
}

.device-list-container:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  transform: translateY(-1px);
}

.device-table {
  flex: 1;
  overflow: auto;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 设备详情区 */
.device-detail-container {
  position: fixed;
  top: 16px;
  right: 16px;
  bottom: 16px;
  width: 400px;
  background-color: #1e293b;
  border-left: 1px solid #334155;
  box-shadow: -2px 0 16px rgba(0, 0, 0, 0.4);
  z-index: 1000;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.device-detail-container:hover {
  box-shadow: -4px 0 24px rgba(0, 0, 0, 0.5);
}

.device-detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #334155;
  background-color: rgba(56, 189, 248, 0.1);
  border-radius: 8px 8px 0 0;
  transition: all 0.3s ease;
}

.device-detail-header:hover {
  background-color: rgba(56, 189, 248, 0.15);
}

.device-detail-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #e2e8f0;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  letter-spacing: 0.5px;
}

.device-detail-header .el-button {
  transition: all 0.3s ease;
  border-radius: 6px;
}

.device-detail-header .el-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

.device-detail-content {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  background-color: #1e293b;
  transition: all 0.3s ease;
}

.device-detail-content:hover {
  background-color: rgba(30, 41, 59, 0.95);
}

/* 滚动条样式 */
.device-detail-content::-webkit-scrollbar {
  width: 6px;
}

.device-detail-content::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 3px;
}

.device-detail-content::-webkit-scrollbar-thumb {
  background: rgba(56, 189, 248, 0.3);
  border-radius: 3px;
}

.device-detail-content::-webkit-scrollbar-thumb:hover {
  background: rgba(56, 189, 248, 0.5);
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

.maintenance-records {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.maintenance-record {
  background-color: #1e293b;
  border-radius: 4px;
  padding: 15px;
  border: 1px solid #334155;
}

.record-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.record-time {
  font-size: 12px;
  color: #94a3b8;
}

.record-type {
  font-size: 12px;
  color: #38bdf8;
}

.record-content {
  font-size: 13px;
  color: #e2e8f0;
  line-height: 1.4;
}

.record-person {
  margin-top: 5px;
  font-size: 12px;
  color: #10b981;
}

.no-records {
  color: #94a3b8;
  text-align: center;
  padding: 20px;
  background-color: #1e293b;
  border-radius: 4px;
  border: 1px solid #334155;
}

.device-detail-footer {
  padding: 20px;
  border-top: 1px solid #334155;
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  flex-wrap: wrap;
  background-color: rgba(56, 189, 248, 0.1);
  border-radius: 0 0 8px 8px;
  transition: all 0.3s ease;
}

.device-detail-footer:hover {
  background-color: rgba(56, 189, 248, 0.15);
}

.device-detail-footer .el-button {
  flex: 1;
  min-width: 120px;
  max-width: 150px;
  text-align: center;
  transition: all 0.3s ease;
  border-radius: 6px;
}

.device-detail-footer .el-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

/* 侧边栏滑入滑出动画 */
.slide-right-enter-active,
.slide-right-leave-active {
  transition: all 0.3s ease;
}

.slide-right-enter-from {
  transform: translateX(100%);
  opacity: 0;
}

.slide-right-leave-to {
  transform: translateX(100%);
  opacity: 0;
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
  
  .device-detail-container {
    width: 100%;
  }
}
</style>