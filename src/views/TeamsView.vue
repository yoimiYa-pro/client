<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { Delete, Edit, Plus, Search } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

import TeamFormDialog from '@/components/TeamFormDialog.vue'
import StatusTag from '@/components/StatusTag.vue'
import { teamApi } from '@/api'
import { useAuthStore } from '@/stores/auth'
import { formatNumber, formatPercent, ROLE_LABELS } from '@/utils/format'

const authStore = useAuthStore()

const filters = reactive({
  keyword: '',
})

const teams = ref([])
const detail = ref(null)
const selectedTeamId = ref(null)

const teamDialogVisible = ref(false)
const teamDialogLoading = ref(false)
const editingTeam = ref(null)
const managerOptions = ref([])

const memberDialogVisible = ref(false)
const memberDialogLoading = ref(false)
const memberCandidates = ref([])
const selectedMemberIds = ref([])

const currentTeamId = computed(() => authStore.userInfo?.teamId ?? null)
const canManageTeams = computed(() => authStore.isAdmin || authStore.isManager)

async function loadTeams(preferredTeamId = null) {
  teams.value = await teamApi.list({ keyword: filters.keyword || undefined })
  const candidateId =
    (preferredTeamId && teams.value.some((item) => item.id === preferredTeamId) ? preferredTeamId : null) ??
    (teams.value.some((item) => item.id === selectedTeamId.value) ? selectedTeamId.value : null) ??
    (currentTeamId.value && teams.value.some((item) => item.id === currentTeamId.value) ? currentTeamId.value : null) ??
    teams.value[0]?.id ??
    null

  if (candidateId) {
    await loadDetail(candidateId)
    return
  }

  selectedTeamId.value = null
  detail.value = null
}

async function loadDetail(teamId) {
  selectedTeamId.value = teamId
  detail.value = await teamApi.detail(teamId)
}

async function openCreate() {
  editingTeam.value = null
  managerOptions.value = await teamApi.leaderCandidates()
  teamDialogVisible.value = true
}

async function openEdit(team) {
  const sourceDetail = detail.value?.team?.id === team.id ? detail.value : await teamApi.detail(team.id)
  managerOptions.value = await teamApi.leaderCandidates({ teamId: team.id })
  editingTeam.value = {
    ...team,
    leaderIds: sourceDetail.members.filter((member) => member.teamLeader).map((member) => member.id),
  }
  teamDialogVisible.value = true
}

async function openMemberDialog() {
  if (!detail.value?.team?.id) {
    return
  }
  selectedMemberIds.value = []
  memberCandidates.value = await teamApi.memberCandidates(detail.value.team.id)
  memberDialogVisible.value = true
}

async function handleTeamSubmit(payload) {
  teamDialogLoading.value = true
  try {
    const saved = editingTeam.value
      ? await teamApi.update(editingTeam.value.id, payload)
      : await teamApi.create(payload)
    teamDialogVisible.value = false
    ElMessage.success(editingTeam.value ? '团队已更新' : '团队已创建')
    await loadTeams(saved.id)
  } finally {
    teamDialogLoading.value = false
  }
}

async function handleAddMembers() {
  if (!detail.value?.team?.id || !selectedMemberIds.value.length) {
    return
  }
  memberDialogLoading.value = true
  try {
    await teamApi.addMembers(detail.value.team.id, { memberIds: selectedMemberIds.value })
    memberDialogVisible.value = false
    ElMessage.success('成员已加入团队')
    await loadTeams(detail.value.team.id)
  } finally {
    memberDialogLoading.value = false
  }
}

async function handleRemoveMember(row) {
  if (!detail.value?.team?.id) {
    return
  }
  await ElMessageBox.confirm(
    `确认将成员“${row.realName}”移出当前团队吗？${row.teamLeader ? '该成员的团队负责人标记也会被清除。' : ''}`,
    '移出团队确认',
    { type: 'warning' },
  )
  await teamApi.removeMember(detail.value.team.id, row.id)
  ElMessage.success('成员已移出团队')
  await loadTeams(detail.value.team.id)
}

async function handleDelete(team) {
  await ElMessageBox.confirm(
    `确认删除团队“${team.teamName}”吗？如果团队下仍有成员，系统会阻止删除。`,
    '删除确认',
    { type: 'warning' },
  )
  await teamApi.remove(team.id)
  ElMessage.success('团队已删除')
  await loadTeams()
}

onMounted(() => loadTeams())
</script>

<template>
  <div class="stack">
    <section class="panel">
      <div class="panel-head">
        <div>
          <h2 class="page-title">团队管理</h2>
          <p class="muted">维护团队基础信息、项目负责人和团队成员归属。</p>
        </div>
        <el-button v-if="canManageTeams" type="primary" :icon="Plus" @click="openCreate">新增团队</el-button>
      </div>

      <div class="filters">
        <el-input
          v-model="filters.keyword"
          placeholder="团队名称 / 编码 / 说明"
          clearable
          @keyup.enter="loadTeams()"
        />
        <el-button type="primary" :icon="Search" @click="loadTeams()">查找团队</el-button>
      </div>

      <div v-if="teams.length" class="grid-3">
        <article
          v-for="team in teams"
          :key="team.id"
          class="team-card"
          :class="{ active: team.id === selectedTeamId }"
          @click="loadDetail(team.id)"
        >
          <div class="split">
            <div>
              <strong>{{ team.teamName }}</strong>
              <p class="muted">{{ team.teamCode }}</p>
            </div>
            <el-tag v-if="team.currentTeam" type="success" effect="light">当前团队</el-tag>
          </div>
          <p>{{ team.description }}</p>
          <div class="team-card-metrics">
            <span>成员 {{ team.memberCount }}</span>
            <span>平均负载 {{ formatNumber(team.avgLoad, 1) }} h</span>
            <span>平均绩效 {{ formatNumber(team.avgPerformance, 1) }}</span>
          </div>
          <p class="muted">团队负责人：{{ team.managerNames?.join('、') || '未设置' }}</p>
          <div v-if="canManageTeams" class="team-card-actions" @click.stop>
            <el-button text :icon="Edit" @click="openEdit(team)">编辑</el-button>
            <el-button text type="danger" :icon="Delete" @click="handleDelete(team)">删除</el-button>
          </div>
        </article>
      </div>
      <el-empty v-else description="没有找到符合条件的团队" />
    </section>

    <section v-if="detail" class="panel">
      <div class="panel-head">
        <div>
          <h3>{{ detail.team.teamName }}</h3>
          <p class="muted">{{ detail.team.description }}</p>
        </div>
        <div class="team-detail-actions">
          <el-tag effect="plain">{{ detail.team.teamCode }}</el-tag>
          <el-button v-if="canManageTeams" type="primary" :icon="Plus" @click="openMemberDialog">添加成员</el-button>
          <el-button v-if="canManageTeams" :icon="Edit" @click="openEdit(detail.team)">编辑团队</el-button>
        </div>
      </div>

      <div class="info-grid" style="margin-bottom: 16px">
        <div>
          <p class="muted">团队成员</p>
          <strong>{{ detail.team.memberCount }}</strong>
        </div>
        <div>
          <p class="muted">团队负责人</p>
          <strong>{{ detail.team.managerNames?.join('、') || '未设置' }}</strong>
        </div>
        <div>
          <p class="muted">平均负载</p>
          <strong>{{ formatNumber(detail.team.avgLoad, 1) }} h</strong>
        </div>
        <div>
          <p class="muted">平均绩效</p>
          <strong>{{ formatNumber(detail.team.avgPerformance, 1) }}</strong>
        </div>
      </div>

      <el-alert
        title="只有管理员和项目经理可以维护团队成员与负责人。成员移出团队后会清除团队负责人标记，团队统计指标仍由系统自动计算。"
        type="info"
        :closable="false"
        style="margin-bottom: 16px"
      />

      <el-table :data="detail.members" stripe>
        <el-table-column label="成员" min-width="220">
          <template #default="{ row }">
            <div class="team-member-primary">
              <strong>{{ row.realName }}</strong>
              <span class="muted">{{ row.username }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="角色 / 状态" min-width="200">
          <template #default="{ row }">
            <div class="team-member-meta">
              <el-tag effect="plain">{{ ROLE_LABELS[row.role] }}</el-tag>
              <el-tag v-if="row.teamLeader" type="success" effect="light">负责人</el-tag>
              <StatusTag type="member" :value="row.status === 1 ? 'ENABLED' : 'DISABLED'" />
            </div>
          </template>
        </el-table-column>
        <el-table-column label="岗位 / 负载" min-width="180">
          <template #default="{ row }">
            <div class="team-member-primary">
              <span>{{ row.title || '-' }}</span>
              <strong>{{ formatNumber(row.currentLoad, 1) }} h</strong>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="准时率 / 绩效" min-width="170">
          <template #default="{ row }">
            <div class="team-member-primary">
              <span>{{ formatPercent(row.onTimeRate, 0) }}</span>
              <strong>{{ formatNumber(row.performanceScore, 1) }}</strong>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="活跃任务" min-width="100">
          <template #default="{ row }">{{ row.taskCount }}</template>
        </el-table-column>
        <el-table-column v-if="canManageTeams" label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button text type="danger" @click="handleRemoveMember(row)">移出团队</el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <TeamFormDialog
      v-model:visible="teamDialogVisible"
      :model-value="editingTeam"
      :manager-options="managerOptions"
      :loading="teamDialogLoading"
      @submit="handleTeamSubmit"
    />

    <el-dialog v-model="memberDialogVisible" title="添加团队成员" width="620px">
      <el-alert
        title="这里可以把未担任其他团队负责人的成员或项目经理加入当前团队。"
        type="info"
        :closable="false"
        style="margin-bottom: 16px"
      />
      <el-select
        v-model="selectedMemberIds"
        multiple
        filterable
        clearable
        style="width: 100%"
        :disabled="!memberCandidates.length"
        :placeholder="memberCandidates.length ? '选择要加入团队的成员，可多选' : '当前没有可加入的成员'"
      >
        <el-option
          v-for="member in memberCandidates"
          :key="member.id"
          :label="member.teamName ? `${member.realName}（${ROLE_LABELS[member.role]} / ${member.teamName}）` : `${member.realName}（${ROLE_LABELS[member.role]} / 未分配团队）`"
          :value="member.id"
        />
      </el-select>
      <template #footer>
        <el-button @click="memberDialogVisible = false">取消</el-button>
        <el-button type="primary" :disabled="!selectedMemberIds.length" :loading="memberDialogLoading" @click="handleAddMembers">
          加入团队
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.team-card {
  padding: 18px;
  border: 1px solid var(--line);
  border-radius: 22px;
  background: var(--surface-strong);
  color: var(--text);
  text-align: left;
  transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
  cursor: pointer;
}

.team-card:hover,
.team-card.active {
  transform: translateY(-2px);
  border-color: rgba(15, 140, 127, 0.35);
  box-shadow: var(--shadow);
}

.team-card p {
  margin: 10px 0 0;
}

.team-card-metrics {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 14px;
  margin-top: 12px;
  color: var(--muted);
}

.team-card-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 12px;
}

.team-detail-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.team-member-primary {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.team-member-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
</style>
