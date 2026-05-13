import service from './common'

// 获取告警列表
export const getAlarmList = (params) => {
  return service.get('/alarms', { params })
}

// 获取告警详情
export const getAlarmDetail = (id) => {
  return service.get(`/alarms/${id}`)
}

// 处理告警
export const handleAlarm = (id, data) => {
  return service.put(`/alarms/${id}/handle`, data)
}

// 批量处理告警
export const batchHandleAlarms = (data) => {
  return service.post('/alarms/batch/handle', data)
}

// 导出告警
export const exportAlarms = (params) => {
  return service.get('/alarms/export', {
    params,
    responseType: 'blob'
  })
}

// 获取告警统计
export const getAlarmStatistics = () => {
  return service.get('/alarms/statistics')
}
