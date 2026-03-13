<script setup>
import { computed, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'

import BaseChart from '@/components/BaseChart.vue'
import StatusTag from '@/components/StatusTag.vue'
import { forecastApi } from '@/api'
import { formatNumber } from '@/utils/format'

const forecasts = ref([])
const selectedMemberId = ref(null)

const currentForecast = computed(
  () => forecasts.value.find((item) => item.memberId === selectedMemberId.value) || { points: [] },
)

const chartOption = computed(() => ({
  xAxis: { type: 'category', data: currentForecast.value.points.map((item) => item.forecastDate) },
  yAxis: { type: 'value' },
  tooltip: { trigger: 'axis' },
  series: [
    {
      type: 'line',
      smooth: true,
      areaStyle: {},
      data: currentForecast.value.points.map((item) => item.forecastHours),
      itemStyle: { color: '#0f8c7f' },
    },
  ],
}))

const highLoadMembers = computed(() =>
  forecasts.value
    .map((item) => ({
      memberName: item.memberName,
      highDays: item.points.filter((point) => point.loadLevel === 'HIGH').length,
      peakHours: Math.max(...item.points.map((point) => point.forecastHours), 0),
    }))
    .filter((item) => item.highDays > 0),
)

async function loadData() {
  forecasts.value = await forecastApi.all()
  if (!selectedMemberId.value && forecasts.value.length) {
    selectedMemberId.value = forecasts.value[0].memberId
  }
}

async function rebuild() {
  await forecastApi.rebuild()
  ElMessage.success('预测已重新生成')
  loadData()
}

onMounted(loadData)
</script>

<template>
  <div class="stack">
    <section class="panel">
      <div class="panel-head">
        <div>
          <h2 class="page-title">负载预测</h2>
          <p class="muted">基于历史工时日志生成未来 7 天工作量预测。</p>
        </div>
        <el-button type="primary" @click="rebuild">重新生成</el-button>
      </div>
      <div class="filters">
        <el-select v-model="selectedMemberId" placeholder="选择成员">
          <el-option
            v-for="item in forecasts"
            :key="item.memberId"
            :label="item.memberName"
            :value="item.memberId"
          />
        </el-select>
      </div>
    </section>

    <section class="grid-2">
      <div class="panel">
        <div class="panel-head">
          <h3>{{ currentForecast.memberName }} 未来 7 天工时</h3>
        </div>
        <BaseChart :option="chartOption" height="340px" />
      </div>
      <div class="panel">
        <div class="panel-head">
          <h3>高负载成员提示</h3>
        </div>
        <div class="stack">
          <div v-for="item in highLoadMembers" :key="item.memberName" class="split">
            <div>
              <strong>{{ item.memberName }}</strong>
              <p class="muted">高负载天数 {{ item.highDays }}</p>
            </div>
            <strong>{{ formatNumber(item.peakHours, 1) }} h</strong>
          </div>
        </div>
      </div>
    </section>

    <section class="panel">
      <el-table :data="currentForecast.points">
        <el-table-column prop="forecastDate" label="日期" min-width="140" />
        <el-table-column label="预测工时" min-width="110">
          <template #default="{ row }">{{ formatNumber(row.forecastHours, 1) }} h</template>
        </el-table-column>
        <el-table-column label="负载等级" min-width="110">
          <template #default="{ row }">
            <StatusTag type="load" :value="row.loadLevel" />
          </template>
        </el-table-column>
      </el-table>
    </section>
  </div>
</template>
