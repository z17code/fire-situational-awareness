<template>
  <div class="alarm-container">
    <div class="content-header">
      <h2>火灾告警</h2>
      <div class="header-actions">
        <el-button type="primary" icon="Refresh" @click="handleRefresh">
          刷新告警
        </el-button>
        <el-dropdown>
          <el-button type="info" icon="CollectionTag">
            告警分级 <el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="filterByLevel('all')">所有等级</el-dropdown-item>
              <el-dropdown-item @click="filterByLevel('emergency')">紧急告警</el-dropdown-item>
              <el-dropdown-item @click="filterByLevel('important')">重要告警</el-dropdown-item>
              <el-dropdown-item @click="filterByLevel('normal')">一般告警</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <el-button type="info" icon="Download" @click="handleExport">
          告警导出
        </el-button>
        <el-button type="info" icon="DataAnalysis" @click="handleStatistics">
          告警统计
        </el-button>
        <el-button type="warning" icon="Check" @click="handleBatchDispose">
          批量处置
        </el-button>
        <el-button type="danger" icon="Link" @click="handleLinkageDispose">
          联动处置
        </el-button>
        <el-button type="info" icon="ArrowLeft" @click="handleBack">
          返回总览
        </el-button>
      </div>
    </div>

    <!-- 告警筛选区 -->
    <div class="filter-container">
      <el-form :inline="true" class="filter-form">
        <el-form-item label="告警等级">
          <el-select v-model="filterForm.level" placeholder="请选择" style="width: 180px;">
            <el-option label="所有等级" value="" />
            <el-option label="紧急" value="emergency" />
            <el-option label="重要" value="important" />
            <el-option label="一般" value="normal" />
          </el-select>
        </el-form-item>
        <el-form-item label="告警状态">
          <el-select v-model="filterForm.status" placeholder="请选择" style="width: 180px;">
            <el-option label="所有状态" value="" />
            <el-option label="未处置" value="pending" />
            <el-option label="已确认" value="confirmed" />
            <el-option label="已处置" value="disposed" />
            <el-option label="已忽略" value="ignored" />
            <el-option label="误报" value="falseAlarm" />
          </el-select>
        </el-form-item>
        <el-form-item label="告警类型">
          <el-select v-model="filterForm.type" placeholder="请选择" style="width: 180px;">
            <el-option label="所有类型" value="" />
            <el-option label="火焰告警" value="fire" />
            <el-option label="烟雾告警" value="smoke" />
            <el-option label="温度异常告警" value="temperature" />
            <el-option label="可燃气体异常告警" value="gas" />
            <el-option label="设备故障告警" value="deviceFault" />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-date-picker v-model="filterForm.timeRange" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" style="width: 300px;" />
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
        <el-form-item label="关联设备">
          <el-input v-model="filterForm.device" placeholder="请输入" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 告警列表区 -->
    <div class="alarm-list-container">
      <div class="alarm-list-header">
        <span>未处置告警 <el-badge :value="pendingAlarmCount" type="danger" /></span>
        <span>其中紧急告警 <el-badge :value="emergencyAlarmCount" type="danger" /></span>
      </div>
      <el-table
        :data="alarmList"
        style="width: 100%"
        class="alarm-table"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="告警ID" width="120" />
        <el-table-column prop="level" label="告警等级" width="100">
          <template #default="scope">
            <el-tag :type="getLevelType(scope.row.level)">{{ getLevelText(scope.row.level) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="type" label="告警类型" width="120">
          <template #default="scope">
            <div class="alarm-type">
              <el-icon :class="getTypeIcon(scope.row.type)"></el-icon>
              <span>{{ getTypeText(scope.row.type) }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="location" label="告警位置" />
        <el-table-column prop="device" label="关联设备" />
        <el-table-column prop="time" label="告警时间" width="180" />
        <el-table-column prop="status" label="告警状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">{{ getStatusText(scope.row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleView(scope.row)">
              查看
            </el-button>
            <el-button v-if="scope.row.status === 'pending'" type="success" size="small" @click="handleConfirm(scope.row)">
              确认
            </el-button>
            <el-button v-if="scope.row.status === 'confirmed'" type="warning" size="small" @click="handleDispose(scope.row)">
              处置
            </el-button>
            <el-button v-if="scope.row.status === 'pending'" type="info" size="small" @click="handleIgnore(scope.row)">
              忽略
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

    <!-- 告警详情区 -->
    <div v-if="selectedAlarm" class="alarm-detail-container">
      <div class="alarm-detail-header">
        <h3>告警详情</h3>
        <el-button type="text" @click="selectedAlarm = null">关闭</el-button>
      </div>
      <div class="alarm-detail-content">
        <div class="detail-section">
          <h4>基础信息</h4>
          <el-form :model="selectedAlarm" label-width="120px" class="detail-form">
            <el-form-item label="告警ID">
              <span>{{ selectedAlarm.id }}</span>
            </el-form-item>
            <el-form-item label="告警等级">
              <el-tag :type="getLevelType(selectedAlarm.level)">{{ getLevelText(selectedAlarm.level) }}</el-tag>
            </el-form-item>
            <el-form-item label="告警类型">
              <span>{{ getTypeText(selectedAlarm.type) }}</span>
            </el-form-item>
            <el-form-item label="告警位置">
              <span>{{ selectedAlarm.location }}</span>
            </el-form-item>
            <el-form-item label="关联设备">
              <span>{{ selectedAlarm.device }}</span>
            </el-form-item>
            <el-form-item label="告警时间">
              <span>{{ selectedAlarm.time }}</span>
            </el-form-item>
            <el-form-item label="告警状态">
              <el-tag :type="getStatusType(selectedAlarm.status)">{{ getStatusText(selectedAlarm.status) }}</el-tag>
            </el-form-item>
            <el-form-item label="推送时间">
              <span>{{ selectedAlarm.pushTime }}</span>
            </el-form-item>
          </el-form>
        </div>
        <div class="detail-section">
          <h4>告警证据</h4>
          <div class="evidence-list">
            <div class="evidence-item">
              <h5>监控截图</h5>
              <div class="evidence-image">
                <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fire%20alarm%20screenshot%20with%20flame%20detection&image_size=square" alt="监控截图" />
              </div>
            </div>
            <div class="evidence-item">
              <h5>传感器数据</h5>
              <div class="evidence-chart">
                <div class="chart-placeholder">
                  <el-icon class="is-loading"><Loading /></el-icon>
                  <span>数据曲线加载中...</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="detail-section">
          <h4>设备信息</h4>
          <el-form :model="selectedAlarm.deviceInfo" label-width="120px" class="detail-form">
            <el-form-item label="设备名称">
              <span>{{ selectedAlarm.deviceInfo.name }}</span>
            </el-form-item>
            <el-form-item label="设备类型">
              <span>{{ selectedAlarm.deviceInfo.type }}</span>
            </el-form-item>
            <el-form-item label="设备状态">
              <span>{{ selectedAlarm.deviceInfo.status }}</span>
            </el-form-item>
            <el-form-item label="安装位置">
              <span>{{ selectedAlarm.deviceInfo.location }}</span>
            </el-form-item>
            <el-form-item label="负责人">
              <span>{{ selectedAlarm.deviceInfo.responsible }}</span>
            </el-form-item>
          </el-form>
        </div>
        <div class="detail-section">
          <h4>处置记录</h4>
          <div v-if="selectedAlarm.disposeRecords.length > 0" class="dispose-records">
            <div v-for="(record, index) in selectedAlarm.disposeRecords" :key="index" class="dispose-record">
              <div class="record-header">
                <span class="record-time">{{ record.time }}</span>
                <span class="record-person">{{ record.person }}</span>
              </div>
              <div class="record-content">
                <p>{{ record.content }}</p>
                <p class="record-result">处置结果：{{ record.result }}</p>
              </div>
            </div>
          </div>
          <div v-else class="no-records">
            暂无处置记录
          </div>
        </div>
      </div>
      <div class="alarm-detail-footer">
        <el-button v-if="selectedAlarm.status === 'pending'" type="success" @click="handleConfirm(selectedAlarm)">
          确认告警
        </el-button>
        <el-button v-if="selectedAlarm.status === 'confirmed'" type="warning" @click="handleDispose(selectedAlarm)">
          处置告警
        </el-button>
        <el-button type="info" @click="handleExportDetail(selectedAlarm)">
          导出详情
        </el-button>
      </div>
    </div>

    <!-- 告警处置表单 -->
    <el-dialog
      v-model="disposeDialogVisible"
      title="告警处置"
      width="600px"
    >
      <el-form :model="disposeForm" label-width="100px">
        <el-form-item label="处置人员" required>
          <el-select v-model="disposeForm.person" placeholder="请选择">
            <el-option label="张三" value="张三" />
            <el-option label="李四" value="李四" />
            <el-option label="王五" value="王五" />
          </el-select>
        </el-form-item>
        <el-form-item label="处置时间" required>
          <el-date-picker v-model="disposeForm.time" type="datetime" placeholder="选择时间" />
        </el-form-item>
        <el-form-item label="处置类型" required>
          <el-select v-model="disposeForm.type" placeholder="请选择" @change="handleDisposeTypeChange">
            <el-option label="火情处置" value="fire" />
            <el-option label="设备检修" value="device" />
            <el-option label="误报处理" value="falseAlarm" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="disposeForm.type === 'fire'" label="处置措施" required>
          <el-input v-model="disposeForm.measures" type="textarea" rows="3" placeholder="请填写处置措施" />
        </el-form-item>
        <el-form-item v-if="disposeForm.type === 'fire'" label="处置结果" required>
          <el-input v-model="disposeForm.result" type="textarea" rows="2" placeholder="请填写处置结果" />
        </el-form-item>
        <el-form-item v-if="disposeForm.type === 'fire'" label="整改建议">
          <el-input v-model="disposeForm.suggestion" type="textarea" rows="2" placeholder="请填写整改建议" />
        </el-form-item>
        <el-form-item v-if="disposeForm.type === 'device'" label="检修内容" required>
          <el-input v-model="disposeForm.repairContent" type="textarea" rows="3" placeholder="请填写检修内容" />
        </el-form-item>
        <el-form-item v-if="disposeForm.type === 'device'" label="检修结果" required>
          <el-input v-model="disposeForm.repairResult" type="textarea" rows="2" placeholder="请填写检修结果" />
        </el-form-item>
        <el-form-item v-if="disposeForm.type === 'falseAlarm'" label="误报原因" required>
          <el-input v-model="disposeForm.falseAlarmReason" type="textarea" rows="2" placeholder="请填写误报原因" />
        </el-form-item>
        <el-form-item v-if="disposeForm.type === 'falseAlarm'" label="处理措施" required>
          <el-input v-model="disposeForm.falseAlarmMeasure" type="textarea" rows="2" placeholder="请填写处理措施" />
        </el-form-item>
        <el-form-item label="处置内容" required>
          <el-input v-model="disposeForm.content" type="textarea" rows="4" placeholder="请详细填写处置过程" />
        </el-form-item>
        <el-form-item label="处置结果" required>
          <el-select v-model="disposeForm.finalResult" placeholder="请选择">
            <el-option label="处置完成" value="completed" />
            <el-option label="处置中" value="processing" />
            <el-option label="处置失败" value="failed" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="disposeForm.finalResult === 'failed'" label="失败原因">
          <el-input v-model="disposeForm.failureReason" type="textarea" rows="2" placeholder="请填写失败原因" />
        </el-form-item>
        <el-form-item label="附件上传">
          <el-upload
            class="upload-demo"
            action="#"
            :show-file-list="true"
            :on-change="handleFileChange"
            :auto-upload="false"
          >
            <el-button type="primary">选择文件</el-button>
            <template #tip>
              <div class="el-upload__tip">
                支持上传处置现场的证明材料
              </div>
            </template>
          </el-upload>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="disposeForm.remark" type="textarea" rows="2" placeholder="请填写备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="disposeDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSaveDraft">保存草稿</el-button>
          <el-button type="success" @click="handleSubmitDispose">提交处置</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 批量处置弹窗 -->
    <el-dialog
      v-model="batchDisposeDialogVisible"
      title="批量处置"
      width="500px"
    >
      <el-form :model="batchDisposeForm" label-width="100px">
        <el-form-item label="处置类型" required>
          <el-select v-model="batchDisposeForm.type" placeholder="请选择">
            <el-option label="确认告警" value="confirm" />
            <el-option label="忽略告警" value="ignore" />
            <el-option label="标记已处置" value="dispose" />
          </el-select>
        </el-form-item>
        <el-form-item label="处置备注">
          <el-input v-model="batchDisposeForm.remark" type="textarea" rows="3" placeholder="请填写处置备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="batchDisposeDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleBatchSubmit">确认</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 联动处置弹窗 -->
    <el-dialog
      v-model="linkageDialogVisible"
      title="联动处置"
      width="500px"
    >
      <div class="linkage-options">
        <el-checkbox v-model="linkageOptions.drone">调度无人机</el-checkbox>
        <el-checkbox v-model="linkageOptions.task">生成处置任务</el-checkbox>
      </div>
      <div v-if="linkageOptions.drone" class="linkage-drone">
        <h4>无人机调度</h4>
        <el-select v-model="linkageForm.drone" placeholder="选择无人机">
          <el-option label="无人机001" value="drone001" />
          <el-option label="无人机002" value="drone002" />
        </el-select>
      </div>
      <div v-if="linkageOptions.task" class="linkage-task">
        <h4>任务信息</h4>
        <el-input v-model="linkageForm.taskName" placeholder="任务名称" />
        <el-select v-model="linkageForm.executor" placeholder="执行人员">
          <el-option label="张三" value="张三" />
          <el-option label="李四" value="李四" />
        </el-select>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="linkageDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleLinkageSubmit">确认</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { 
  Refresh, CollectionTag, ArrowDown, Download, 
  DataAnalysis, Check, Link, ArrowLeft, Loading, 
  Warning, HotWater, Monitor 
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
// 导入API服务
import * as alarmApi from '@/api/alarm'
// 模拟API调用，实际项目中会使用真实API
const useMockData = true

const router = useRouter()

// 响应式数据
const selectedAlarm = ref(null)
const disposeDialogVisible = ref(false)
const batchDisposeDialogVisible = ref(false)
const linkageDialogVisible = ref(false)
const selectedRows = ref([])

// 筛选表单
const filterForm = ref({
  level: '',
  status: 'pending',
  type: '',
  timeRange: [],
  area: '',
  device: ''
})

// 分页数据
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(50)

// 处置表单
const disposeForm = ref({
  person: '',
  time: new Date(),
  type: '',
  measures: '',
  result: '',
  suggestion: '',
  repairContent: '',
  repairResult: '',
  falseAlarmReason: '',
  falseAlarmMeasure: '',
  content: '',
  finalResult: '',
  failureReason: '',
  remark: ''
})

// 批量处置表单
const batchDisposeForm = ref({
  type: '',
  remark: ''
})

// 联动处置
const linkageOptions = ref({
  drone: false,
  task: false
})

const linkageForm = ref({
  drone: '',
  taskName: '',
  executor: ''
})

// 原始模拟数据
const originalAlarmList = [
  {
    id: 'AL20260418001',
    level: 'emergency',
    type: 'fire',
    location: '华能XX风电场光伏区A区3排',
    device: '摄像头003',
    time: '2026-04-18 08:50:32',
    status: 'pending',
    pushTime: '2026-04-18 08:50:35'
  },
  {
    id: 'AL20260418002',
    level: 'emergency',
    type: 'smoke',
    location: '华能XX光伏电站B区',
    device: '烟雾传感器012',
    time: '2026-04-18 08:30:15',
    status: 'pending',
    pushTime: '2026-04-18 08:30:18'
  },
  {
    id: 'AL20260418003',
    level: 'important',
    type: 'temperature',
    location: '华能XX储能电站C区',
    device: '温度传感器005',
    time: '2026-04-18 08:15:45',
    status: 'confirmed',
    pushTime: '2026-04-18 08:15:48'
  },
  {
    id: 'AL20260418004',
    level: 'normal',
    type: 'deviceFault',
    location: '华能XX风电场A区',
    device: '摄像头001',
    time: '2026-04-18 08:00:20',
    status: 'disposed',
    pushTime: '2026-04-18 08:00:23'
  }
]

// 用于显示的告警列表
const alarmList = ref([...originalAlarmList])

// 计算属性
const pendingAlarmCount = computed(() => alarmList.value.filter(item => item.status === 'pending').length)
const emergencyAlarmCount = computed(() => alarmList.value.filter(item => item.status === 'pending' && item.level === 'emergency').length)

// 方法
const handleRefresh = async () => {
  try {
    if (useMockData) {
      // 使用模拟数据
      alarmList.value = [...originalAlarmList]
      ElMessage.success('告警数据刷新成功')
    } else {
      // 调用真实API
      const response = await alarmApi.getAlarmList({
        page: currentPage.value,
        size: pageSize.value
      })
      alarmList.value = response.data.list
      total.value = response.data.total
      ElMessage.success('告警数据刷新成功')
    }
  } catch (error) {
    console.error('刷新失败:', error)
    ElMessage.error('刷新失败，请稍后重试')
  }
}

const filterByLevel = (level) => {
  filterForm.value.level = level === 'all' ? '' : level
  handleSearch()
}

const handleExport = () => {
  ElMessage.success('告警数据导出成功')
}

const handleStatistics = () => {
  ElMessage.info('跳转到告警统计页面')
}

const handleBatchDispose = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请选择要批量处置的告警')
    return
  }
  batchDisposeDialogVisible.value = true
}

const handleLinkageDispose = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请选择要联动处置的告警')
    return
  }
  linkageDialogVisible.value = true
}

const handleBack = () => {
  router.push('/overview')
}

const handleSearch = async () => {
  console.log('搜索参数:', filterForm.value)
  try {
    if (useMockData) {
      // 使用模拟数据
      const filteredAlarms = originalAlarmList.filter(alarm => {
        // 告警等级过滤
        if (filterForm.value.level && alarm.level !== filterForm.value.level) {
          return false
        }
        // 告警状态过滤
        if (filterForm.value.status && alarm.status !== filterForm.value.status) {
          return false
        }
        // 告警类型过滤
        if (filterForm.value.type && alarm.type !== filterForm.value.type) {
          return false
        }
        // 场站区域过滤
        if (filterForm.value.area && !alarm.location.toLowerCase().includes(filterForm.value.area.toLowerCase())) {
          return false
        }
        // 关联设备过滤
        if (filterForm.value.device && !alarm.device.toLowerCase().includes(filterForm.value.device.toLowerCase())) {
          return false
        }
        return true
      })
      
      ElMessage.success('搜索成功，共找到 ' + filteredAlarms.length + ' 条告警')
      
      // 将过滤后的数据赋值给alarmList.value
      alarmList.value = filteredAlarms
    } else {
      // 调用真实API
      const response = await alarmApi.getAlarmList({
        ...filterForm.value,
        page: currentPage.value,
        size: pageSize.value
      })
      alarmList.value = response.data.list
      total.value = response.data.total
      ElMessage.success('搜索成功，共找到 ' + response.data.total + ' 条告警')
    }
  } catch (error) {
    console.error('搜索失败:', error)
    ElMessage.error('搜索失败，请稍后重试')
  }
}

const handleReset = () => {
  filterForm.value = {
    level: '',
    status: 'pending',
    type: '',
    timeRange: [],
    area: '',
    device: ''
  }
  // 重置为原始数据
  alarmList.value = [...originalAlarmList]
  ElMessage.info('筛选条件已重置')
}

const handleSelectionChange = (val) => {
  selectedRows.value = val
}

const handleView = (row) => {
  // 模拟告警详情数据
  selectedAlarm.value = {
    ...row,
    deviceInfo: {
      name: row.device,
      type: '摄像头',
      status: '在线',
      location: row.location,
      responsible: '张三'
    },
    disposeRecords: [
      {
        time: '2026-04-18 09:00:00',
        person: '李四',
        content: '已确认告警，正在组织人员前往现场',
        result: '处置中'
      }
    ]
  }
}

const handleConfirm = (alarm) => {
  ElMessage.success('告警已确认')
  // 更新alarmList中的状态
  const index = alarmList.value.findIndex(item => item.id === alarm.id)
  if (index !== -1) {
    alarmList.value[index].status = 'confirmed'
  }
  // 打开告警详情，显示确认后的状态
  handleView(alarm)
}

const handleDispose = (alarm) => {
  selectedAlarm.value = alarm
  disposeDialogVisible.value = true
}

const handleIgnore = (alarm) => {
  ElMessage.success('告警已忽略')
  // 更新alarmList中的状态
  const index = alarmList.value.findIndex(item => item.id === alarm.id)
  if (index !== -1) {
    alarmList.value[index].status = 'ignored'
  }
}

const handleDisposeTypeChange = () => {
  // 重置相关字段
  disposeForm.value.measures = ''
  disposeForm.value.result = ''
  disposeForm.value.suggestion = ''
  disposeForm.value.repairContent = ''
  disposeForm.value.repairResult = ''
  disposeForm.value.falseAlarmReason = ''
  disposeForm.value.falseAlarmMeasure = ''
}

const handleSaveDraft = () => {
  ElMessage.success('草稿已保存')
}

const handleSubmitDispose = () => {
  ElMessage.success('处置已提交')
  disposeDialogVisible.value = false
  if (selectedAlarm.value) {
    selectedAlarm.value.status = 'disposed'
    // 更新alarmList中的状态
    const index = alarmList.value.findIndex(item => item.id === selectedAlarm.value.id)
    if (index !== -1) {
      alarmList.value[index].status = 'disposed'
    }
  }
}

const handleExportDetail = (alarm) => {
  ElMessage.success('详情导出成功')
}

const handleBatchSubmit = () => {
  ElMessage.success('批量处置成功')
  batchDisposeDialogVisible.value = false
}

const handleLinkageSubmit = () => {
  ElMessage.success('联动处置指令已下发')
  linkageDialogVisible.value = false
}

const handleSizeChange = (size) => {
  pageSize.value = size
}

const handleCurrentChange = (current) => {
  currentPage.value = current
}

const handleFileChange = (file) => {
  console.log('选择的文件:', file.raw)
}

// 辅助方法
const getLevelType = (level) => {
  switch (level) {
    case 'emergency': return 'danger'
    case 'important': return 'warning'
    case 'normal': return 'info'
    default: return 'info'
  }
}

const getLevelText = (level) => {
  switch (level) {
    case 'emergency': return '紧急'
    case 'important': return '重要'
    case 'normal': return '一般'
    default: return '未知'
  }
}

const getTypeIcon = (type) => {
  switch (type) {
    case 'fire': return 'Warning'
    case 'smoke': return 'Warning'
    case 'temperature': return 'HotWater'
    case 'gas': return 'Warning'
    case 'deviceFault': return 'Monitor'
    default: return 'Warning'
  }
}

const getTypeText = (type) => {
  switch (type) {
    case 'fire': return '火焰告警'
    case 'smoke': return '烟雾告警'
    case 'temperature': return '温度异常告警'
    case 'gas': return '可燃气体异常告警'
    case 'deviceFault': return '设备故障告警'
    default: return '未知告警'
  }
}

const getStatusType = (status) => {
  switch (status) {
    case 'pending': return 'info'
    case 'confirmed': return 'warning'
    case 'disposed': return 'success'
    case 'ignored': return 'info'
    case 'falseAlarm': return 'info'
    default: return 'info'
  }
}

const getStatusText = (status) => {
  switch (status) {
    case 'pending': return '未处置'
    case 'confirmed': return '已确认'
    case 'disposed': return '已处置'
    case 'ignored': return '已忽略'
    case 'falseAlarm': return '误报'
    default: return '未知'
  }
}
</script>

<style scoped>
.alarm-container {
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

/* 告警列表区 */
.alarm-list-container {
  background-color: #0f172a;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.alarm-list-header {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #334155;
}

.alarm-list-header span {
  font-size: 14px;
  color: #e2e8f0;
}

.alarm-table {
  flex: 1;
  overflow: auto;
}

.alarm-type {
  display: flex;
  align-items: center;
  gap: 5px;
}

.alarm-type el-icon {
  font-size: 14px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 告警详情区 */
.alarm-detail-container {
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

.alarm-detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #334155;
}

.alarm-detail-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #e2e8f0;
  margin: 0;
}

.alarm-detail-content {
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

.evidence-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.evidence-item h5 {
  font-size: 12px;
  font-weight: 500;
  color: #94a3b8;
  margin: 0 0 10px 0;
}

.evidence-image {
  width: 100%;
  height: 150px;
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid #334155;
}

.evidence-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.evidence-chart {
  width: 100%;
  height: 150px;
  background-color: #1e293b;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #334155;
}

.chart-placeholder {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #94a3b8;
}

.chart-placeholder el-icon {
  font-size: 20px;
  animation: spin 2s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.dispose-records {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.dispose-record {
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

.record-person {
  font-size: 12px;
  color: #38bdf8;
}

.record-content {
  font-size: 13px;
  color: #e2e8f0;
  line-height: 1.4;
}

.record-result {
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

.alarm-detail-footer {
  padding: 20px;
  border-top: 1px solid #334155;
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

/* 联动处置 */
.linkage-options {
  margin-bottom: 20px;
}

.linkage-options .el-checkbox {
  margin-bottom: 10px;
  display: block;
}

.linkage-drone,
.linkage-task {
  margin-top: 20px;
  padding: 15px;
  background-color: #1e293b;
  border-radius: 4px;
  border: 1px solid #334155;
}

.linkage-drone h4,
.linkage-task h4 {
  font-size: 14px;
  font-weight: 500;
  color: #e2e8f0;
  margin: 0 0 15px 0;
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
  
  .alarm-detail-container {
    width: 100%;
  }
}
</style>