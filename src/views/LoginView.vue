<script setup>
import { reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const router = useRouter()
const route = useRoute()
const loading = ref(false)

const form = reactive({
  username: 'manager',
  password: '123456',
})

async function handleLogin() {
  loading.value = true
  try {
    await authStore.login(form)
    router.push(route.query.redirect || '/dashboard')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-shell">
    <section class="login-visual">
      <p class="brand-kicker">Team Orchestration</p>
      <h1>智能任务分配与风险预警系统</h1>
      <p>
        面向课程演示的前后端闭环项目，覆盖登录鉴权、成员管理、任务调度、
        风险预警、绩效分析和负载预测。
      </p>
      <div class="hero-list">
        <div>推荐算法：多指标评分 + 余弦相似度</div>
        <div>风控模型：进度偏差 + 时间压力 + 历史延期</div>
        <div>分析层：仪表盘、排名、趋势、未来 7 天负载</div>
      </div>
    </section>
    <section class="login-form-wrap">
      <div class="login-card">
        <p class="topbar-kicker">Welcome Back</p>
        <h2>登录系统</h2>
        <el-form label-position="top" class="stack" @submit.prevent="handleLogin">
          <el-form-item label="用户名">
            <el-input v-model="form.username" placeholder="请输入用户名" />
          </el-form-item>
          <el-form-item label="密码">
            <el-input v-model="form.password" show-password placeholder="请输入密码" />
          </el-form-item>
          <el-button type="primary" size="large" :loading="loading" @click="handleLogin">立即登录</el-button>
        </el-form>
        <div class="login-demo">
          <strong>演示账号</strong>
          <p class="muted">管理员：admin / 123456</p>
          <p class="muted">项目经理：manager / 123456</p>
          <p class="muted">成员：alice / 123456</p>
        </div>
      </div>
    </section>
  </div>
</template>
