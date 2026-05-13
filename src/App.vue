<template>
  <div class="app-container">
    <!-- 顶部导航栏 -->
    <header class="header">
      <div class="header-left">
        <div class="logo">
          <el-icon size="24"><Warning /></el-icon>
          <h1>华能西安热工院主动消防系统</h1>
        </div>
      </div>
      <div class="header-right">
        <el-dropdown class="user-dropdown">
          <span class="user-info">
            <el-avatar :size="32" :src="userAvatar"></el-avatar>
            <span class="user-name">系统管理员</span>
            <el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="handleProfile">个人中心</el-dropdown-item>
              <el-dropdown-item @click="handleSettings">系统设置</el-dropdown-item>
              <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <el-badge :value="notificationCount" class="notification-icon" @click="handleNotifications">
          <el-icon size="20"><Bell /></el-icon>
        </el-badge>
        <span class="current-time">{{ currentTime }}</span>
      </div>
    </header>

    <div class="main-content">
      <!-- 左侧侧边栏 -->
      <aside class="sidebar" :class="{ 'sidebar-collapsed': isSidebarCollapsed }">
        <div class="sidebar-header">
          <el-button type="text" class="collapse-btn" @click="toggleSidebar">
            <el-icon>{{ isSidebarCollapsed ? 'ArrowRight' : 'ArrowLeft' }}</el-icon>
          </el-button>
        </div>
        <el-menu
          :default-active="activeMenu"
          class="sidebar-menu"
          background-color="#0f172a"
          text-color="#94a3b8"
          active-text-color="#38bdf8"
          router
          :collapse="isSidebarCollapsed"
          :collapse-transition="false"
        >
          <el-menu-item index="/overview">
            <el-icon><PieChart /></el-icon>
            <span>态势总览</span>
          </el-menu-item>
          <el-menu-item index="/monitoring">
            <el-icon><View /></el-icon>
            <span>消防监测</span>
          </el-menu-item>
          <el-menu-item index="/alarm">
            <el-icon><Warning /></el-icon>
            <span>火灾告警</span>
          </el-menu-item>
          <el-menu-item index="/task">
            <el-icon><List /></el-icon>
            <span>消防任务</span>
          </el-menu-item>
          <el-menu-item index="/drone">
            <el-icon><TakeawayBox /></el-icon>
            <span>消防无人机</span>
          </el-menu-item>
          <el-menu-item index="/device">
            <el-icon><Monitor /></el-icon>
            <span>设备管理</span>
          </el-menu-item>
          <el-menu-item index="/station">
            <el-icon><OfficeBuilding /></el-icon>
            <span>场站管理</span>
          </el-menu-item>
          <el-menu-item index="/system">
            <el-icon><Setting /></el-icon>
            <span>系统管理</span>
          </el-menu-item>
          <el-menu-item index="/dji">
            <el-icon><Cpu /></el-icon>
            <span>DJI调测</span>
          </el-menu-item>
        </el-menu>
      </aside>

      <!-- 主内容区 -->
      <main class="content" :class="{ 'content-expanded': isSidebarCollapsed }">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Warning, Bell, ArrowDown, ArrowLeft, ArrowRight } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

// 响应式数据
const currentTime = ref('')
const notificationCount = ref(3)
const activeMenu = ref('/overview')
const isSidebarCollapsed = ref(false)
const userAvatar = ref('https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20user%20avatar%20icon&image_size=square')
const route = useRoute()
const router = useRouter()

// 计算属性
const formattedTime = computed(() => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  const seconds = String(now.getSeconds()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
})

// 方法
const updateCurrentTime = () => {
  currentTime.value = formattedTime.value
}

const toggleSidebar = () => {
  isSidebarCollapsed.value = !isSidebarCollapsed.value
}

const handleProfile = () => {
  ElMessage.info('个人中心功能开发中')
}

const handleSettings = () => {
  router.push('/system')
}

const handleLogout = () => {
  ElMessage.confirm('确定要退出登录吗？', '退出登录', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('已退出登录')
    // 实际项目中这里应该清除登录状态
  }).catch(() => {
    // 取消退出
  })
}

const handleNotifications = () => {
  ElMessage.info('通知中心功能开发中')
  notificationCount.value = 0
}

// 监听路由变化，更新激活的菜单项
watch(() => route.path, (newPath) => {
  activeMenu.value = newPath
})

// 生命周期
onMounted(() => {
  updateCurrentTime()
  setInterval(updateCurrentTime, 1000)
})
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Noto Sans SC', sans-serif;
  background-color: #0f172a;
  color: #e2e8f0;
}

.app-container {
  height: 100vh;
  background-color: #0f172a;
  color: #e2e8f0;
  display: flex;
  flex-direction: column;
  font-family: 'Noto Sans SC', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

/* 顶部导航栏 */
.header {
  height: 64px;
  background-color: #1e293b;
  border-bottom: 1px solid #334155;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  z-index: 100;
  border-radius: 0 0 8px 8px;
  margin: 0 16px 16px 16px;
  transition: all 0.3s ease;
}

.header-left .logo {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
  background-color: rgba(56, 189, 248, 0.1);
  border-radius: 8px;
  transition: all 0.3s ease;
}

.header-left .logo:hover {
  background-color: rgba(56, 189, 248, 0.2);
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(56, 189, 248, 0.2);
}

.header-left .logo el-icon {
  color: #38bdf8;
  font-size: 24px;
}

.header-left h1 {
  font-size: 18px;
  font-weight: 600;
  color: #e2e8f0;
  margin: 0;
  letter-spacing: 0.5px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.user-dropdown {
  cursor: pointer;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  color: #94a3b8;
  padding: 8px 16px;
  background-color: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  transition: all 0.3s ease;
  cursor: pointer;
}

.user-info:hover {
  background-color: rgba(255, 255, 255, 0.1);
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.user-name {
  color: #e2e8f0;
  font-weight: 500;
}

.current-time {
  font-size: 14px;
  color: #94a3b8;
  min-width: 180px;
  padding: 8px 16px;
  background-color: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
}

.notification-icon {
  cursor: pointer;
  transition: all 0.3s ease;
  padding: 8px;
  border-radius: 8px;
  background-color: rgba(255, 255, 255, 0.05);
}

.notification-icon:hover {
  color: #38bdf8;
  background-color: rgba(56, 189, 248, 0.1);
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(56, 189, 248, 0.2);
}

/* 主内容区 */
.main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
  background-color: #0f172a;
  border-radius: 8px;
  margin: 0 16px 16px 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

/* 左侧侧边栏 */
.sidebar {
  width: 200px;
  background-color: #1e293b;
  border-right: 1px solid #334155;
  overflow-y: auto;
  transition: all 0.3s;
  display: flex;
  flex-direction: column;
  border-radius: 8px;
  margin: 16px 0 16px 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.sidebar.sidebar-collapsed {
  width: 64px;
  border-radius: 8px;
  margin: 16px 0 16px 16px;
}

.sidebar-header {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 0 10px;
  border-bottom: 1px solid #334155;
}

.collapse-btn {
  color: #94a3b8;
  transition: all 0.3s;
}

.collapse-btn:hover {
  color: #38bdf8;
}

.sidebar-menu {
  border-right: none;
  flex: 1;
  overflow-y: auto;
}

.sidebar-menu .el-menu-item {
  height: 56px;
  line-height: 56px;
  font-size: 14px;
  margin: 4px 8px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.sidebar-menu .el-menu-item:hover {
  background-color: rgba(56, 189, 248, 0.1) !important;
  transform: translateX(4px);
}

.sidebar-menu .el-menu-item.is-active {
  background-color: rgba(56, 189, 248, 0.2) !important;
  border-right: 3px solid #38bdf8;
  font-weight: 500;
}

/* 右侧内容区 */
.content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  background-color: #1e293b;
  transition: all 0.3s;
  min-width: 0;
  border-radius: 8px;
  margin: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.content.content-expanded {
  padding-left: 30px;
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 滚动条样式 */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: #0f172a;
}

::-webkit-scrollbar-thumb {
  background: #334155;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #475569;
}

/* 消息提示样式 */
.el-message {
  min-width: 280px;
  background-color: rgba(15, 23, 42, 0.9);
  border-color: #334155;
  color: #e2e8f0;
}

.el-message--success {
  background-color: rgba(16, 185, 129, 0.1);
  border-color: #10b981;
}

.el-message--warning {
  background-color: rgba(245, 158, 11, 0.1);
  border-color: #f59e0b;
}

.el-message--error {
  background-color: rgba(239, 68, 68, 0.1);
  border-color: #ef4444;
}

/* 对话框样式 */
.el-dialog {
  --el-dialog-background-color: #0f172a;
  --el-dialog-border-color: #334155;
  --el-dialog-title-color: #e2e8f0;
}

.el-dialog .el-form-item__label {
  color: #94a3b8;
}

.el-dialog .el-input__wrapper,
.el-dialog .el-select {
  background-color: #1e293b;
  border-color: #334155;
}

.el-dialog .el-input__wrapper:hover,
.el-dialog .el-select:hover {
  border-color: #38bdf8;
}

.el-dialog .el-input__input,
.el-dialog .el-select__caret {
  color: #e2e8f0;
}

/* 表格样式 */
.el-table {
  --el-table-bg-color: #0f172a;
  --el-table-border-color: #334155;
  --el-table-text-color: #e2e8f0;
}

.el-table th {
  background-color: #1e293b !important;
  color: #94a3b8 !important;
  border-bottom: 1px solid #334155 !important;
  font-size: 14px;
  font-weight: 500;
}

.el-table tr {
  background-color: #0f172a !important;
  color: #e2e8f0 !important;
  border-bottom: 1px solid #334155 !important;
  transition: all 0.3s ease;
}

.el-table tr:hover {
  background-color: rgba(56, 189, 248, 0.1) !important;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(56, 189, 248, 0.1);
}

/* 分页控件样式 */
.el-pagination {
  --el-pagination-fill-color: #0f172a;
  --el-pagination-button-color: #94a3b8;
  --el-pagination-button-hover-color: #38bdf8;
  --el-pagination-button-active-color: #38bdf8;
}

/* 表单样式 */
.el-form-item__label {
  color: #94a3b8;
}

.el-input__wrapper,
.el-select {
  background-color: #1e293b;
  border-color: #334155;
}

.el-input__wrapper:hover,
.el-select:hover {
  border-color: #38bdf8;
}

.el-input__input,
.el-select__caret {
  color: #e2e8f0;
}

/* 按钮样式 */
.el-button--primary {
  --el-button-bg-color: #38bdf8;
  --el-button-border-color: #38bdf8;
  --el-button-hover-bg-color: #0ea5e9;
  --el-button-hover-border-color: #0ea5e9;
}

.el-button--success {
  --el-button-bg-color: #10b981;
  --el-button-border-color: #10b981;
  --el-button-hover-bg-color: #059669;
  --el-button-hover-border-color: #059669;
}

.el-button--warning {
  --el-button-bg-color: #f59e0b;
  --el-button-border-color: #f59e0b;
  --el-button-hover-bg-color: #d97706;
  --el-button-hover-border-color: #d97706;
}

.el-button--danger {
  --el-button-bg-color: #ef4444;
  --el-button-border-color: #ef4444;
  --el-button-hover-bg-color: #dc2626;
  --el-button-hover-border-color: #dc2626;
}

.el-button--info {
  --el-button-bg-color: #64748b;
  --el-button-border-color: #64748b;
  --el-button-hover-bg-color: #475569;
  --el-button-hover-border-color: #475569;
}
</style>