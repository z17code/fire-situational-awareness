import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/overview'
  },
  {
    path: '/overview',
    name: 'Overview',
    component: () => import('../views/Overview.vue'),
    meta: { title: '态势总览' }
  },
  {
    path: '/monitoring',
    name: 'Monitoring',
    component: () => import('../views/Monitoring.vue'),
    meta: { title: '消防监测' }
  },
  {
    path: '/alarm',
    name: 'Alarm',
    component: () => import('../views/Alarm.vue'),
    meta: { title: '火灾告警' }
  },
  {
    path: '/task',
    name: 'Task',
    component: () => import('../views/Task.vue'),
    meta: { title: '消防任务' }
  },
  {
    path: '/drone',
    name: 'Drone',
    component: () => import('../views/Drone.vue'),
    meta: { title: '消防无人机' }
  },
  {
    path: '/device',
    name: 'Device',
    component: () => import('../views/Device.vue'),
    meta: { title: '设备管理' }
  },
  {
    path: '/station',
    name: 'Station',
    component: () => import('../views/Station.vue'),
    meta: { title: '场站管理' }
  },
  {
    path: '/system',
    name: 'System',
    component: () => import('../views/System.vue'),
    meta: { title: '系统管理' }
  },
  {
    path: '/dji',
    name: 'DJI',
    component: () => import('../views/DJI.vue'),
    meta: { title: 'DJI调测' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫，设置页面标题
router.beforeEach((to, from, next) => {
  document.title = to.meta.title ? `${to.meta.title} - 新能源火灾态势感知与主动消防系统` : '新能源火灾态势感知与主动消防系统'
  next()
})

// 导出路由实例
window.router = router
export default router