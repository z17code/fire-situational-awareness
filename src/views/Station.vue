<template>
  <div class="station-container">
    <div class="content-header">
      <h2>场站管理</h2>
      <div class="header-actions">
        <el-button type="primary" icon="Refresh" @click="handleRefresh">
          刷新场站
        </el-button>
        <el-button type="success" icon="Plus" @click="handleAddStation">
          添加场站
        </el-button>
        <el-button type="info" icon="Upload" @click="handleBatchImport">
          批量导入
        </el-button>
        <el-button type="info" icon="Download" @click="handleBatchExport">
          批量导出
        </el-button>
        <el-button type="info" icon="DataAnalysis" @click="handleStatistics">
          场站统计
        </el-button>
        <el-button type="warning" icon="Check" @click="handleBatchOperation">
          批量操作
        </el-button>
        <el-button type="info" icon="ArrowLeft" @click="handleBack">
          返回总览
        </el-button>
      </div>
    </div>

    <!-- 场站筛选区 -->
    <div class="filter-container">
      <el-form :inline="true" class="filter-form">
        <el-form-item label="场站类型">
          <el-select v-model="filterForm.type" placeholder="请选择" style="width: 180px;">
            <el-option label="所有类型" value="" />
            <el-option label="风电场" value="wind" />
            <el-option label="光伏电站" value="solar" />
            <el-option label="储能电站" value="storage" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="所在地区">
          <el-select v-model="filterForm.region" placeholder="请选择" style="width: 180px;">
            <el-option label="所有地区" value="" />
            <el-option label="华北" value="north" />
            <el-option label="华东" value="east" />
            <el-option label="华南" value="south" />
            <el-option label="西北" value="northwest" />
            <el-option label="西南" value="southwest" />
          </el-select>
        </el-form-item>
        <el-form-item label="投运状态">
          <el-select v-model="filterForm.status" placeholder="请选择" style="width: 180px;">
            <el-option label="所有状态" value="" />
            <el-option label="运行中" value="running" />
            <el-option label="建设中" value="building" />
            <el-option label="停运" value="stopped" />
          </el-select>
        </el-form-item>
        <el-form-item label="场站名称">
          <el-input v-model="filterForm.name" placeholder="请输入" />
        </el-form-item>
        <el-form-item label="场站编号">
          <el-input v-model="filterForm.code" placeholder="请输入" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 场站列表区 -->
    <div class="station-list-container">
      <el-table
        :data="stationList"
        style="width: 100%"
        class="station-table"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="场站ID" width="120" />
        <el-table-column prop="name" label="场站名称" />
        <el-table-column prop="type" label="场站类型" width="100">
          <template #default="scope">
            <el-tag :type="getTypeType(scope.row.type)">{{ getTypeText(scope.row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="code" label="场站编号" width="120" />
        <el-table-column prop="region" label="所在地区" width="100" />
        <el-table-column prop="status" label="投运状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">{{ getStatusText(scope.row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="address" label="详细地址" />
        <el-table-column prop="commissionDate" label="投运日期" width="150" />
        <el-table-column prop="totalCapacity" label="总容量(MW)" width="120" />
        <el-table-column prop="contact" label="联系人" width="100" />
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

    <!-- 场站详情区 -->
    <div v-if="selectedStation" class="station-detail-container">
      <div class="station-detail-header">
        <h3>场站详情</h3>
        <el-button type="text" @click="selectedStation = null">关闭</el-button>
      </div>
      <div class="station-detail-content">
        <div class="detail-section">
          <h4>基本信息</h4>
          <el-form :model="selectedStation" label-width="120px" class="detail-form">
            <el-form-item label="场站ID">
              <span>{{ selectedStation.id }}</span>
            </el-form-item>
            <el-form-item label="场站名称">
              <span>{{ selectedStation.name }}</span>
            </el-form-item>
            <el-form-item label="场站类型">
              <el-tag :type="getTypeType(selectedStation.type)">{{ getTypeText(selectedStation.type) }}</el-tag>
            </el-form-item>
            <el-form-item label="场站编号">
              <span>{{ selectedStation.code }}</span>
            </el-form-item>
            <el-form-item label="所在地区">
              <span>{{ selectedStation.region }}</span>
            </el-form-item>
            <el-form-item label="投运状态">
              <el-tag :type="getStatusType(selectedStation.status)">{{ getStatusText(selectedStation.status) }}</el-tag>
            </el-form-item>
            <el-form-item label="详细地址">
              <span>{{ selectedStation.address }}</span>
            </el-form-item>
            <el-form-item label="投运日期">
              <span>{{ selectedStation.commissionDate }}</span>
            </el-form-item>
            <el-form-item label="总容量">
              <span>{{ selectedStation.totalCapacity }} MW</span>
            </el-form-item>
            <el-form-item label="联系人">
              <span>{{ selectedStation.contact }}</span>
            </el-form-item>
            <el-form-item label="联系电话">
              <span>{{ selectedStation.phone }}</span>
            </el-form-item>
          </el-form>
        </div>
        <div class="detail-section">
          <h4>设备统计</h4>
          <div class="equipment-stats">
            <div class="stat-item">
              <span class="stat-label">摄像头</span>
              <span class="stat-value">{{ selectedStation.equipmentStats.camera }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">温度传感器</span>
              <span class="stat-value">{{ selectedStation.equipmentStats.temperature }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">烟雾传感器</span>
              <span class="stat-value">{{ selectedStation.equipmentStats.smoke }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">可燃气体传感器</span>
              <span class="stat-value">{{ selectedStation.equipmentStats.gas }}</span>
            </div>
          </div>
        </div>
        <div class="detail-section">
          <h4>场站地图</h4>
          <div class="map-container">
            <div class="map-placeholder">
              <el-icon class="is-loading"><Loading /></el-icon>
              <span>地图加载中...</span>
            </div>
          </div>
        </div>
      </div>
      <div class="station-detail-footer">
        <el-button type="primary" @click="handleEdit(selectedStation)">
          编辑场站
        </el-button>
        <el-button type="info" @click="handleViewDevices(selectedStation)">
          查看设备
        </el-button>
        <el-button type="danger" @click="handleDelete(selectedStation)">
          删除场站
        </el-button>
      </div>
    </div>

    <!-- 添加/编辑场站弹窗 -->
    <el-dialog
      v-model="stationDialogVisible"
      :title="dialogTitle"
      width="600px"
    >
      <el-form :model="stationForm" label-width="100px">
        <el-form-item label="场站名称" required>
          <el-input v-model="stationForm.name" placeholder="请输入场站名称" />
        </el-form-item>
        <el-form-item label="场站类型" required>
          <el-select v-model="stationForm.type" placeholder="请选择">
            <el-option label="风电场" value="wind" />
            <el-option label="光伏电站" value="solar" />
            <el-option label="储能电站" value="storage" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="场站编号" required>
          <el-input v-model="stationForm.code" placeholder="请输入场站编号" />
        </el-form-item>
        <el-form-item label="所在地区" required>
          <el-select v-model="stationForm.region" placeholder="请选择">
            <el-option label="华北" value="华北" />
            <el-option label="华东" value="华东" />
            <el-option label="华南" value="华南" />
            <el-option label="西北" value="西北" />
            <el-option label="西南" value="西南" />
          </el-select>
        </el-form-item>
        <el-form-item label="详细地址" required>
          <el-input v-model="stationForm.address" placeholder="请输入详细地址" />
        </el-form-item>
        <el-form-item label="投运日期" required>
          <el-date-picker v-model="stationForm.commissionDate" type="date" placeholder="选择日期" />
        </el-form-item>
        <el-form-item label="总容量(MW)" required>
          <el-input v-model="stationForm.totalCapacity" type="number" placeholder="请输入总容量" />
        </el-form-item>
        <el-form-item label="联系人" required>
          <el-input v-model="stationForm.contact" placeholder="请输入联系人" />
        </el-form-item>
        <el-form-item label="联系电话" required>
          <el-input v-model="stationForm.phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="stationForm.remark" type="textarea" rows="2" placeholder="请填写备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="stationDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSaveStation">保存</el-button>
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
            <el-option label="启用场站" value="enable" />
            <el-option label="禁用场站" value="disable" />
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
      title="批量导入场站"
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
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { 
  Refresh, Plus, Upload, Download, 
  DataAnalysis, Check, ArrowLeft, Loading
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const router = useRouter()

// 响应式数据
const selectedStation = ref(null)
const stationDialogVisible = ref(false)
const batchOperationDialogVisible = ref(false)
const importDialogVisible = ref(false)
const selectedRows = ref([])
const dialogTitle = ref('添加场站')

// 筛选表单
const filterForm = ref({
  type: '',
  region: '',
  status: '',
  name: '',
  code: ''
})

// 分页数据
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(50)

// 场站表单
const stationForm = ref({
  name: '',
  type: '',
  code: '',
  region: '',
  address: '',
  commissionDate: '',
  totalCapacity: '',
  contact: '',
  phone: '',
  remark: ''
})

// 批量操作表单
const batchOperationForm = ref({
  type: '',
  reason: ''
})

// 原始模拟数据
const originalStationList = [
  {
    id: 'ST20260418001',
    name: '华能XX风电场',
    type: 'wind',
    code: 'HNWF001',
    region: '西北',
    status: 'running',
    address: '陕西省榆林市靖边县',
    commissionDate: '2025-01-01',
    totalCapacity: 100,
    contact: '张三',
    phone: '13800138001'
  },
  {
    id: 'ST20260418002',
    name: '华能XX光伏电站',
    type: 'solar',
    code: 'HNSL001',
    region: '西北',
    status: 'running',
    address: '陕西省榆林市定边县',
    commissionDate: '2025-03-01',
    totalCapacity: 50,
    contact: '李四',
    phone: '13900139001'
  },
  {
    id: 'ST20260418003',
    name: '华能XX储能电站',
    type: 'storage',
    code: 'HNCN001',
    region: '西北',
    status: 'building',
    address: '陕西省西安市临潼区',
    commissionDate: '2025-06-01',
    totalCapacity: 20,
    contact: '王五',
    phone: '13700137001'
  }
]

// 用于显示的场站列表
const stationList = ref([...originalStationList])

// 方法
const handleRefresh = () => {
  ElMessage.success('场站数据刷新成功')
}

const handleAddStation = () => {
  dialogTitle.value = '添加场站'
  selectedStation.value = null
  stationForm.value = {
    name: '',
    type: '',
    code: '',
    region: '',
    address: '',
    commissionDate: '',
    totalCapacity: '',
    contact: '',
    phone: '',
    remark: ''
  }
  stationDialogVisible.value = true
}

const handleBatchImport = () => {
  importDialogVisible.value = true
}

const handleBatchExport = () => {
  ElMessage.success('场站数据导出成功')
}

const handleStatistics = () => {
  ElMessage.info('跳到场站统计页面')
}

const handleBatchOperation = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请选择要批量操作的场站')
    return
  }
  batchOperationDialogVisible.value = true
}

const handleBack = () => {
  router.push('/overview')
}

const handleSearch = () => {
  console.log('搜索参数:', filterForm.value)
  // 根据筛选条件过滤originalStationList
  const filteredStations = originalStationList.filter(station => {
    // 场站类型过滤
    if (filterForm.value.type && station.type !== filterForm.value.type) {
      return false
    }
    // 所在地区过滤
    if (filterForm.value.region && station.region !== filterForm.value.region) {
      return false
    }
    // 投运状态过滤
    if (filterForm.value.status && station.status !== filterForm.value.status) {
      return false
    }
    // 场站名称过滤
    if (filterForm.value.name && !station.name.includes(filterForm.value.name)) {
      return false
    }
    // 场站编号过滤
    if (filterForm.value.code && !station.code.includes(filterForm.value.code)) {
      return false
    }
    return true
  })
  
  // 模拟搜索效果，实际项目中这里应该调用API获取数据
  ElMessage.success('搜索成功，共找到 ' + filteredStations.length + ' 个场站')
  
  // 将过滤后的数据赋值给stationList.value
  stationList.value = filteredStations
}

const handleReset = () => {
  filterForm.value = {
    type: '',
    region: '',
    status: '',
    name: '',
    code: ''
  }
  // 重置为原始数据
  stationList.value = [...originalStationList]
  ElMessage.info('筛选条件已重置')
}

const handleSelectionChange = (val) => {
  selectedRows.value = val
}

const handleView = (row) => {
  // 模拟场站详情数据
  selectedStation.value = {
    ...row,
    equipmentStats: {
      camera: 20,
      temperature: 50,
      smoke: 30,
      gas: 15
    }
  }
}

const handleEdit = (station) => {
  dialogTitle.value = '编辑场站'
  // 使用深拷贝，避免使用代理对象导致的问题
  const stationCopy = JSON.parse(JSON.stringify(station))
  // 不需要设置selectedStation，因为编辑操作不需要显示详情面板
  stationForm.value = {
    ...stationCopy,
    remark: ''
  }
  stationDialogVisible.value = true
}

const handleDelete = (station) => {
  // 从stationList中删除对应的场站
  const index = stationList.value.findIndex(item => item.id === station.id)
  if (index !== -1) {
    stationList.value.splice(index, 1)
  }
  ElMessage.success('场站已删除')
}

const handleViewDevices = (station) => {
  ElMessage.info('查看场站设备')
}

const handleSaveStation = () => {
  // 如果是编辑现有场站，更新stationList
  if (stationForm.value.id) {
    const index = stationList.value.findIndex(item => item.id === stationForm.value.id)
    if (index !== -1) {
      stationList.value[index] = {
        ...stationList.value[index],
        name: stationForm.value.name,
        type: stationForm.value.type,
        code: stationForm.value.code,
        region: stationForm.value.region,
        address: stationForm.value.address,
        commissionDate: stationForm.value.commissionDate,
        totalCapacity: stationForm.value.totalCapacity,
        contact: stationForm.value.contact,
        phone: stationForm.value.phone
      }
    }
  } else {
    // 如果是添加新场站，添加到stationList
    const newStation = {
      id: 'ST' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + (stationList.value.length + 1).toString().padStart(3, '0'),
      name: stationForm.value.name,
      type: stationForm.value.type,
      code: stationForm.value.code,
      region: stationForm.value.region,
      status: 'running',
      address: stationForm.value.address,
      commissionDate: stationForm.value.commissionDate,
      totalCapacity: stationForm.value.totalCapacity,
      contact: stationForm.value.contact,
      phone: stationForm.value.phone
    }
    stationList.value.push(newStation)
  }
  
  ElMessage.success('场站保存成功')
  stationDialogVisible.value = false
}

const handleBatchSubmit = () => {
  ElMessage.success('批量操作成功')
  batchOperationDialogVisible.value = false
}

const handleDownloadTemplate = () => {
  ElMessage.success('模板下载成功')
}

const handleImportConfirm = () => {
  ElMessage.success('场站导入成功')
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
    case 'wind': return 'primary'
    case 'solar': return 'warning'
    case 'storage': return 'success'
    case 'other': return 'info'
    default: return 'info'
  }
}

const getTypeText = (type) => {
  switch (type) {
    case 'wind': return '风电场'
    case 'solar': return '光伏电站'
    case 'storage': return '储能电站'
    case 'other': return '其他'
    default: return '未知'
  }
}

const getStatusType = (status) => {
  switch (status) {
    case 'running': return 'success'
    case 'building': return 'warning'
    case 'stopped': return 'danger'
    default: return 'info'
  }
}

const getStatusText = (status) => {
  switch (status) {
    case 'running': return '运行中'
    case 'building': return '建设中'
    case 'stopped': return '停运'
    default: return '未知'
  }
}
</script>

<style scoped>
.station-container {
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

/* 场站列表区 */
.station-list-container {
  background-color: #0f172a;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.station-table {
  flex: 1;
  overflow: auto;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 场站详情区 */
.station-detail-container {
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

.station-detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #334155;
}

.station-detail-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #e2e8f0;
  margin: 0;
}

.station-detail-content {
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

.equipment-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.stat-item {
  background-color: #1e293b;
  border-radius: 4px;
  padding: 10px;
  border: 1px solid #334155;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-label {
  font-size: 12px;
  color: #94a3b8;
}

.stat-value {
  font-size: 16px;
  font-weight: 500;
  color: #38bdf8;
}

.map-container {
  width: 100%;
  height: 200px;
  background-color: #1e293b;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #334155;
}

.map-placeholder {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #94a3b8;
}

.map-placeholder el-icon {
  font-size: 20px;
  animation: spin 2s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.station-detail-footer {
  padding: 20px;
  border-top: 1px solid #334155;
  display: flex;
  gap: 10px;
  justify-content: flex-end;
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
  
  .station-detail-container {
    width: 100%;
  }
}
</style>