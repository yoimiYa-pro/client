export const ROLE_LABELS = {
  admin: '管理员',
  manager: '项目经理',
  member: '成员',
}

export const TASK_STATUS_LABELS = {
  PENDING_ASSIGN: '待分配',
  PENDING_START: '待开始',
  IN_PROGRESS: '进行中',
  COMPLETED: '已完成',
  DELAYED: '已延期',
  CANCELLED: '已取消',
}

export const RISK_LEVEL_LABELS = {
  LOW: '低风险',
  MEDIUM: '中风险',
  HIGH: '高风险',
}

export const WARNING_STATUS_LABELS = {
  OPEN: '待处理',
  HANDLED: '已处理',
  CLOSED: '已关闭',
}

export const LOAD_LEVEL_LABELS = {
  LOW: '低负载',
  MEDIUM: '中负载',
  HIGH: '高负载',
}

export const MEMBER_STATUS_LABELS = {
  ENABLED: '启用',
  DISABLED: '停用',
}

export const GRADE_LABELS = {
  EXCELLENT: '优秀',
  GOOD: '良好',
  FAIR: '一般',
  POOR: '较差',
}

export function formatDateTime(value) {
  if (!value) {
    return '-'
  }
  return value.replace('T', ' ').slice(0, 16)
}

export function formatNumber(value, digits = 2) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '-'
  }
  return Number(value).toFixed(digits)
}

export function formatPercent(value, digits = 0) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '-'
  }
  return `${(Number(value) * 100).toFixed(digits)}%`
}

export function toOptions(items, labelKey = 'realName', valueKey = 'id') {
  return items.map((item) => ({
    label: item[labelKey],
    value: item[valueKey],
  }))
}
