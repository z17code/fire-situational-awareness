import service from './common'

// 获取任务列表
export const getTaskList = (params) => {
  return service.get('/tasks', { params })
}

// 获取任务详情
export const getTaskDetail = (id) => {
  return service.get(`/tasks/${id}`)
}

// 创建任务
export const createTask = (data) => {
  return service.post('/tasks', data)
}

// 更新任务
export const updateTask = (id, data) => {
  return service.put(`/tasks/${id}`, data)
}

// 删除任务
export const deleteTask = (id) => {
  return service.delete(`/tasks/${id}`)
}

// 批量操作任务
export const batchOperateTasks = (data) => {
  return service.post('/tasks/batch', data)
}

// 导入任务
export const importTasks = (formData) => {
  return service.post('/tasks/import', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 导出任务
export const exportTasks = (params) => {
  return service.get('/tasks/export', {
    params,
    responseType: 'blob'
  })
}

// 获取任务统计
export const getTaskStatistics = () => {
  return service.get('/tasks/statistics')
}
