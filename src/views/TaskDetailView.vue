<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'

import StatusTag from '@/components/StatusTag.vue'
import { memberApi, taskApi } from '@/api'
import { formatDateTime, formatNumber } from '@/utils/format'

const route = useRoute()
const task = ref(null)
const recommendations = ref([])
const members = ref([])
const selectedMemberId = ref(null)
const riskResult = ref(null)
const selectedStatus = ref('')
const progressForm = reactive({
  progressAfter: 0,
  actualHoursAdded: 1,
  remark: '',
})

const canSubmitProgress = computed(() => task.value && task.value.status !== 'COMPLETED')

async function loadMembers() {
  members.value = await memberApi.assignable()
}

async function loadTask() {
  task.value = await taskApi.detail(route.params.id)
  selectedMemberId.value = task.value.assignee?.id || null
  selectedStatus.value = task.value.status
  progressForm.progressAfter = task.value.progress
}

async function loadRecommendations() {
  recommendations.value = await taskApi.recommend(route.params.id)
}

async function handleAssign(memberId, fromRecommendation = false) {
  await taskApi.assign(route.params.id, { memberId, fromRecommendation })
  ElMessage.success('负责人已更新')
  await loadTask()
}

async function handleStatusUpdate() {
  await taskApi.updateStatus(route.params.id, { status: selectedStatus.value })
  ElMessage.success('状态已更新')
  await loadTask()
}

async function handleProgressSubmit() {
  await taskApi.addProgress(route.params.id, progressForm)
  ElMessage.success('进度已更新')
  progressForm.remark = ''
  await loadTask()
}

async function handleRiskEvaluate() {
  riskResult.value = await taskApi.evaluateRisk(route.params.id)
  ElMessage.success('风险评估完成')
  await loadTask()
}

onMounted(async () => {
  await loadMembers()
  await loadTask()
  await loadRecommendations()
})
</script>

<template>
  <div v-if="task" class="stack">
    <section class="panel">
      <div class="panel-head">
        <div>
          <p class="topbar-kicker">{{ task.taskCode }}</p>
          <h2 class="page-title">{{ task.title }}</h2>
          <p class="muted">{{ task.description }}</p>
        </div>
        <el-space>
          <StatusTag type="task" :value="task.status" />
          <StatusTag type="risk" :value="task.riskLevel" />
        </el-space>
      </div>
      <div class="info-grid">
        <div>
          <p class="muted">优先级 / 难度 / 紧急度</p>
          <strong>P{{ task.priority }} / D{{ task.difficulty }} / U{{ task.urgency }}</strong>
        </div>
        <div>
          <p class="muted">预计 / 实际工时</p>
          <strong>{{ formatNumber(task.estimatedHours, 0) }} / {{ formatNumber(task.actualHours, 0) }} h</strong>
        </div>
        <div>
          <p class="muted">负责人</p>
          <strong>{{ task.assignee?.name || '未分配' }}</strong>
        </div>
        <div>
          <p class="muted">截止时间</p>
          <strong>{{ formatDateTime(task.dueTime) }}</strong>
        </div>
      </div>
    </section>

    <section class="grid-2">
      <div class="panel stack">
        <div class="panel-head">
          <h3>任务调度</h3>
        </div>
        <div class="filters">
          <el-select v-model="selectedMemberId" placeholder="负责人">
            <el-option v-for="item in members" :key="item.id" :label="item.realName" :value="item.id" />
          </el-select>
          <el-button type="primary" @click="handleAssign(selectedMemberId, false)">确认分配</el-button>
        </div>
        <div class="filters">
          <el-select v-model="selectedStatus" placeholder="任务状态">
            <el-option label="待分配" value="PENDING_ASSIGN" />
            <el-option label="待开始" value="PENDING_START" />
            <el-option label="进行中" value="IN_PROGRESS" />
            <el-option label="已完成" value="COMPLETED" />
            <el-option label="已延期" value="DELAYED" />
            <el-option label="已取消" value="CANCELLED" />
          </el-select>
          <el-button @click="handleStatusUpdate">更新状态</el-button>
          <el-button type="warning" plain @click="handleRiskEvaluate">风险评估</el-button>
        </div>
        <div v-if="riskResult" class="panel">
          <strong>最近一次评估</strong>
          <p class="muted">
            风险分 {{ formatNumber(riskResult.riskScore, 3) }}，等级 {{ riskResult.riskLevel }}
          </p>
        </div>
      </div>

      <div class="panel stack">
        <div class="panel-head">
          <h3>进度更新</h3>
        </div>
        <el-form label-width="110px">
          <el-form-item label="目标进度">
            <el-input-number v-model="progressForm.progressAfter" :min="task.progress" :max="100" />
          </el-form-item>
          <el-form-item label="新增工时">
            <el-input-number v-model="progressForm.actualHoursAdded" :min="0" :max="24" />
          </el-form-item>
          <el-form-item label="备注">
            <el-input v-model="progressForm.remark" type="textarea" :rows="3" />
          </el-form-item>
          <el-button type="primary" :disabled="!canSubmitProgress" @click="handleProgressSubmit">提交进度</el-button>
        </el-form>
      </div>
    </section>

    <section class="grid-2">
      <div class="panel">
        <div class="panel-head">
          <h3>智能推荐负责人</h3>
          <el-button text @click="loadRecommendations">重新生成</el-button>
        </div>
        <el-table :data="recommendations">
          <el-table-column prop="memberName" label="成员" min-width="100" />
          <el-table-column prop="decisionScore" label="决策分" min-width="90" />
          <el-table-column prop="similarityScore" label="相似度" min-width="90" />
          <el-table-column prop="finalScore" label="总分" min-width="90" />
          <el-table-column prop="reason" label="推荐理由" min-width="200" />
          <el-table-column label="操作" width="90">
            <template #default="{ row }">
              <el-button text @click="handleAssign(row.memberId, true)">采用</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="panel stack">
        <div class="panel-head">
          <h3>前置依赖</h3>
        </div>
        <div v-if="task.dependencies.length" class="stack">
          <div v-for="item in task.dependencies" :key="item.id" class="split">
            <div>
              <strong>{{ item.taskCode }}</strong>
              <p class="muted">{{ item.title }}</p>
            </div>
            <StatusTag type="task" :value="item.status" />
          </div>
        </div>
        <el-empty v-else description="无前置依赖" />
      </div>
    </section>

    <section class="grid-2">
      <div class="panel">
        <div class="panel-head">
          <h3>进度日志</h3>
        </div>
        <el-timeline>
          <el-timeline-item
            v-for="log in task.progressLogs"
            :key="log.id"
            :timestamp="formatDateTime(log.createdAt)"
          >
            {{ log.operatorName }}：{{ log.progressBefore }}% -> {{ log.progressAfter }}%，新增
            {{ log.actualHoursAdded }}h，{{ log.remark }}
          </el-timeline-item>
        </el-timeline>
      </div>
      <div class="panel">
        <div class="panel-head">
          <h3>分配记录</h3>
        </div>
        <el-table :data="task.assignmentRecords">
          <el-table-column prop="memberName" label="负责人" min-width="100" />
          <el-table-column prop="finalScore" label="总分" min-width="90" />
          <el-table-column prop="reason" label="原因" min-width="180" />
          <el-table-column label="时间" min-width="140">
            <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
          </el-table-column>
        </el-table>
      </div>
    </section>
  </div>
</template>
