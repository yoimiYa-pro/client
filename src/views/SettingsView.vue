<script setup>
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'

import { configApi } from '@/api'

const configs = ref([])

async function loadData() {
  configs.value = await configApi.list()
}

async function saveItem(row) {
  await configApi.update(row.configKey, { configValue: row.configValue })
  ElMessage.success('配置已更新')
  loadData()
}

onMounted(loadData)
</script>

<template>
  <div class="stack">
    <section class="panel">
      <div class="panel-head">
        <div>
          <h2 class="page-title">算法配置</h2>
          <p class="muted">调整推荐、风险和绩效计算权重，无需修改后端代码。</p>
        </div>
      </div>
      <el-table :data="configs" stripe>
        <el-table-column prop="configKey" label="配置键" min-width="180" />
        <el-table-column prop="description" label="说明" min-width="260" />
        <el-table-column label="配置值" min-width="180">
          <template #default="{ row }">
            <el-input v-model="row.configValue" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button type="primary" text @click="saveItem(row)">保存</el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>
  </div>
</template>
