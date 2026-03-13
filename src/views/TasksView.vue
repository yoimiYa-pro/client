<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Delete, Edit, Plus, Search, View } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

import TaskFormDialog from '@/components/TaskFormDialog.vue'
import StatusTag from '@/components/StatusTag.vue'
import { memberApi, taskApi } from '@/api'
import { formatDateTime, formatNumber, toOptions } from '@/utils/format'

const router = useRouter()

const filters = reactive({
  pageNum: 1,
  pageSize: 10,
  keyword: '',
  status: '',
  priority: null,
  riskLevel: '',
  assigneeId: null,
})

const tableData = ref([])
const total = ref(0)
const members = ref([])
const dependencies = ref([])
const dialogVisible = ref(false)
const dialogLoading = ref(false)
const editingRow = ref(null)

async function loadBaseOptions() {
  const [memberList, taskList] = await Promise.all([
    memberApi.assignable(),
    taskApi.page({ pageNum: 1, pageSize: 100 }),
  ])
  members.value = memberList
  dependencies.value = taskList.list
}

async function loadData() {
  const result = await taskApi.page(filters)
  tableData.value = result.list
  total.value = result.total
}

function openCreate() {
  editingRow.value = null
  dialogVisible.value = true
}

async function openEdit(row) {
  editingRow.value = await taskApi.detail(row.id)
  dialogVisible.value = true
}

async function handleDelete(row) {
  await ElMessageBox.confirm(`确认删除任务 ${row.title} 吗？`, '删除确认', { type: 'warning' })
  await taskApi.remove(row.id)
  ElMessage.success('删除成功')
  loadData()
}

async function handleSubmit(payload) {
  dialogLoading.value = true
  try {
    if (editingRow.value) {
      await taskApi.update(editingRow.value.id, payload)
    } else {
      await taskApi.create(payload)
    }
    dialogVisible.value = false
    ElMessage.success('保存成功')
    await loadBaseOptions()
    await loadData()
  } finally {
    dialogLoading.value = false
  }
}

onMounted(async () => {
  await loadBaseOptions()
  await loadData()
})
</script>

<template>
  <div class="stack">
    <section class="panel">
      <div class="panel-head">
        <div>
          <h2 class="page-title">任务中心</h2>
          <p class="muted">管理任务全生命周期，支持筛选、编辑、负责人分配和风险跟踪。</p>
        </div>
        <el-button type="primary" :icon="Plus" @click="openCreate">新建任务</el-button>
      </div>
      <div class="filters task-filters">
        <el-input v-model="filters.keyword" placeholder="标题 / 任务编号" clearable />
        <el-select v-model="filters.status" placeholder="状态" clearable>
          <el-option label="待分配" value="PENDING_ASSIGN" />
          <el-option label="待开始" value="PENDING_START" />
          <el-option label="进行中" value="IN_PROGRESS" />
          <el-option label="已完成" value="COMPLETED" />
          <el-option label="已延期" value="DELAYED" />
        </el-select>
        <el-select v-model="filters.priority" placeholder="优先级" clearable>
          <el-option v-for="item in 5" :key="item" :label="`P${item}`" :value="item" />
        </el-select>
        <el-select v-model="filters.riskLevel" placeholder="风险等级" clearable>
          <el-option label="低风险" value="LOW" />
          <el-option label="中风险" value="MEDIUM" />
          <el-option label="高风险" value="HIGH" />
        </el-select>
        <el-select v-model="filters.assigneeId" placeholder="负责人" clearable>
          <el-option v-for="item in toOptions(members)" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-button type="primary" :icon="Search" @click="loadData">查询</el-button>
      </div>
    </section>

    <section class="panel">
      <el-table :data="tableData" stripe class="task-table">
        <el-table-column prop="title" label="任务" min-width="250">
          <template #default="{ row }">
            <div class="task-primary">
              <strong>{{ row.title }}</strong>
              <span class="muted">{{ row.taskCode }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="状态 / 风险" min-width="160">
          <template #default="{ row }">
            <div class="task-meta-stack">
              <StatusTag type="task" :value="row.status" />
              <StatusTag type="risk" :value="row.riskLevel" />
            </div>
          </template>
        </el-table-column>
        <el-table-column label="进度 / 优先级" min-width="190">
          <template #default="{ row }">
            <div class="task-progress-cell">
              <div class="task-progress-head">
                <span>P{{ row.priority }}</span>
                <strong>{{ row.progress }}%</strong>
              </div>
              <el-progress :percentage="row.progress" :stroke-width="8" />
            </div>
          </template>
        </el-table-column>
        <el-table-column label="负责人" min-width="120" prop="assigneeName" />
        <el-table-column label="工时" min-width="120">
          <template #default="{ row }">
            {{ formatNumber(row.estimatedHours, 0) }} / {{ formatNumber(row.actualHours, 0) }}
          </template>
        </el-table-column>
        <el-table-column label="截止时间" min-width="150">
          <template #default="{ row }">{{ formatDateTime(row.dueTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="170" fixed="right">
          <template #default="{ row }">
            <div class="task-actions">
              <el-tooltip content="详情" placement="top">
                <el-button circle :icon="View" @click="router.push(`/tasks/${row.id}`)" />
              </el-tooltip>
              <el-tooltip content="编辑" placement="top">
                <el-button circle :icon="Edit" @click="openEdit(row)" />
              </el-tooltip>
              <el-tooltip content="删除" placement="top">
                <el-button circle type="danger" plain :icon="Delete" @click="handleDelete(row)" />
              </el-tooltip>
            </div>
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

    <TaskFormDialog
      v-model:visible="dialogVisible"
      :model-value="editingRow"
      :dependencies="dependencies"
      :loading="dialogLoading"
      @submit="handleSubmit"
    />
  </div>
</template>

<style scoped>
.task-filters {
  align-items: stretch;
}

.task-table :deep(.el-table__cell) {
  vertical-align: top;
}

.task-primary {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.task-primary strong {
  line-height: 1.45;
}

.task-meta-stack {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.task-progress-cell {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.task-progress-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 13px;
}

.task-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}
</style>
