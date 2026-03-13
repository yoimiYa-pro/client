<script setup>
import { reactive, watch } from 'vue'

const props = defineProps({
  visible: Boolean,
  modelValue: {
    type: Object,
    default: null,
  },
  teams: {
    type: Array,
    default: () => [],
  },
  loading: Boolean,
})

const emit = defineEmits(['update:visible', 'submit'])

const defaultForm = () => ({
  username: '',
  password: '123456',
  realName: '',
  role: 'member',
  teamId: null,
  title: '',
  skillTagsText: '',
  avgDailyHours: 6,
  phone: '',
  email: '',
  status: 1,
})

const form = reactive(defaultForm())

watch(
  () => [props.modelValue, props.teams],
  ([value, teams]) => {
    if (!value) {
      Object.assign(form, defaultForm())
      form.teamId = teams[0]?.id ?? null
      return
    }
    Object.assign(form, {
      username: value.username,
      password: '123456',
      realName: value.realName,
      role: value.role,
      teamId: value.teamId ?? teams[0]?.id ?? null,
      title: value.title,
      skillTagsText: value.skillTags?.join(', '),
      avgDailyHours: value.avgDailyHours,
      phone: value.phone,
      email: value.email,
      status: value.status,
    })
  },
  { immediate: true },
)

function handleSubmit() {
  emit('submit', {
    ...form,
    skillTags: form.skillTagsText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean),
  })
}
</script>

<template>
  <el-dialog
    :model-value="visible"
    :title="modelValue ? '编辑成员' : '新增成员'"
    width="760px"
    @close="emit('update:visible', false)"
  >
    <el-alert
      title="准时率、延期率和绩效分由任务完成数据自动计算，这里不支持手工录入。"
      type="info"
      :closable="false"
      style="margin-bottom: 16px"
    />
    <el-form label-width="110px" class="grid-2">
      <el-form-item label="账号">
        <el-input v-model="form.username" />
      </el-form-item>
      <el-form-item label="初始密码">
        <el-input v-model="form.password" show-password />
      </el-form-item>
      <el-form-item label="姓名">
        <el-input v-model="form.realName" />
      </el-form-item>
      <el-form-item label="角色">
        <el-select v-model="form.role">
          <el-option label="成员" value="member" />
          <el-option label="项目经理" value="manager" />
        </el-select>
      </el-form-item>
      <el-form-item label="所属团队">
        <el-select v-model="form.teamId">
          <el-option v-for="team in teams" :key="team.id" :label="team.teamName" :value="team.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="岗位">
        <el-input v-model="form.title" />
      </el-form-item>
      <el-form-item label="技能标签">
        <el-input v-model="form.skillTagsText" placeholder="Vue3, SpringBoot, ECharts" />
      </el-form-item>
      <el-form-item label="日均工时">
        <el-input-number v-model="form.avgDailyHours" :min="0" :max="12" :step="0.5" />
      </el-form-item>
      <el-form-item label="手机号">
        <el-input v-model="form.phone" />
      </el-form-item>
      <el-form-item label="邮箱">
        <el-input v-model="form.email" />
      </el-form-item>
      <el-form-item label="状态">
        <el-switch v-model="form.status" :active-value="1" :inactive-value="0" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="emit('update:visible', false)">取消</el-button>
      <el-button type="primary" :loading="loading" @click="handleSubmit">保存</el-button>
    </template>
  </el-dialog>
</template>
