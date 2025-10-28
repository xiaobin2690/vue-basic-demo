<template>
  <a-layout class="layout-container">
    <a-layout-header class="header">
      <div class="logo">
        <CoffeeOutlined />
        <span>财大美食</span>
      </div>
      <a-menu
        v-model:selectedKeys="selectedKeys"
        theme="dark"
        mode="horizontal"
        :style="{ lineHeight: '64px' }"
        @click="handleMenuClick"
      >
        <a-menu-item key="food-library">
          <template #icon><AppstoreOutlined /></template>
          食物库
        </a-menu-item>
        <a-menu-item key="food-wheel">
          <template #icon><CompassOutlined /></template>
          随机推荐
        </a-menu-item>
      </a-menu>
      <div class="header-right">
        <a-dropdown>
          <a-avatar :src="userStore.userInfo.avatar" style="cursor: pointer">
            <template #icon><UserOutlined /></template>
          </a-avatar>
          <template #overlay>
            <a-menu @click="handleUserMenuClick">
              <a-menu-divider />
              <a-menu-item key="logout">
                <LogoutOutlined />
                <span style="margin-left: 8px">退出登录</span>
              </a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
        <span class="username">{{ userStore.userInfo.username || '用户' }}</span>
      </div>
    </a-layout-header>
    
    <a-layout-content class="content">
      <div class="content-wrapper">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </a-layout-content>
    
    <a-layout-footer class="footer">
      解决你的吃饭难题 ©2025 Created by ZJR
    </a-layout-footer>
  </a-layout>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/store/modules/user'
import { 
  UserOutlined, 
  LogoutOutlined, 
  CoffeeOutlined,
  AppstoreOutlined,
  CompassOutlined
} from '@ant-design/icons-vue'
import { Modal } from 'ant-design-vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const selectedKeys = ref(['food-library'])

// 监听路由变化，更新选中的菜单项
watch(() => route.path, (path) => {
  if (path.includes('food-library')) {
    selectedKeys.value = ['food-library']
  } else if (path.includes('food-wheel')) {
    selectedKeys.value = ['food-wheel']
  } else if (path.includes('profile')) {
    selectedKeys.value = ['profile']
  }
}, { immediate: true })

const handleMenuClick = ({ key }) => {
  router.push(`/dashboard/${key}`)
}

const handleUserMenuClick = ({ key }) => {
  if (key === 'profile') {
    router.push('/dashboard/profile')
  } else if (key === 'logout') {
    Modal.confirm({
      title: '确认退出',
      content: '您确定要退出登录吗？',
      okText: '确定',
      cancelText: '取消',
      onOk: () => {
        userStore.logout()
        router.push('/login')
      }
    })
  }
}
</script>

<style scoped>
.layout-container {
  min-height: 100vh;
}

 .header {
  display: flex;
  align-items: center;
  padding: 0 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}  

.logo {
  display: flex;
  align-items: center;
  color: white;
  font-size: 18px;
  font-weight: bold;
  margin-right: 40px;
}

.logo > span {
  margin-left: 12px;
}

.header :deep(.ant-menu) {
  flex: 1;
  background: transparent;
  border-bottom: none;
}

.header :deep(.ant-menu-item) {
  color: rgba(255, 255, 255, 0.9);
}

.header :deep(.ant-menu-item:hover) {
  color: white;
}

.header :deep(.ant-menu-item-selected) {
  color: white;
  background: rgba(255, 255, 255, 0.2) !important;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
  color: white;
}

.username {
  font-size: 14px;
  margin-left: 8px;
}

.content {
  background: #f0f2f5;
  padding: 24px;
}

.content-wrapper {
  min-height: calc(100vh - 64px - 70px - 48px);
  background: white;
  border-radius: 8px;
  padding: 24px;
}

.footer {
  text-align: center;
  background: #f0f2f5;
  color: #666;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>