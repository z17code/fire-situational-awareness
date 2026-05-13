import service from './common'

// 获取设备列表
export const getDeviceList = (params) => {
  return service.get('/devices', { params })
}

// 获取设备详情
export const getDeviceDetail = (id) => {
  return service.get(`/devices/${id}`)
}

// 添加设备
export const addDevice = (data) => {
  return service.post('/devices', data)
}

// 更新设备
export const updateDevice = (id, data) => {
  return service.put(`/devices/${id}`, data)
}

// 删除设备
export const deleteDevice = (id) => {
  return service.delete(`/devices/${id}`)
}

// 批量操作设备
export const batchOperateDevices = (data) => {
  return service.post('/devices/batch', data)
}

// 导入设备
export const importDevices = (formData) => {
  return service.post('/devices/import', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 导出设备
export const exportDevices = (params) => {
  return service.get('/devices/export', {
    params,
    responseType: 'blob'
  })
}

// 获取设备统计
export const getDeviceStatistics = () => {
  return service.get('/devices/statistics')
}
