import http from './http'

export const authApi = {
  login: (payload) => http.post('/auth/login', payload),
  me: () => http.get('/auth/me'),
}

export const teamApi = {
  list: (params) => http.get('/teams', { params }),
  leaderCandidates: (params) => http.get('/teams/leader-candidates', { params }),
  memberCandidates: (id) => http.get(`/teams/${id}/member-candidates`),
  detail: (id) => http.get(`/teams/${id}`),
  create: (payload) => http.post('/teams', payload),
  update: (id, payload) => http.put(`/teams/${id}`, payload),
  addMembers: (id, payload) => http.post(`/teams/${id}/members`, payload),
  removeMember: (id, memberId) => http.delete(`/teams/${id}/members/${memberId}`),
  remove: (id) => http.delete(`/teams/${id}`),
}

export const memberApi = {
  page: (params) => http.get('/members', { params }),
  detail: (id) => http.get(`/members/${id}`),
  stats: (id) => http.get(`/members/${id}/stats`),
  create: (payload) => http.post('/members', payload),
  update: (id, payload) => http.put(`/members/${id}`, payload),
  remove: (id) => http.delete(`/members/${id}`),
  assignable: (params) => http.get('/members/assignable', { params }),
}

export const taskApi = {
  page: (params) => http.get('/tasks', { params }),
  detail: (id) => http.get(`/tasks/${id}`),
  create: (payload) => http.post('/tasks', payload),
  update: (id, payload) => http.put(`/tasks/${id}`, payload),
  remove: (id) => http.delete(`/tasks/${id}`),
  updateStatus: (id, payload) => http.put(`/tasks/${id}/status`, payload),
  addProgress: (id, payload) => http.post(`/tasks/${id}/progress`, payload),
  logs: (id) => http.get(`/tasks/${id}/logs`),
  recommend: (id) => http.post(`/tasks/${id}/recommend`),
  assign: (id, payload) => http.post(`/tasks/${id}/assign`, payload),
  assignmentRecords: (id) => http.get(`/tasks/${id}/assignment-records`),
  evaluateRisk: (id) => http.post(`/tasks/${id}/risk-evaluate`),
}

export const riskApi = {
  page: (params) => http.get('/risk-warnings', { params }),
  detail: (id) => http.get(`/risk-warnings/${id}`),
  handle: (id, payload) => http.post(`/risk-warnings/${id}/handle`, payload),
}

export const performanceApi = {
  calculate: (payload) => http.post('/performance/calculate', payload),
  page: (params) => http.get('/performance', { params }),
  trend: (memberId) => http.get(`/performance/member/${memberId}`),
  ranking: (params) => http.get('/performance/ranking', { params }),
}

export const forecastApi = {
  all: () => http.get('/load-forecast'),
  detail: (memberId) => http.get(`/load-forecast/${memberId}`),
  rebuild: () => http.post('/load-forecast/rebuild'),
}

export const dashboardApi = {
  home: () => http.get('/dashboard/home'),
}

export const configApi = {
  list: () => http.get('/algorithm-configs'),
  update: (key, payload) => http.put(`/algorithm-configs/${key}`, payload),
}
