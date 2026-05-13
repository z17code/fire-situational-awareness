import service from './common'

// 获取系统状态
export const getSystemStatus = () => {
  return service.get('/system/status')
}

// 获取系统配置
export const getSystemConfig = () => {
  return service.get('/system/config')
}

// 更新系统配置
export const updateSystemConfig = (data) => {
  return service.put('/system/config', data)
}

// 获取用户列表
export const getUserList = (params) => {
  return service.get('/users', { params })
}

// 创建用户
export const createUser = (data) => {
  return service.post('/users', data)
}

// 更新用户
export const updateUser = (id, data) => {
  return service.put(`/users/${id}`, data)
}

// 删除用户
export const deleteUser = (id) => {
  return service.delete(`/users/${id}`)
}

// 获取角色列表
export const getRoleList = () => {
  return service.get('/roles')
}

// 获取场站列表
export const getStationList = (params) => {
  return service.get('/stations', { params })
}

// 创建场站
export const createStation = (data) => {
  return service.post('/stations', data)
}

// 更新场站
export const updateStation = (id, data) => {
  return service.put(`/stations/${id}`, data)
}

// 删除场站
export const deleteStation = (id) => {
  return service.delete(`/stations/${id}`)
}
