<script setup>
import { computed, onMounted, ref } from 'vue'

import BaseChart from '@/components/BaseChart.vue'
import StatusTag from '@/components/StatusTag.vue'
import { forecastApi, memberApi, performanceApi, taskApi } from '@/api'
import { useAuthStore } from '@/stores/auth'
import { formatNumber, formatPercent, ROLE_LABELS } from '@/utils/format'

const authStore = useAuthStore()
const member = ref(null)
const stats = ref(null)
const taskPage = ref({ list: [] })
const trend = ref({ trends: [] })
const forecast = ref({ points: [] })

const trendOption = computed(() => ({
  xAxis: { type: 'category', data: trend.value.trends.map((item) => item.periodLabel) },
  yAxis: { type: 'value', max: 100 },
  series: [
    {
      type: 'line',
      smooth: true,
      data: trend.value.trends.map((item) => item.performanceScore),
      itemStyle: { color: '#f59f00' },
    },
  ],
}))

const forecastOption = computed(() => ({
  xAxis: { type: 'category', data: forecast.value.points.map((item) => item.forecastDate) },
  yAxis: { type: 'value' },
  series: [
    {
      type: 'bar',
      data: forecast.value.points.map((item) => item.forecastHours),
      itemStyle: { color: '#0f8c7f', borderRadius: [10, 10, 0, 0] },
    },
  ],
}))

async function loadData() {
  const userId = authStore.userInfo.id
  const [memberDetail, memberStats, tasks, performanceTrend, memberForecast] = await Promise.all([
    memberApi.detail(userId),
    memberApi.stats(userId),
    taskApi.page({ pageNum: 1, pageSize: 100, assigneeId: userId }),
    performanceApi.trend(userId),
    forecastApi.detail(userId),
  ])
  member.value = memberDetail
  stats.value = memberStats
  taskPage.value = tasks
  trend.value = performanceTrend
  forecast.value = memberForecast
}

onMounted(loadData)
</script>

<template>
  <div v-if="member" class="stack">
    <section class="panel">
      <div class="panel-head">
        <div>
          <h2 class="page-title">{{ member.realName }}</h2>
          <p class="muted">
            {{ ROLE_LABELS[member.role] }} · {{ member.title }} · {{ member.teamName || '未分配团队' }}
          </p>
        </div>
      </div>
      <div class="info-grid">
        <div>
          <p class="muted">当前负载</p>
          <strong>{{ formatNumber(stats?.currentLoad, 1) }} h</strong>
        </div>
        <div>
          <p class="muted">准时率</p>
          <strong>{{ formatPercent(stats?.onTimeRate, 0) }}</strong>
        </div>
        <div>
          <p class="muted">历史绩效</p>
          <strong>{{ formatNumber(stats?.historicalPerformance, 1) }}</strong>
        </div>
        <div>
          <p class="muted">活跃任务</p>
          <strong>{{ stats?.activeTaskCount || 0 }}</strong>
        </div>
      </div>
    </section>

    <section class="grid-2">
      <div class="panel">
        <div class="panel-head">
          <h3>绩效趋势</h3>
        </div>
        <BaseChart :option="trendOption" height="320px" />
      </div>
      <div class="panel">
        <div class="panel-head">
          <h3>未来负载</h3>
        </div>
        <BaseChart :option="forecastOption" height="320px" />
      </div>
    </section>

    <section class="panel">
      <div class="panel-head">
        <div>
          <h3>我的任务</h3>
          <p class="muted">查看我当前负责的任务状态、风险和进度。</p>
        </div>
      </div>
      <el-table :data="taskPage.list" class="profile-task-table">
        <el-table-column label="任务" min-width="240">
          <template #default="{ row }">
            <div class="profile-task-primary">
              <strong>{{ row.title }}</strong>
              <span class="muted">{{ row.taskCode }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="状态 / 风险" min-width="170">
          <template #default="{ row }">
            <div class="profile-task-meta">
              <StatusTag type="task" :value="row.status" />
              <StatusTag type="risk" :value="row.riskLevel" />
            </div>
          </template>
        </el-table-column>
        <el-table-column label="进度" min-width="180">
          <template #default="{ row }">
            <div class="profile-progress">
              <div class="split">
                <span>P{{ row.priority }}</span>
                <strong>{{ row.progress }}%</strong>
              </div>
              <el-progress :percentage="row.progress" :stroke-width="8" />
            </div>
          </template>
        </el-table-column>
      </el-table>
    </section>
  </div>
</template>

<style scoped>
.profile-task-table :deep(.el-table__cell) {
  vertical-align: top;
}

.profile-task-primary {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.profile-task-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.profile-progress {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
</style>
