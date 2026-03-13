import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { public: true, title: '登录' },
  },
  {
    path: '/',
    component: () => import('@/layout/AppLayout.vue'),
    children: [
      {
        path: '',
        redirect: '/dashboard',
      },
      {
        path: '/dashboard',
        name: 'dashboard',
        component: () => import('@/views/DashboardView.vue'),
        meta: { title: '仪表盘', roles: ['admin', 'manager', 'member'] },
      },
      {
        path: '/teams',
        name: 'teams',
        component: () => import('@/views/TeamsView.vue'),
        meta: { title: '团队管理', roles: ['admin', 'manager', 'member'] },
      },
      {
        path: '/members',
        name: 'members',
        component: () => import('@/views/MembersView.vue'),
        meta: { title: '成员管理', roles: ['admin', 'manager'] },
      },
      {
        path: '/tasks',
        name: 'tasks',
        component: () => import('@/views/TasksView.vue'),
        meta: { title: '任务中心', roles: ['admin', 'manager', 'member'] },
      },
      {
        path: '/tasks/:id',
        name: 'task-detail',
        component: () => import('@/views/TaskDetailView.vue'),
        meta: { title: '任务详情', roles: ['admin', 'manager', 'member'], hidden: true },
      },
      {
        path: '/warnings',
        name: 'warnings',
        component: () => import('@/views/RiskWarningsView.vue'),
        meta: { title: '风险预警', roles: ['admin', 'manager'] },
      },
      {
        path: '/performance',
        name: 'performance',
        component: () => import('@/views/PerformanceView.vue'),
        meta: { title: '绩效分析', roles: ['admin', 'manager', 'member'] },
      },
      {
        path: '/forecast',
        name: 'forecast',
        component: () => import('@/views/ForecastView.vue'),
        meta: { title: '负载预测', roles: ['admin', 'manager', 'member'] },
      },
      {
        path: '/settings',
        name: 'settings',
        component: () => import('@/views/SettingsView.vue'),
        meta: { title: '算法配置', roles: ['admin'] },
      },
      {
        path: '/profile',
        name: 'profile',
        component: () => import('@/views/ProfileView.vue'),
        meta: { title: '个人中心', roles: ['admin', 'manager', 'member'] },
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach(async (to) => {
  const authStore = useAuthStore()
  if (!to.meta.public && !authStore.token) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (authStore.token && !authStore.userInfo) {
    try {
      await authStore.fetchProfile()
    } catch {
      authStore.logout()
      return { name: 'login' }
    }
  }

  if (to.meta.public && authStore.token) {
    return { name: 'dashboard' }
  }

  if (to.meta.roles?.length && authStore.userInfo && !to.meta.roles.includes(authStore.userInfo.role)) {
    return { name: 'dashboard' }
  }

  return true
})

export default router
