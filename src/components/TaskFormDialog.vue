<script setup>
import { reactive, watch } from 'vue'

const props = defineProps({
  visible: Boolean,
  modelValue: {
    type: Object,
    default: null,
  },
  dependencies: {
    type: Array,
    default: () => [],
  },
  loading: Boolean,
})

const emit = defineEmits(['update:visible', 'submit'])

const form = reactive({
  title: '',
  description: '',
  priority: 3,
  difficulty: 3,
  urgency: 3,
  estimatedHours: 8,
  requiredSkillsText: '',
  dueTime: '',
  dependencyTaskIds: [],
})

function normalizeDueTime(value) {
  if (!value) {
    return ''
  }
  return value.replace('T', ' ').slice(0, 19)
}

watch(
  () => props.modelValue,
  (value) => {
    if (!value) {
      Object.assign(form, {
        title: '',
        description: '',
        priority: 3,
        difficulty: 3,
        urgency: 3,
        estimatedHours: 8,
        requiredSkillsText: '',
        dueTime: '',
        dependencyTaskIds: [],
      })
      return
    }
    Object.assign(form, {
      title: value.title,
      description: value.description,
      priority: value.priority,
      difficulty: value.difficulty,
      urgency: value.urgency,
      estimatedHours: value.estimatedHours,
      requiredSkillsText: value.requiredSkills?.join(', '),
      dueTime: normalizeDueTime(value.dueTime),
      dependencyTaskIds: value.dependencies?.map((item) => item.id) || [],
    })
  },
  { immediate: true },
)

function handleSubmit() {
  emit('submit', {
    ...form,
    requiredSkills: form.requiredSkillsText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean),
  })
}
</script>

<template>
  <el-dialog
    :model-value="visible"
    :title="modelValue ? '编辑任务' : '新建任务'"
    width="780px"
    @close="emit('update:visible', false)"
  >
    <el-form label-width="110px" class="grid-2">
      <el-form-item label="标题">
        <el-input v-model="form.title" />
      </el-form-item>
      <el-form-item label="截止时间">
        <el-date-picker
          v-model="form.dueTime"
          type="datetime"
          format="YYYY-MM-DD HH:mm"
          value-format="YYYY-MM-DD HH:mm:ss"
          placeholder="选择截止时间"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="优先级">
        <el-input-number v-model="form.priority" :min="1" :max="5" />
      </el-form-item>
      <el-form-item label="难度">
        <el-input-number v-model="form.difficulty" :min="1" :max="5" />
      </el-form-item>
      <el-form-item label="紧急度">
        <el-input-number v-model="form.urgency" :min="1" :max="5" />
      </el-form-item>
      <el-form-item label="预计工时">
        <el-input-number v-model="form.estimatedHours" :min="1" :max="100" />
      </el-form-item>
      <el-form-item label="技能标签">
        <el-input v-model="form.requiredSkillsText" placeholder="Vue3, ECharts" />
      </el-form-item>
      <el-form-item label="前置任务">
        <el-select v-model="form.dependencyTaskIds" multiple collapse-tags>
          <el-option
            v-for="item in dependencies"
            :key="item.id"
            :label="`${item.taskCode} ${item.title}`"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="描述" class="task-form-desc">
        <el-input v-model="form.description" type="textarea" :rows="5" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="emit('update:visible', false)">取消</el-button>
      <el-button type="primary" :loading="loading" @click="handleSubmit">保存</el-button>
    </template>
  </el-dialog>
</template>
