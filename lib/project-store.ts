// ════════════════════════════════════════════════════════════════════════════
// PIP Project Store — user-created projects (localStorage, no backend)
// ════════════════════════════════════════════════════════════════════════════

import * as React from 'react'
import { PROJECTS as SEED_PROJECTS } from '@/lib/governance-data'

export type ProjectPhase =
  | 'Pre-Construction'
  | 'Early Construction'
  | 'Construction'
  | 'Closeout'

export type ProjectHealth = 'on-track' | 'at-risk' | 'critical'

export type MilestoneStatus = 'on-track' | 'at-risk' | 'overdue'

export const PROJECT_PROGRAMS = [
  'Southeast',
  'Central',
  'West',
  'Northeast',
  'NA-East',
  'NA-West',
  'EMEA',
  'APAC',
] as const

export type ProjectProgram = (typeof PROJECT_PROGRAMS)[number]

export interface GovernanceProjectRef {
  id: string
  name: string
  code: string
  program: string
}

export interface UserProject {
  id: string
  name: string
  code: string
  program: ProjectProgram
  location: string
  phase: ProjectPhase
  description: string
  bac: number
  ownerId: string | null
  ownerName: string | null
  health: ProjectHealth
  completion: number
  cpi: number
  spi: number
  teamTotal: number
  contractorCount: number
  keyIssues: string[]
  nextMilestoneName: string
  nextMilestoneDate: string
  nextMilestoneStatus: MilestoneStatus
  createdById: string
  createdByName: string
  createdAt: string
}

export interface ProjectHealthRow {
  id: string
  name: string
  program: string
  location: string
  phase: string
  completion: number
  health: ProjectHealth
  cpi: number
  spi: number
  eac: string
  bac: string
  milestones: { total: number; complete: number; overdue: number }
  risks: { p1: number; p2: number; total: number }
  activeBreaches: number
  slaCompliance: number
  team: { total: number; contractors: number }
  agent: string | null
  keyIssues: string[]
  nextMilestone: { name: string; date: string; status: MilestoneStatus }
  isUserCreated?: boolean
}

export interface NewProjectInput {
  name: string
  code: string
  program: ProjectProgram
  location: string
  phase: ProjectPhase
  description: string
  bac: number
  ownerId: string
  ownerName: string
  health: ProjectHealth
  teamTotal: number
  contractorCount: number
  keyIssues: string[]
  nextMilestoneName: string
  nextMilestoneDate: string
  createdById: string
  createdByName: string
}

const LS_KEY = 'pip_user_projects_v1'

function formatBudget(millions: number): string {
  return `$${millions % 1 === 0 ? millions.toFixed(0) : millions.toFixed(1)}M`
}

export function loadUserProjects(): UserProject[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) ?? '[]') as UserProject[]
  } catch {
    return []
  }
}

export function saveNewProject(project: UserProject): void {
  const existing = loadUserProjects()
  localStorage.setItem(LS_KEY, JSON.stringify([...existing, project]))
}

export function deleteUserProject(id: string): void {
  const existing = loadUserProjects()
  localStorage.setItem(LS_KEY, JSON.stringify(existing.filter((p) => p.id !== id)))
}

export function generateProjectId(): string {
  const existing = loadUserProjects()
  const num = existing.length + 1
  return `PRJ-U${String(num).padStart(3, '0')}`
}

export function deriveProjectCode(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return 'PRJ'
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase()
  return words
    .slice(0, 3)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
}

export function buildUserProject(input: NewProjectInput): UserProject {
  const id = generateProjectId()
  const now = new Date().toISOString()
  const healthMetrics: Record<ProjectHealth, { cpi: number; spi: number; completion: number; sla: number }> = {
    'on-track': { cpi: 0.97, spi: 0.95, completion: 12, sla: 94 },
    'at-risk': { cpi: 0.92, spi: 0.88, completion: 28, sla: 74 },
    critical: { cpi: 0.87, spi: 0.82, completion: 35, sla: 62 },
  }
  const metrics = healthMetrics[input.health]

  return {
    id,
    name: input.name.trim(),
    code: input.code.trim() || deriveProjectCode(input.name),
    program: input.program,
    location: input.location.trim(),
    phase: input.phase,
    description: input.description.trim(),
    bac: input.bac,
    ownerId: input.ownerId || null,
    ownerName: input.ownerName || null,
    health: input.health,
    completion: metrics.completion,
    cpi: metrics.cpi,
    spi: metrics.spi,
    teamTotal: input.teamTotal,
    contractorCount: input.contractorCount,
    keyIssues: input.keyIssues.length > 0 ? input.keyIssues : ['New project — baseline metrics pending'],
    nextMilestoneName: input.nextMilestoneName.trim() || 'Project Kickoff',
    nextMilestoneDate: input.nextMilestoneDate || now.slice(0, 10),
    nextMilestoneStatus: input.health === 'critical' ? 'overdue' : input.health === 'at-risk' ? 'at-risk' : 'on-track',
    createdById: input.createdById,
    createdByName: input.createdByName,
    createdAt: now,
  }
}

export function userProjectToHealthRow(p: UserProject): ProjectHealthRow {
  const eacMultiplier = p.health === 'on-track' ? 1.02 : p.health === 'at-risk' ? 1.06 : 1.12
  const eac = Math.round(p.bac * eacMultiplier * 10) / 10
  const riskTotals =
    p.health === 'critical'
      ? { p1: 2, p2: 1, total: 4 }
      : p.health === 'at-risk'
        ? { p1: 1, p2: 1, total: 3 }
        : { p1: 0, p2: 1, total: 1 }

  return {
    id: p.id,
    name: p.name,
    program: p.program,
    location: p.location,
    phase: p.phase,
    completion: p.completion,
    health: p.health,
    cpi: p.cpi,
    spi: p.spi,
    eac: formatBudget(eac),
    bac: formatBudget(p.bac),
    milestones: {
      total: 10,
      complete: Math.max(0, Math.floor(p.completion / 12)),
      overdue: p.health === 'critical' ? 2 : p.health === 'at-risk' ? 1 : 0,
    },
    risks: riskTotals,
    activeBreaches: p.health === 'critical' ? 2 : p.health === 'at-risk' ? 1 : 0,
    slaCompliance: p.health === 'on-track' ? 94 : p.health === 'at-risk' ? 74 : 62,
    team: { total: p.teamTotal, contractors: p.contractorCount },
    agent: 'A-301',
    keyIssues: p.keyIssues,
    nextMilestone: {
      name: p.nextMilestoneName,
      date: p.nextMilestoneDate,
      status: p.nextMilestoneStatus,
    },
    isUserCreated: true,
  }
}

export function getAllGovernanceProjects(): GovernanceProjectRef[] {
  const user = typeof window !== 'undefined' ? loadUserProjects() : []
  const userRefs = user.map((p) => ({
    id: p.id,
    name: p.name,
    code: p.code,
    program: p.program,
  }))
  const seedIds = new Set(SEED_PROJECTS.map((p) => p.id))
  return [...SEED_PROJECTS, ...userRefs.filter((p) => !seedIds.has(p.id))]
}

export function resolveProjectName(id: string): string {
  const fromSeed = SEED_PROJECTS.find((p) => p.id === id)
  if (fromSeed) return fromSeed.name
  const fromUser = loadUserProjects().find((p) => p.id === id)
  return fromUser?.name ?? id
}

export function useProjectStore() {
  const [userProjects, setUserProjects] = React.useState<UserProject[]>([])

  const reload = React.useCallback(() => {
    setUserProjects(loadUserProjects())
  }, [])

  React.useEffect(() => {
    reload()
    const handler = (e: StorageEvent) => {
      if (e.key === LS_KEY) reload()
    }
    window.addEventListener('storage', handler)
    return () => window.removeEventListener('storage', handler)
  }, [reload])

  const allGovernanceProjects = React.useMemo(() => {
    const userRefs = userProjects.map((p) => ({
      id: p.id,
      name: p.name,
      code: p.code,
      program: p.program,
    }))
    const seedIds = new Set(SEED_PROJECTS.map((p) => p.id))
    return [...SEED_PROJECTS, ...userRefs.filter((p) => !seedIds.has(p.id))]
  }, [userProjects])

  const healthRows = React.useMemo(
    () => userProjects.map(userProjectToHealthRow),
    [userProjects],
  )

  const addProject = React.useCallback(
    (input: NewProjectInput) => {
      const project = buildUserProject(input)
      saveNewProject(project)
      reload()
      return project
    },
    [reload],
  )

  return {
    userProjects,
    healthRows,
    allGovernanceProjects,
    reload,
    addProject,
  }
}
