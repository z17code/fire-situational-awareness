<template>
  <div class="task-container">
    <div class="content-header">
      <h2>消防任务</h2>
      <div class="header-actions">
        <el-button type="primary" icon="Refresh" @click="handleRefresh">
          刷新任务
        </el-button>
        <el-button type="success" icon="Plus" @click="handleCreateTask">
          创建任务
        </el-button>
        <el-button type="info" icon="Upload" @click="handleBatchImport">
          批量导入任务
        </el-button>
        <el-button type="info" icon="Download" @click="handleBatchExport">
          批量导任务
        </el-button>
        <el-button type="info" icon="DataAnalysis" @click="handleStatistics">
          任务统计
        </el-button>
        <el-button type="warning" icon="Check" @click="handleBatchOperation">
          批量操作
        </el-button>
        <el-button type="info" icon="ArrowLeft" @click="handleBack">
          返回总览
        </el-button>
      </div>
    </div>

    <!-- 任务筛选区 -->
    <div class="filter-container">
      <el-form :inline="true" class="filter-form">
        <el-form-item label="任务类型">
          <el-select v-model="filterForm.type" placeholder="请选择" style="width: 180px;">
            <el-option label="所有类型" value="" />
            <el-option label="巡检任务" value="inspection" />
            <el-option label="隐患排查任务" value="hazard" />
            <el-option label="应急演练任务" value="drill" />
          </el-select>
        </el-form-item>
        <el-form-item label="任务状态">
          <el-select v-model="filterForm.status" placeholder="请选择" style="width: 180px;">
            <el-option label="所有状态" value="" />
            <el-option label="未下发" value="pending" />
            <el-option label="已下发" value="issued" />
            <el-option label="执行中" value="executing" />
            <el-option label="已完成" value="completed" />
            <el-option label="逾期" value="overdue" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item label="场站名称">
          <el-select v-model="filterForm.station" placeholder="请选择" style="width: 180px;">
            <el-option label="所有场站" value="" />
            <el-option label="华能XX风电场" value="wind" />
            <el-option label="华能XX光伏电站" value="solar" />
            <el-option label="华能XX储能电站" value="storage" />
          </el-select>
        </el-form-item>
        <el-form-item label="执行人员">
          <el-select v-model="filterForm.executor" placeholder="请选择" style="width: 180px;">
            <el-option label="所有人员" value="" />
            <el-option label="张三" value="zhangsan" />
            <el-option label="李四" value="lisi" />
            <el-option label="王五" value="wangwu" />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-date-picker v-model="filterForm.timeRange" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" style="width: 300px;" />
        </el-form-item>
        <el-form-item label="任务名称">
          <el-input v-model="filterForm.name" placeholder="请输入" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
      <div class="quick-filter">
        <el-button :type="myTasks ? 'primary' : 'info'" @click="toggleMyTasks">
          我的任务
        </el-button>
      </div>
    </div>

    <!-- 任务列表区 -->
    <div class="task-list-container">
      <el-table
        :data="taskList"
        style="width: 100%"
        class="task-table"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="任务ID" width="120" />
        <el-table-column prop="name" label="任务名称" />
        <el-table-column prop="type" label="任务类型" width="100">
          <template #default="scope">
            <el-tag :type="getTypeType(scope.row.type)">{{ getTypeText(scope.row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="station" label="场站名称" width="150" />
        <el-table-column prop="planTime" label="计划执行时间" width="200" />
        <el-table-column prop="actualTime" label="实际执行时间" width="200" />
        <el-table-column prop="executor" label="执行人员" />
        <el-table-column prop="progress" label="任务进度" width="150">
          <template #default="scope">
            <el-progress :percentage="scope.row.progress" :color="getProgressColor(scope.row.progress)" :status="getProgressStatus(scope.row.progress)" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250">
          <template #default="scope">
            <div class="task-actions">
              <el-button type="primary" size="small" round @click="handleView(scope.row)">
                查看
              </el-button>
              <el-button v-if="scope.row.status === 'pending'" type="success" size="small" round @click="handleEdit(scope.row)">
                编辑
              </el-button>
              <el-button v-if="scope.row.status === 'pending'" type="warning" size="small" round @click="handleIssue(scope.row)">
                下发
              </el-button>
              <el-button v-if="scope.row.status === 'issued'" type="info" size="small" round @click="handleCancel(scope.row)">
                取消
              </el-button>
              <el-button v-if="scope.row.status === 'issued' || scope.row.status === 'executing'" type="primary" size="small" round @click="handleExecute(scope.row)">
                执行
              </el-button>
              <el-button v-if="scope.row.status === 'pending' || scope.row.status === 'cancelled'" type="danger" size="small" round @click="handleDelete(scope.row)">
                删除
              </el-button>
            </div>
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

    <!-- 任务详情区 -->
    <div v-if="selectedTask" class="task-detail-container">
      <div class="task-detail-header">
        <h3>任务详情</h3>
        <el-button type="text" @click="selectedTask = null">关闭</el-button>
      </div>
      <div class="task-detail-content">
        <div class="detail-section">
          <h4>基础信息</h4>
          <el-form :model="selectedTask" label-width="120px" class="detail-form">
            <el-form-item label="任务ID">
              <span>{{ selectedTask.id }}</span>
            </el-form-item>
            <el-form-item label="任务名称">
              <span>{{ selectedTask.name }}</span>
            </el-form-item>
            <el-form-item label="任务类型">
              <el-tag :type="getTypeType(selectedTask.type)">{{ getTypeText(selectedTask.type) }}</el-tag>
            </el-form-item>
            <el-form-item label="场站名称">
              <span>{{ selectedTask.station }}</span>
            </el-form-item>
            <el-form-item label="计划执行时间">
              <span>{{ selectedTask.planTime }}</span>
            </el-form-item>
            <el-form-item label="实际执行时间">
              <span>{{ selectedTask.actualTime || '未执行' }}</span>
            </el-form-item>
            <el-form-item label="执行人员">
              <span>{{ selectedTask.executor }}</span>
            </el-form-item>
            <el-form-item label="任务状态">
              <el-tag :type="getStatusType(selectedTask.status)">{{ getStatusText(selectedTask.status) }}</el-tag>
            </el-form-item>
            <el-form-item label="创建人">
              <span>{{ selectedTask.creator }}</span>
            </el-form-item>
            <el-form-item label="创建时间">
              <span>{{ selectedTask.createTime }}</span>
            </el-form-item>
          </el-form>
        </div>
        <div class="detail-section">
          <h4>任务要求</h4>
          <div v-if="selectedTask" class="task-requirements">
            <p>{{ selectedTask.requirements }}</p>
          </div>
          <div v-else class="empty-state">
            <span>暂无任务要求信息</span>
          </div>
        </div>
        <div class="detail-section">
          <h4>执行记录</h4>
          <div v-if="selectedTask && selectedTask.executionRecords && selectedTask.executionRecords.length > 0" class="execution-records">
            <div v-for="(record, index) in selectedTask.executionRecords" :key="index" class="execution-record">
              <div class="record-header">
                <span class="record-time">{{ record.time }}</span>
                <span class="record-person">{{ record.person }}</span>
                <span class="record-progress">{{ record.progress }}%</span>
              </div>
              <div class="record-content">
                <p>{{ record.content }}</p>
                <div v-if="record.attachments && record.attachments.length > 0" class="record-attachments">
                  <h5>附件：</h5>
                  <div class="attachments-list">
                    <el-button v-for="(attachment, idx) in record.attachments" :key="idx" type="text" size="small">
                      {{ attachment.name }}
                    </el-button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div v-else class="no-records">
            暂无执行记录
          </div>
        </div>
        <div class="detail-section">
          <h4>附件</h4>
          <div v-if="selectedTask && selectedTask.attachments && selectedTask.attachments.length > 0" class="attachments-list">
            <el-button v-for="(attachment, index) in selectedTask.attachments" :key="index" type="text">
              {{ attachment.name }}
            </el-button>
          </div>
          <div v-else class="no-records">
            暂无附件
          </div>
        </div>
      </div>
      <div class="task-detail-footer" v-if="selectedTask">
        <el-button v-if="selectedTask.status === 'issued' || selectedTask.status === 'executing'" type="primary" @click="handleExecute(selectedTask)">
          执行任务
        </el-button>
        <el-button type="info" @click="handleExportDetail(selectedTask)">
          导出详情
        </el-button>
      </div>
    </div>

    <!-- 创建/编辑任务弹窗 -->
    <el-dialog
      v-model="taskDialogVisible"
      :title="dialogTitle"
      width="600px"
    >
      <el-form :model="taskForm" label-width="100px">
        <el-form-item label="任务名称" required>
          <el-input v-model="taskForm.name" placeholder="请输入任务名称" />
        </el-form-item>
        <el-form-item label="任务类型" required>
          <el-select v-model="taskForm.type" placeholder="请选择">
            <el-option label="巡检任务" value="inspection" />
            <el-option label="隐患排查任务" value="hazard" />
            <el-option label="应急演练任务" value="drill" />
          </el-select>
        </el-form-item>
        <el-form-item label="场站名称" required>
          <el-select v-model="taskForm.station" placeholder="请选择">
            <el-option label="华能XX风电场" value="华能XX风电场" />
            <el-option label="华能XX光伏电站" value="华能XX光伏电站" />
            <el-option label="华能XX储能电站" value="华能XX储能电站" />
          </el-select>
        </el-form-item>
        <el-form-item label="计划执行时间" required>
          <el-date-picker v-model="taskForm.planTime" type="daterange" range-separator="至" start-placeholder="开始时间" end-placeholder="结束时间" />
        </el-form-item>
        <el-form-item label="执行人员" required>
          <el-select v-model="taskForm.executor" placeholder="请选择" multiple>
            <el-option label="张三" value="张三" />
            <el-option label="李四" value="李四" />
            <el-option label="王五" value="王五" />
          </el-select>
        </el-form-item>
        <el-form-item label="任务要求" required>
          <el-input v-model="taskForm.requirements" type="textarea" rows="4" placeholder="请详细填写任务内容、执行标准、注意事项" />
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
                支持上传任务相关附件
              </div>
            </template>
          </el-upload>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="taskForm.remark" type="textarea" rows="2" placeholder="请填写备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="taskDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSaveTask">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 任务执行弹窗 -->
    <el-dialog
      v-model="executeDialogVisible"
      title="任务执行"
      width="600px"
    >
      <el-form :model="executeForm" label-width="100px">
        <el-form-item label="执行人员">
          <span>{{ executeForm.person }}</span>
        </el-form-item>
        <el-form-item label="执行开始时间" required>
          <el-date-picker v-model="executeForm.startTime" type="datetime" placeholder="选择时间" />
        </el-form-item>
        <el-form-item label="执行进度" required>
          <el-select v-model="executeForm.progress" placeholder="请选择">
            <el-option label="0%" value="0" />
            <el-option label="25%" value="25" />
            <el-option label="50%" value="50" />
            <el-option label="75%" value="75" />
            <el-option label="100%" value="100" />
          </el-select>
        </el-form-item>
        <el-form-item label="完成内容" required>
          <el-input v-model="executeForm.content" type="textarea" rows="4" placeholder="请填写已完成的任务内容" />
        </el-form-item>
        <el-form-item label="异常情况">
          <el-checkbox v-model="executeForm.hasException">存在异常</el-checkbox>
          <div v-if="executeForm.hasException" class="exception-details">
            <el-form-item label="异常描述">
              <el-input v-model="executeForm.exceptionDesc" type="textarea" rows="2" placeholder="请填写异常描述" />
            </el-form-item>
            <el-form-item label="异常等级">
              <el-select v-model="executeForm.exceptionLevel" placeholder="请选择">
                <el-option label="一般" value="normal" />
                <el-option label="重要" value="important" />
                <el-option label="紧急" value="emergency" />
              </el-select>
            </el-form-item>
            <el-form-item label="关联设备">
              <el-select v-model="executeForm.exceptionDevice" placeholder="请选择">
                <el-option label="摄像头001" value="camera001" />
                <el-option label="温度传感器001" value="temp001" />
                <el-option label="烟雾传感器001" value="smoke001" />
              </el-select>
            </el-form-item>
          </div>
        </el-form-item>
        <el-form-item label="附件上传" required>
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
                至少上传1张附件作为任务执行的依据
              </div>
            </template>
          </el-upload>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="executeForm.remark" type="textarea" rows="2" placeholder="请填写执行过程中的额外说明" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="executeDialogVisible = false">取消</el-button>
          <el-button type="info" @click="handleSaveProgress">保存进度</el-button>
          <el-button v-if="executeForm.progress == 100" type="success" @click="handleSubmitComplete">提交完成</el-button>
          <el-button type="warning" @click="handlePauseExecution">暂停执行</el-button>
          <el-button type="danger" @click="handleCancelExecution">取消执行</el-button>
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
            <el-option label="下发任务" value="issue" />
            <el-option label="取消下发" value="cancel" />
            <el-option label="删除任务" value="delete" />
            <el-option label="导任务" value="export" />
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
      title="批量导入任务"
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
const selectedTask = ref(null)
const taskDialogVisible = ref(false)
const executeDialogVisible = ref(false)
const batchOperationDialogVisible = ref(false)
const importDialogVisible = ref(false)
const selectedRows = ref([])
const myTasks = ref(false)
const dialogTitle = ref('创建任务')

// 筛选表单
const filterForm = ref({
  type: '',
  status: '',
  station: '',
  executor: '',
  timeRange: [],
  name: ''
})

// 分页数据
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(50)

// 任务表单
const taskForm = ref({
  name: '',
  type: '',
  station: '',
  planTime: [],
  executor: [],
  requirements: '',
  remark: ''
})

// 执行表单
const executeForm = ref({
  person: '张三',
  startTime: new Date(),
  progress: '0',
  content: '',
  hasException: false,
  exceptionDesc: '',
  exceptionLevel: '',
  exceptionDevice: '',
  remark: ''
})

// 批量操作表单
const batchOperationForm = ref({
  type: '',
  reason: ''
})

// 原始模拟数据
const originalTaskList = [
  {
    id: 'TS20260418001',
    name: 'XX风电场摄像头巡检任务',
    type: 'inspection',
    station: '华能XX风电场',
    planTime: '2026-04-18 09:00-11:00',
    actualTime: '',
    executor: '张三',
    progress: 0,
    status: 'pending',
    creator: '系统管理员',
    createTime: '2026-04-17 16:00:00'
  },
  {
    id: 'TS20260418002',
    name: 'XX光伏电站隐患排查任务',
    type: 'hazard',
    station: '华能XX光伏电站',
    planTime: '2026-04-18 10:00-12:00',
    actualTime: '',
    executor: '李四',
    progress: 0,
    status: 'issued',
    creator: '系统管理员',
    createTime: '2026-04-17 16:30:00'
  },
  {
    id: 'TS20260418003',
    name: 'XX储能电站应急演练任务',
    type: 'drill',
    station: '华能XX储能电站',
    planTime: '2026-04-18 14:00-16:00',
    actualTime: '',
    executor: '王五',
    progress: 0,
    status: 'pending',
    creator: '系统管理员',
    createTime: '2026-04-17 17:00:00'
  },
  {
    id: 'TS20260417001',
    name: 'XX风电场传感器巡检任务',
    type: 'inspection',
    station: '华能XX风电场',
    planTime: '2026-04-17 09:00-11:00',
    actualTime: '2026-04-17 09:05-10:45',
    executor: '张三',
    progress: 100,
    status: 'completed',
    creator: '系统管理员',
    createTime: '2026-04-16 16:00:00'
  }
]

// 用于显示的任务列表
const taskList = ref([...originalTaskList])

// 方法
const handleRefresh = () => {
  ElMessage.success('任务数据刷新成功')
}

const handleCreateTask = () => {
  dialogTitle.value = '创建任务'
  selectedTask.value = null
  taskForm.value = {
    name: '',
    type: '',
    station: '',
    planTime: [],
    executor: [],
    requirements: '',
    remark: ''
  }
  taskDialogVisible.value = true
}

const handleBatchImport = () => {
  importDialogVisible.value = true
}

const handleBatchExport = () => {
  ElMessage.success('任务数据导出成功')
}

const handleStatistics = () => {
  ElMessage.info('跳转到任务统计页面')
}

const handleBatchOperation = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请选择要批量操作的任务')
    return
  }
  batchOperationDialogVisible.value = true
}

const handleBack = () => {
  router.push('/overview')
}

const toggleMyTasks = () => {
  myTasks.value = !myTasks.value
  ElMessage.success(myTasks.value ? '已切换到我的任务' : '已切换到所有任务')
}

const handleSearch = () => {
  console.log('搜索参数:', filterForm.value)
  // 根据筛选条件过滤originalTaskList
  const filteredTasks = originalTaskList.filter(task => {
    // 任务类型过滤
    if (filterForm.value.type && task.type !== filterForm.value.type) {
      return false
    }
    // 任务状态过滤
    if (filterForm.value.status && task.status !== filterForm.value.status) {
      return false
    }
    // 场站名称过滤
    if (filterForm.value.station && task.station !== filterForm.value.station) {
      return false
    }
    // 执行人员过滤
    if (filterForm.value.executor && task.executor !== filterForm.value.executor) {
      return false
    }
    // 任务名称过滤
    if (filterForm.value.name && !task.name.includes(filterForm.value.name)) {
      return false
    }
    return true
  })
  
  // 模拟搜索效果，实际项目中这里应该调用API获取数据
  ElMessage.success('搜索成功，共找到 ' + filteredTasks.length + ' 条任务')
  
  // 将过滤后的数据赋值给taskList.value
  taskList.value = filteredTasks
}

const handleReset = () => {
  filterForm.value = {
    type: '',
    status: '',
    station: '',
    executor: '',
    timeRange: [],
    name: ''
  }
  // 重置为原始数据
  taskList.value = [...originalTaskList]
  ElMessage.info('筛选条件已重置')
}

const handleSelectionChange = (val) => {
  selectedRows.value = val
}

const handleView = (row) => {
  // 模拟任务详情数据
  selectedTask.value = {
    ...row,
    requirements: '巡检XX风电场所有中尺度摄像头，检查设备在线状态、监控画面清晰度、云台控制灵敏度，记录异常设备。',
    executionRecords: [
      {
        time: '2026-04-18 09:05:00',
        person: '张三',
        progress: 25,
        content: '已完成XX区域摄像头巡检，未发现异常',
        attachments: [
          { name: '巡检照片1.jpg' },
          { name: '巡检照片2.jpg' }
        ]
      }
    ],
    attachments: [
      { name: '巡检路线图.pdf' },
      { name: '巡检清单.xlsx' }
    ]
  }
}

const handleEdit = (row) => {
  dialogTitle.value = '编辑任务'
  // 不需要设置selectedTask，因为编辑操作不需要显示详情面板
  taskForm.value = {
    ...row,
    planTime: row.planTime.split(' - '),
    executor: row.executor.split(','),
    requirements: '巡检XX风电场所有中尺度摄像头，检查设备在线状态、监控画面清晰度、云台控制灵敏度，记录异常设备。',
    remark: ''
  }
  taskDialogVisible.value = true
}

const handleIssue = (row) => {
  ElMessage.success('任务已下发')
  // 更新taskList中的状态
  const index = taskList.value.findIndex(item => item.id === row.id)
  if (index !== -1) {
    taskList.value[index].status = 'issued'
  }
}

const handleCancel = (row) => {
  ElMessage.success('任务已取消')
  // 更新taskList中的状态
  const index = taskList.value.findIndex(item => item.id === row.id)
  if (index !== -1) {
    taskList.value[index].status = 'cancelled'
  }
}

const handleExecute = (task) => {
  selectedTask.value = task
  executeForm.value = {
    person: '张三',
    startTime: new Date(),
    progress: '0',
    content: '',
    hasException: false,
    exceptionDesc: '',
    exceptionLevel: '',
    exceptionDevice: '',
    remark: ''
  }
  executeDialogVisible.value = true
  // 更新taskList中的状态为执行中
  const index = taskList.value.findIndex(item => item.id === task.id)
  if (index !== -1) {
    taskList.value[index].status = 'executing'
  }
}

const handleDelete = (row) => {
  ElMessage.success('任务已删除')
  // 从taskList中删除该任务
  const index = taskList.value.findIndex(item => item.id === row.id)
  if (index !== -1) {
    taskList.value.splice(index, 1)
  }
}

const handleSaveTask = () => {
  // 如果是编辑现有任务，更新taskList
  if (taskForm.value.id) {
    const index = taskList.value.findIndex(item => item.id === taskForm.value.id)
    if (index !== -1) {
      taskList.value[index] = {
        ...taskList.value[index],
        name: taskForm.value.name,
        type: taskForm.value.type,
        station: taskForm.value.station,
        planTime: taskForm.value.planTime.join(' - '),
        executor: taskForm.value.executor.join(',')
      }
    }
  } else {
    // 如果是添加新任务，添加到任务列表
    const newTask = {
      id: 'TS' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + (taskList.value.length + 1).toString().padStart(3, '0'),
      name: taskForm.value.name,
      type: taskForm.value.type,
      station: taskForm.value.station,
      planTime: taskForm.value.planTime.join(' - '),
      actualTime: '',
      executor: taskForm.value.executor.join(','),
      progress: 0,
      status: 'pending',
      creator: '系统管理员',
      createTime: new Date().toLocaleString('zh-CN')
    }
    
    // 添加到任务列表
    taskList.value.unshift(newTask)
  }
  
  ElMessage.success('任务保存成功')
  taskDialogVisible.value = false
}

const handleSaveProgress = () => {
  ElMessage.success('进度已保存')
}

const handleSubmitComplete = () => {
  ElMessage.success('任务已完成')
  executeDialogVisible.value = false
  if (selectedTask.value) {
    selectedTask.value.status = 'completed'
    selectedTask.value.progress = 100
    // 更新taskList中的状态和进度
    const index = taskList.value.findIndex(item => item.id === selectedTask.value.id)
    if (index !== -1) {
      taskList.value[index].status = 'completed'
      taskList.value[index].progress = 100
    }
  }
}

const handlePauseExecution = () => {
  ElMessage.success('任务已暂停')
}

const handleCancelExecution = () => {
  ElMessage.success('任务执行已取消')
  executeDialogVisible.value = false
}

const handleExportDetail = (task) => {
  ElMessage.success('详情导出成功')
}

const handleBatchSubmit = () => {
  ElMessage.success('批量操作成功')
  batchOperationDialogVisible.value = false
}

const handleDownloadTemplate = () => {
  ElMessage.success('模板下载成功')
}

const handleImportConfirm = () => {
  ElMessage.success('任务导入成功')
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
    case 'inspection': return 'info'
    case 'hazard': return 'warning'
    case 'drill': return 'success'
    default: return 'info'
  }
}

const getTypeText = (type) => {
  switch (type) {
    case 'inspection': return '巡检任务'
    case 'hazard': return '隐患排查任务'
    case 'drill': return '应急演练任务'
    default: return '未知任务'
  }
}

const getStatusType = (status) => {
  switch (status) {
    case 'pending': return 'info'
    case 'issued': return 'warning'
    case 'executing': return 'primary'
    case 'completed': return 'success'
    case 'overdue': return 'danger'
    case 'cancelled': return 'info'
    default: return 'info'
  }
}

const getStatusText = (status) => {
  switch (status) {
    case 'pending': return '未下发'
    case 'issued': return '已下发'
    case 'executing': return '执行中'
    case 'completed': return '已完成'
    case 'overdue': return '逾期'
    case 'cancelled': return '已取消'
    default: return '未知状态'
  }
}

const getProgressColor = (progress) => {
  if (progress === 100) return '#10b981'
  if (progress >= 75) return '#38bdf8'
  if (progress >= 50) return '#f59e0b'
  return '#64748b'
}

const getProgressStatus = (progress) => {
  return progress === 100 ? 'success' : ''
}
</script>

<style scoped>
.task-container {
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
  margin-bottom: 15px;
}

.quick-filter {
  display: flex;
  gap: 10px;
  padding-top: 10px;
  border-top: 1px solid #334155;
}

/* 任务列表区 */
.task-list-container {
  background-color: #0f172a;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

/* 操作按钮样式 */
.task-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
}

.task-actions .el-button {
  transition: all 0.3s ease;
  font-size: 12px;
  padding: 6px 12px;
}

.task-actions .el-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.task-actions .el-button--primary:hover {
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.4);
}

.task-actions .el-button--success:hover {
  box-shadow: 0 2px 8px rgba(103, 194, 58, 0.4);
}

.task-actions .el-button--warning:hover {
  box-shadow: 0 2px 8px rgba(230, 162, 60, 0.4);
}

.task-actions .el-button--danger:hover {
  box-shadow: 0 2px 8px rgba(245, 34, 45, 0.4);
}

.task-actions .el-button--info:hover {
  box-shadow: 0 2px 8px rgba(144, 147, 153, 0.4);
}

.task-table {
  flex: 1;
  overflow: auto;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 任务详情区 */
.task-detail-container {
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

.task-detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #334155;
}

.task-detail-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #e2e8f0;
  margin: 0;
}

.task-detail-content {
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

.task-requirements {
  background-color: #1e293b;
  border-radius: 4px;
  padding: 15px;
  border: 1px solid #334155;
  color: #e2e8f0;
  line-height: 1.4;
}

.execution-records {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.execution-record {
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

.record-progress {
  font-size: 12px;
  color: #10b981;
}

.record-content {
  font-size: 13px;
  color: #e2e8f0;
  line-height: 1.4;
}

.record-attachments {
  margin-top: 10px;
}

.record-attachments h5 {
  font-size: 12px;
  font-weight: 500;
  color: #94a3b8;
  margin: 0 0 5px 0;
}

.attachments-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.no-records {
  color: #94a3b8;
  text-align: center;
  padding: 20px;
  background-color: #1e293b;
  border-radius: 4px;
  border: 1px solid #334155;
}

.task-detail-footer {
  padding: 20px;
  border-top: 1px solid #334155;
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

/* 异常详情 */
.exception-details {
  margin-top: 10px;
  padding: 15px;
  background-color: #1e293b;
  border-radius: 4px;
  border: 1px solid #334155;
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
  
  .task-detail-container {
    width: 100%;
  }
}
</style>