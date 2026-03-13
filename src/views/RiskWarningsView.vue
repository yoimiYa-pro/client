<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'

import StatusTag from '@/components/StatusTag.vue'
import { riskApi } from '@/api'
import { formatDateTime, formatNumber } from '@/utils/format'

const filters = reactive({
  pageNum: 1,
  pageSize: 10,
  riskLevel: '',
  warningStatus: '',
  taskTitle: '',
})

const tableData = ref([])
const total = ref(0)
const detailVisible = ref(false)
const detailData = ref(null)
const handleForm = reactive({
  handleAction: '',
  warningStatus: 'HANDLED',
})

async function loadData() {
  const result = await riskApi.page(filters)
  tableData.value = result.list
  total.value = result.total
}

async function openDetail(row) {
  detailVisible.value = true
  detailData.value = await riskApi.detail(row.id)
  handleForm.handleAction = detailData.value.handleAction || ''
  handleForm.warningStatus = detailData.value.warningStatus === 'OPEN' ? 'HANDLED' : detailData.value.warningStatus
}

async function handleWarning() {
  await riskApi.handle(detailData.value.id, handleForm)
  ElMessage.success('预警已处理')
  detailVisible.value = false
  loadData()
}

onMounted(loadData)
</script>

<template>
  <div class="stack">
    <section class="panel">
      <div class="panel-head">
        <div>
          <h2 class="page-title">风险预警</h2>
          <p class="muted">集中处理延期风险、负载异常和任务偏差。</p>
        </div>
      </div>
      <div class="filters warning-filters">
        <el-input v-model="filters.taskTitle" placeholder="任务标题" clearable />
        <el-select v-model="filters.riskLevel" placeholder="风险等级" clearable>
          <el-option label="低风险" value="LOW" />
          <el-option label="中风险" value="MEDIUM" />
          <el-option label="高风险" value="HIGH" />
        </el-select>
        <el-select v-model="filters.warningStatus" placeholder="处理状态" clearable>
          <el-option label="待处理" value="OPEN" />
          <el-option label="已处理" value="HANDLED" />
          <el-option label="已关闭" value="CLOSED" />
        </el-select>
        <el-button type="primary" @click="loadData">查询</el-button>
      </div>
    </section>

    <section class="panel">
      <el-table :data="tableData" stripe class="warning-table">
        <el-table-column label="预警任务" min-width="260">
          <template #default="{ row }">
            <div class="warning-primary">
              <strong>{{ row.taskTitle }}</strong>
              <span class="muted">{{ row.assigneeName }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="风险 / 状态" min-width="180">
          <template #default="{ row }">
            <div class="warning-meta">
              <StatusTag type="risk" :value="row.riskLevel" />
              <StatusTag type="warning" :value="row.warningStatus" />
            </div>
          </template>
        </el-table-column>
        <el-table-column label="风险分 / 创建时间" min-width="180">
          <template #default="{ row }">
            <div class="warning-score">
              <strong>{{ formatNumber(row.riskScore, 3) }}</strong>
              <span class="muted">{{ formatDateTime(row.createdAt) }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button text @click="openDetail(row)">查看处理</el-button>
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
          @current-change="loadData"
        />
      </div>
    </section>

    <el-drawer v-model="detailVisible" title="预警详情" size="540px">
      <div v-if="detailData" class="stack">
        <div class="info-grid">
          <div>
            <p class="muted">任务</p>
            <strong>{{ detailData.taskTitle }}</strong>
          </div>
          <div>
            <p class="muted">负责人</p>
            <strong>{{ detailData.assigneeName }}</strong>
          </div>
          <div>
            <p class="muted">风险分</p>
            <strong>{{ formatNumber(detailData.riskScore, 3) }}</strong>
          </div>
          <div>
            <p class="muted">当前状态</p>
            <StatusTag type="warning" :value="detailData.warningStatus" />
          </div>
        </div>
        <section class="panel">
          <h4>因子拆解</h4>
          <div class="stack">
            <div v-for="(value, key) in detailData.factorSnapshot" :key="key" class="split">
              <span>{{ key }}</span>
              <strong>{{ formatNumber(value, 3) }}</strong>
            </div>
          </div>
        </section>
        <section class="panel stack">
          <h4>处理动作</h4>
          <el-select v-model="handleForm.warningStatus">
            <el-option label="已处理" value="HANDLED" />
            <el-option label="已关闭" value="CLOSED" />
          </el-select>
          <el-input v-model="handleForm.handleAction" type="textarea" :rows="4" placeholder="记录处理动作" />
          <el-button type="primary" @click="handleWarning">提交处理</el-button>
        </section>
      </div>
    </el-drawer>
  </div>
</template>

<style scoped>
.warning-filters {
  align-items: stretch;
}

.warning-table :deep(.el-table__cell) {
  vertical-align: top;
}

.warning-primary {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.warning-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.warning-score {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
</style>
