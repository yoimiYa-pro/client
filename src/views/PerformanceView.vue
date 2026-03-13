<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'

import BaseChart from '@/components/BaseChart.vue'
import StatusTag from '@/components/StatusTag.vue'
import { memberApi, performanceApi, teamApi } from '@/api'
import { useAuthStore } from '@/stores/auth'
import { formatNumber, formatPercent } from '@/utils/format'

const authStore = useAuthStore()

const filters = reactive({
  statType: 'monthly',
  teamId: null,
  pageNum: 1,
  pageSize: 10,
  memberId: null,
})

const tableData = ref([])
const total = ref(0)
const teams = ref([])
const members = ref([])
const ranking = ref([])
const trend = ref({ trends: [] })

const currentTeam = computed(() =>
  teams.value.find((item) => item.id === filters.teamId) || null,
)

const rankingOption = computed(() => ({
  xAxis: { type: 'category', data: ranking.value.map((item) => item.memberName) },
  yAxis: { type: 'value', max: 100 },
  tooltip: { trigger: 'axis' },
  series: [
    {
      type: 'bar',
      data: ranking.value.map((item) => item.performanceScore),
      itemStyle: { color: '#0f8c7f', borderRadius: [10, 10, 0, 0] },
    },
  ],
}))

const trendOption = computed(() => ({
  xAxis: { type: 'category', data: trend.value.trends.map((item) => item.periodLabel) },
  yAxis: { type: 'value', max: 100 },
  tooltip: { trigger: 'axis' },
  series: [
    {
      type: 'line',
      smooth: true,
      data: trend.value.trends.map((item) => item.performanceScore),
      itemStyle: { color: '#f59f00' },
    },
  ],
}))

async function loadTeams() {
  teams.value = await teamApi.list()
  filters.teamId = authStore.userInfo?.teamId ?? teams.value[0]?.id ?? null
}

async function loadMembers() {
  members.value = await memberApi.assignable({ teamId: filters.teamId })
  if (!members.value.some((item) => item.id === filters.memberId)) {
    filters.memberId = members.value[0]?.id ?? null
  }
}

async function loadTable() {
  const result = await performanceApi.page(filters)
  tableData.value = result.list
  total.value = result.total
}

async function loadCharts() {
  ranking.value = await performanceApi.ranking({ statType: filters.statType, teamId: filters.teamId })
  if (filters.memberId) {
    trend.value = await performanceApi.trend(filters.memberId)
  } else {
    trend.value = { trends: [] }
  }
}

async function reloadAll() {
  await loadTable()
  await loadCharts()
}

async function handleCalculate() {
  await performanceApi.calculate({ statType: filters.statType })
  ElMessage.success('绩效已重新计算')
  await reloadAll()
}

watch(
  () => filters.teamId,
  async () => {
    filters.pageNum = 1
    await loadMembers()
    await reloadAll()
  },
)

onMounted(async () => {
  await loadTeams()
  await loadMembers()
  await reloadAll()
})
</script>

<template>
  <div class="stack">
    <section class="panel">
      <div class="panel-head">
        <div>
          <h2 class="page-title">绩效分析</h2>
          <p class="muted">
            基于完成率、准时率、工时偏差和高难任务贡献生成团队绩效评价。
            当前查看：{{ currentTeam?.teamName || '全部成员' }}
          </p>
        </div>
        <el-button type="primary" @click="handleCalculate">重新计算</el-button>
      </div>
      <div class="filters performance-filters">
        <el-select v-model="filters.teamId" clearable placeholder="团队">
          <el-option v-for="team in teams" :key="team.id" :label="team.teamName" :value="team.id" />
        </el-select>
        <el-select v-model="filters.statType" placeholder="统计周期">
          <el-option label="本周" value="weekly" />
          <el-option label="本月" value="monthly" />
          <el-option label="全部" value="all" />
        </el-select>
        <el-select v-model="filters.memberId" clearable placeholder="成员趋势">
          <el-option v-for="item in members" :key="item.id" :label="item.realName" :value="item.id" />
        </el-select>
        <el-button type="primary" @click="reloadAll">刷新</el-button>
      </div>
    </section>

    <section class="grid-2">
      <div class="panel">
        <div class="panel-head">
          <h3>团队绩效排名</h3>
        </div>
        <BaseChart :option="rankingOption" height="320px" />
      </div>
      <div class="panel">
        <div class="panel-head">
          <h3>个人绩效趋势</h3>
        </div>
        <BaseChart :option="trendOption" height="320px" />
      </div>
    </section>

    <section class="panel">
      <el-table
        :data="tableData"
        stripe
        class="performance-table"
        @row-click="(row) => { filters.memberId = row.memberId; loadCharts() }"
      >
        <el-table-column label="成员 / 等级" min-width="180">
          <template #default="{ row }">
            <div class="performance-primary">
              <strong>{{ row.memberName }}</strong>
              <StatusTag type="grade" :value="row.grade" />
            </div>
          </template>
        </el-table-column>
        <el-table-column label="完成率 / 准时率" min-width="170">
          <template #default="{ row }">
            <div class="performance-metric">
              <span>完成率 {{ formatPercent(row.completionRate, 0) }}</span>
              <strong>准时率 {{ formatPercent(row.onTimeRate, 0) }}</strong>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="工时 / 难度得分" min-width="180">
          <template #default="{ row }">
            <div class="performance-metric">
              <span>工时 {{ formatPercent(row.hourDeviationScore, 0) }}</span>
              <strong>难度 {{ formatPercent(row.hardTaskScore, 0) }}</strong>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="绩效分" min-width="120">
          <template #default="{ row }">
            <strong>{{ formatNumber(row.performanceScore, 1) }}</strong>
          </template>
        </el-table-column>
      </el-table>
      <div class="split" style="margin-top: 16px">
        <div class="muted">共 {{ total }} 条记录</div>
        <el-pagination
          v-model:current-page="filters.pageNum"
          v-model:page-size="filters.pageSize"
          layout="prev, pager, next"
          :total="total"
          @current-change="reloadAll"
        />
      </div>
    </section>
  </div>
</template>

<style scoped>
.performance-filters {
  align-items: stretch;
}

.performance-table :deep(.el-table__cell) {
  vertical-align: top;
}

.performance-primary {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.performance-metric {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
</style>
