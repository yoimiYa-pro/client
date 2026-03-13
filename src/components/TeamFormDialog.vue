<script setup>
import { reactive, watch } from 'vue'

const props = defineProps({
  visible: Boolean,
  modelValue: {
    type: Object,
    default: null,
  },
  managerOptions: {
    type: Array,
    default: () => [],
  },
  loading: Boolean,
})

const emit = defineEmits(['update:visible', 'submit'])

const defaultForm = () => ({
  teamCode: '',
  teamName: '',
  description: '',
  leaderIds: [],
})

const form = reactive(defaultForm())

watch(
  () => props.modelValue,
  (value) => {
    if (!value) {
      Object.assign(form, defaultForm())
      return
    }
    Object.assign(form, {
      teamCode: value.teamCode ?? '',
      teamName: value.teamName ?? '',
      description: value.description ?? '',
      leaderIds: value.leaderIds ?? [],
    })
  },
  { immediate: true },
)

function handleSubmit() {
  emit('submit', {
    teamCode: form.teamCode.trim(),
    teamName: form.teamName.trim(),
    description: form.description.trim(),
    leaderIds: form.leaderIds,
  })
}
</script>

<template>
  <el-dialog
    :model-value="visible"
    :title="modelValue ? '编辑团队' : '新增团队'"
    width="640px"
    @close="emit('update:visible', false)"
  >
    <el-alert
      title="成员数、平均负载、平均绩效等指标由系统自动计算。这里仅维护团队基础信息和团队负责人。"
      type="info"
      :closable="false"
      style="margin-bottom: 16px"
    />
    <el-form label-width="100px">
      <el-form-item label="团队编码">
        <el-input v-model="form.teamCode" placeholder="例如 DELIVERY" />
      </el-form-item>
      <el-form-item label="团队名称">
        <el-input v-model="form.teamName" placeholder="例如 交付研发组" />
      </el-form-item>
      <el-form-item label="团队说明">
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="4"
          placeholder="说明团队负责的业务方向或职能范围"
        />
      </el-form-item>
      <el-form-item label="团队负责人">
        <el-select
          v-model="form.leaderIds"
          multiple
          clearable
          filterable
          :disabled="!managerOptions.length"
          :placeholder="managerOptions.length ? '选择未担任其他团队负责人的项目经理，可多选' : '当前没有可选的项目经理候选人'"
        >
          <el-option
            v-for="manager in managerOptions"
            :key="manager.id"
            :label="manager.teamName ? `${manager.realName}（${manager.teamName}）` : manager.realName"
            :value="manager.id"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="emit('update:visible', false)">取消</el-button>
      <el-button type="primary" :loading="loading" @click="handleSubmit">保存</el-button>
    </template>
  </el-dialog>
</template>
