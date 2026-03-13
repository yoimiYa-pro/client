<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useAuthStore } from '@/stores/auth'
import { ROLE_LABELS } from '@/utils/format'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const menus = [
  { name: 'dashboard', path: '/dashboard', label: '仪表盘', roles: ['admin', 'manager', 'member'] },
  { name: 'teams', path: '/teams', label: '团队管理', roles: ['admin', 'manager', 'member'] },
  { name: 'members', path: '/members', label: '成员管理', roles: ['admin', 'manager'] },
  { name: 'tasks', path: '/tasks', label: '任务中心', roles: ['admin', 'manager', 'member'] },
  { name: 'warnings', path: '/warnings', label: '风险预警', roles: ['admin', 'manager'] },
  { name: 'performance', path: '/performance', label: '绩效分析', roles: ['admin', 'manager', 'member'] },
  { name: 'forecast', path: '/forecast', label: '负载预测', roles: ['admin', 'manager', 'member'] },
  { name: 'settings', path: '/settings', label: '算法配置', roles: ['admin'] },
  { name: 'profile', path: '/profile', label: '个人中心', roles: ['admin', 'manager', 'member'] },
]

const visibleMenus = computed(() =>
  menus.filter((item) => item.roles.includes(authStore.userInfo?.role || '')),
)

function handleLogout() {
  authStore.logout()
  router.push('/login')
}
</script>

<template>
  <div class="app-shell">
    <aside class="app-side">
      <div class="brand-block">
        <p class="brand-kicker">Smart Delivery</p>
        <h1>任务协同中枢</h1>
        <span>{{ authStore.userInfo?.teamName || '多团队演示环境' }}</span>
      </div>
      <el-menu :default-active="route.path" router class="side-menu">
        <el-menu-item v-for="item in visibleMenus" :key="item.path" :index="item.path">
          {{ item.label }}
        </el-menu-item>
      </el-menu>
    </aside>
    <div class="app-main">
      <header class="topbar">
        <div>
          <p class="topbar-kicker">{{ route.meta.title || '任务系统' }}</p>
          <h2>{{ authStore.userInfo?.realName }}</h2>
          <p class="muted" style="margin: 6px 0 0">
            {{ authStore.userInfo?.teamName || '未分配团队' }}
          </p>
        </div>
        <div class="topbar-actions">
          <el-tag effect="plain">{{ ROLE_LABELS[authStore.userInfo?.role] || authStore.userInfo?.role }}</el-tag>
          <el-button type="danger" plain @click="handleLogout">退出登录</el-button>
        </div>
      </header>
      <main class="page-wrap">
        <router-view />
      </main>
    </div>
  </div>
</template>
