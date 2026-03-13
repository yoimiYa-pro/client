<script setup>
import { computed, onMounted, ref } from 'vue'

import BaseChart from '@/components/BaseChart.vue'
import MetricCard from '@/components/MetricCard.vue'
import StatusTag from '@/components/StatusTag.vue'
import { dashboardApi } from '@/api'
import { formatDateTime, formatNumber } from '@/utils/format'

const loading = ref(false)
const payload = ref(null)

const taskStatusOption = computed(() => ({
  tooltip: { trigger: 'item' },
  series: [
    {
      type: 'pie',
      radius: ['48%', '76%'],
      itemStyle: { borderRadius: 12 },
      data: payload.value?.taskStatusDistribution || [],
    },
  ],
}))

const riskOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  xAxis: { type: 'category', data: (payload.value?.riskDistribution || []).map((item) => item.name) },
  yAxis: { type: 'value' },
  series: [
    {
      type: 'bar',
      data: (payload.value?.riskDistribution || []).map((item) => item.value),
      itemStyle: { color: '#0f8c7f', borderRadius: [10, 10, 0, 0] },
    },
  ],
}))

const loadOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  xAxis: { type: 'category', data: (payload.value?.loadTrend || []).map((item) => item.date) },
  yAxis: { type: 'value' },
  series: [
    {
      name: '平均工时',
      type: 'line',
      smooth: true,
      data: (payload.value?.loadTrend || []).map((item) => item.avgHours),
      itemStyle: { color: '#0f8c7f' },
    },
    {
      name: '峰值工时',
      type: 'line',
      smooth: true,
      data: (payload.value?.loadTrend || []).map((item) => item.peakHours),
      itemStyle: { color: '#f59f00' },
    },
  ],
}))

async function loadData() {
  loading.value = true
  try {
    payload.value = await dashboardApi.home()
  } finally {
    loading.value = false
  }
}

onMounted(loadData)
</script>

<template>
  <div class="stack">
    <section class="hero">
      <div class="hero-banner">
        <p class="brand-kicker">Realtime Overview</p>
        <h2>把任务流、风险流和绩效流放到一张总控图上</h2>
        <p>
          当前页面聚合了项目状态、成员负载、绩效排名和预警信息，适合作为课程答辩、
          阶段汇报或系统演示时的首页总览。
        </p>
      </div>
      <div class="panel stack">
        <div class="panel-head">
          <h3>Top 5 绩效排名</h3>
          <el-button text @click="loadData">刷新</el-button>
        </div>
        <el-skeleton :loading="loading" animated>
          <template #template>
            <el-skeleton-item v-for="item in 5" :key="item" variant="p" style="height: 48px" />
          </template>
          <template #default>
            <div class="stack">
              <div
                v-for="item in payload?.performanceRanking || []"
                :key="item.memberId"
                class="split"
              >
                <div>
                  <strong>{{ item.memberName }}</strong>
                  <p class="muted">{{ item.grade }}</p>
                </div>
                <strong>{{ formatNumber(item.performanceScore, 1) }}</strong>
              </div>
            </div>
          </template>
        </el-skeleton>
      </div>
    </section>

    <section class="grid-4">
      <MetricCard title="任务总数" :value="payload?.overview?.totalTasks || 0" hint="全部任务" />
      <MetricCard title="进行中" :value="payload?.overview?.inProgressTasks || 0" hint="含延期任务" />
      <MetricCard title="已完成" :value="payload?.overview?.completedTasks || 0" hint="已闭环任务" />
      <MetricCard title="高风险" :value="payload?.overview?.highRiskTasks || 0" hint="需优先处理" />
    </section>

    <section class="grid-3">
      <div class="panel">
        <div class="panel-head">
          <h3>任务状态分布</h3>
        </div>
        <BaseChart :option="taskStatusOption" height="320px" />
      </div>
      <div class="panel">
        <div class="panel-head">
          <h3>风险等级分布</h3>
        </div>
        <BaseChart :option="riskOption" height="320px" />
      </div>
      <div class="panel">
        <div class="panel-head">
          <h3>团队负载趋势</h3>
        </div>
        <BaseChart :option="loadOption" height="320px" />
      </div>
    </section>

    <section class="grid-3">
      <div class="panel">
        <div class="panel-head">
          <h3>最新预警</h3>
        </div>
        <div class="stack">
          <div v-for="item in payload?.latestWarnings || []" :key="item.id" class="split">
            <div>
              <strong>{{ item.taskTitle }}</strong>
              <p class="muted">{{ formatDateTime(item.createdAt) }}</p>
            </div>
            <StatusTag type="warning" :value="item.warningStatus" />
          </div>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head">
          <h3>即将到期</h3>
        </div>
        <div class="stack">
          <div v-for="item in payload?.dueSoonTasks || []" :key="item.id" class="split">
            <div>
              <strong>{{ item.title }}</strong>
              <p class="muted">{{ item.assigneeName }} · {{ formatDateTime(item.dueTime) }}</p>
            </div>
            <StatusTag type="task" :value="item.status" />
          </div>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head">
          <h3>最近完成</h3>
        </div>
        <div class="stack">
          <div v-for="item in payload?.recentCompletedTasks || []" :key="item.id" class="split">
            <div>
              <strong>{{ item.title }}</strong>
              <p class="muted">{{ item.assigneeName }}</p>
            </div>
            <StatusTag type="task" :value="item.status" />
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
