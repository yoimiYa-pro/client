<script setup>
import { computed } from 'vue'

import {
  GRADE_LABELS,
  LOAD_LEVEL_LABELS,
  MEMBER_STATUS_LABELS,
  RISK_LEVEL_LABELS,
  TASK_STATUS_LABELS,
  WARNING_STATUS_LABELS,
} from '@/utils/format'

const props = defineProps({
  type: {
    type: String,
    required: true,
  },
  value: {
    type: String,
    required: true,
  },
})

const maps = {
  task: TASK_STATUS_LABELS,
  risk: RISK_LEVEL_LABELS,
  warning: WARNING_STATUS_LABELS,
  grade: GRADE_LABELS,
  load: LOAD_LEVEL_LABELS,
  member: MEMBER_STATUS_LABELS,
}

const tagType = computed(() => {
  if (
    props.value === 'HIGH' ||
    props.value === 'DELAYED' ||
    props.value === 'POOR' ||
    props.value === 'OPEN' ||
    props.value === 'DISABLED'
  ) {
    return 'danger'
  }
  if (
    props.value === 'MEDIUM' ||
    props.value === 'IN_PROGRESS' ||
    props.value === 'HANDLED' ||
    props.value === 'FAIR'
  ) {
    return 'warning'
  }
  if (props.value === 'COMPLETED' || props.value === 'EXCELLENT' || props.value === 'ENABLED') {
    return 'success'
  }
  return 'info'
})

const label = computed(() => maps[props.type]?.[props.value] || props.value)
</script>

<template>
  <el-tag :type="tagType" effect="light">{{ label }}</el-tag>
</template>
