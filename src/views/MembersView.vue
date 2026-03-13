<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { Delete, Edit, Plus, Search, View } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

import MemberFormDialog from '@/components/MemberFormDialog.vue'
import StatusTag from '@/components/StatusTag.vue'
import { memberApi, teamApi } from '@/api'
import { formatNumber, formatPercent, ROLE_LABELS } from '@/utils/format'

const filters = reactive({
  pageNum: 1,
  pageSize: 10,
  keyword: '',
  role: '',
  skillTag: '',
  teamId: null,
})

const tableData = ref([])
const total = ref(0)
const teams = ref([])
const dialogVisible = ref(false)
const dialogLoading = ref(false)
const editingRow = ref(null)
const detailVisible = ref(false)
const detailData = ref(null)
const statsData = ref(null)

const teamOptions = computed(() => teams.value)

async function loadTeams() {
  teams.value = await teamApi.list()
}

async function loadData() {
  const result = await memberApi.page(filters)
  tableData.value = result.list
  total.value = result.total
}

async function openDetail(row) {
  detailVisible.value = true
  const [detail, stats] = await Promise.all([memberApi.detail(row.id), memberApi.stats(row.id)])
  detailData.value = detail
  statsData.value = stats
}

function openCreate() {
  editingRow.value = null
  dialogVisible.value = true
}

function openEdit(row) {
  editingRow.value = row
  dialogVisible.value = true
}

async function handleDelete(row) {
  await ElMessageBox.confirm(`确认删除成员 ${row.realName} 吗？`, '删除确认', { type: 'warning' })
  await memberApi.remove(row.id)
  ElMessage.success('删除成功')
  await loadData()
}

async function handleSubmit(payload) {
  dialogLoading.value = true
  try {
    if (editingRow.value) {
      await memberApi.update(editingRow.value.id, payload)
    } else {
      await memberApi.create(payload)
    }
    dialogVisible.value = false
    ElMessage.success('保存成功')
    await loadData()
  } finally {
    dialogLoading.value = false
  }
}

onMounted(async () => {
  await loadTeams()
  await loadData()
})
</script>

<template>
  <div class="stack">
    <section class="panel">
      <div class="panel-head">
        <div>
          <h2 class="page-title">成员管理</h2>
          <p class="muted">维护成员账号、团队归属、技能标签和当前可分配资源。</p>
        </div>
        <el-button type="primary" :icon="Plus" @click="openCreate">新增成员</el-button>
      </div>
      <div class="filters member-filters">
        <el-input v-model="filters.keyword" placeholder="姓名 / 账号" clearable />
        <el-select v-model="filters.teamId" placeholder="团队" clearable>
          <el-option v-for="team in teamOptions" :key="team.id" :label="team.teamName" :value="team.id" />
        </el-select>
        <el-select v-model="filters.role" placeholder="角色" clearable>
          <el-option label="项目经理" value="manager" />
          <el-option label="成员" value="member" />
        </el-select>
        <el-input v-model="filters.skillTag" placeholder="技能标签" clearable />
        <el-button type="primary" :icon="Search" @click="loadData">查询</el-button>
      </div>
    </section>

    <section class="panel">
      <el-table :data="tableData" stripe class="member-table">
        <el-table-column label="成员" min-width="220">
          <template #default="{ row }">
            <div class="member-primary">
              <strong>{{ row.realName }}</strong>
              <span class="muted">{{ row.username }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="团队 / 角色" min-width="190">
          <template #default="{ row }">
            <div class="member-meta-stack">
              <strong>{{ row.teamName || '未分配团队' }}</strong>
              <el-space wrap>
                <el-tag effect="plain">{{ ROLE_LABELS[row.role] }}</el-tag>
                <StatusTag type="member" :value="row.status === 1 ? 'ENABLED' : 'DISABLED'" />
              </el-space>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="岗位 / 技能" min-width="260">
          <template #default="{ row }">
            <div class="member-skill-cell">
              <span>{{ row.title || '-' }}</span>
              <el-space wrap>
                <el-tag v-for="tag in row.skillTags" :key="tag" effect="plain" size="small">
                  {{ tag }}
                </el-tag>
              </el-space>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="负载 / 绩效" min-width="160">
          <template #default="{ row }">
            <div class="member-stat-cell">
              <span>{{ formatNumber(row.currentLoad, 1) }} h</span>
              <strong>{{ formatNumber(row.performanceScore, 1) }}</strong>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="准时率" min-width="110">
          <template #default="{ row }">{{ formatPercent(row.onTimeRate, 0) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="170" fixed="right">
          <template #default="{ row }">
            <div class="member-actions">
              <el-tooltip content="详情" placement="top">
                <el-button circle :icon="View" @click="openDetail(row)" />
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

    <MemberFormDialog
      v-model:visible="dialogVisible"
      :model-value="editingRow"
      :teams="teamOptions"
      :loading="dialogLoading"
      @submit="handleSubmit"
    />

    <el-drawer v-model="detailVisible" title="成员详情" size="520px">
      <div v-if="detailData" class="stack">
        <div class="info-grid">
          <div>
            <p class="muted">姓名</p>
            <strong>{{ detailData.realName }}</strong>
          </div>
          <div>
            <p class="muted">团队</p>
            <strong>{{ detailData.teamName || '未分配团队' }}</strong>
          </div>
          <div>
            <p class="muted">角色</p>
            <strong>{{ ROLE_LABELS[detailData.role] }}</strong>
          </div>
          <div>
            <p class="muted">当前负载</p>
            <strong>{{ formatNumber(statsData?.currentLoad, 1) }} h</strong>
          </div>
          <div>
            <p class="muted">准时率</p>
            <strong>{{ formatPercent(statsData?.onTimeRate, 0) }}</strong>
          </div>
          <div>
            <p class="muted">历史绩效</p>
            <strong>{{ formatNumber(statsData?.historicalPerformance, 1) }}</strong>
          </div>
        </div>
        <section class="panel">
          <h4>技能标签</h4>
          <el-space wrap>
            <el-tag v-for="tag in detailData.skillTags" :key="tag">{{ tag }}</el-tag>
          </el-space>
        </section>
        <section class="panel">
          <h4>统计概览</h4>
          <div class="info-grid">
            <div>
              <p class="muted">完成任务数</p>
              <strong>{{ statsData?.completedTaskCount || 0 }}</strong>
            </div>
            <div>
              <p class="muted">延期率</p>
              <strong>{{ formatPercent(statsData?.delayRate, 0) }}</strong>
            </div>
            <div>
              <p class="muted">活跃任务数</p>
              <strong>{{ statsData?.activeTaskCount || 0 }}</strong>
            </div>
            <div>
              <p class="muted">平均实际工时</p>
              <strong>{{ formatNumber(statsData?.avgActualHours, 1) }} h</strong>
            </div>
          </div>
        </section>
      </div>
    </el-drawer>
  </div>
</template>

<style scoped>
.member-filters {
  align-items: stretch;
}

.member-table :deep(.el-table__cell) {
  vertical-align: top;
}

.member-primary {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.member-meta-stack {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.member-skill-cell {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.member-stat-cell {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.member-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}
</style>
