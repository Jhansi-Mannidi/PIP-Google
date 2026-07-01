'use client'

import * as React from 'react'
import Link from 'next/link'
import { AppShell } from '@/components/app-shell'
import { cn } from '@/lib/utils'
import {
  Building2,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Bot,
  ChevronRight,
  Users,
  Target,
  DollarSign,
  MapPin,
  Zap,
  Plus,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAI } from '@/components/ai-provider'
import { motion, AnimatePresence } from 'framer-motion'
import { FadeUp, AnimNum } from '@/components/animated-primitives'
import { useProjectStore, type ProjectHealthRow } from '@/lib/project-store'
import { useRegionFilter, projectMatchesRegionFilter, type RegionFilterValue } from '@/components/region-filter-provider'

const projectsData = [
  {
    id: 'PRJ-001', name: 'Mesa', program: 'Southeast', location: 'Mesa, AZ', phase: 'Construction',
    completion: 56, health: 'at-risk' as const,
    cpi: 0.94, spi: 0.89, eac: '$143M', bac: '$131M',
    milestones: { total: 12, complete: 5, overdue: 2 },
    risks: { p1: 1, p2: 1, total: 3 },
    activeBreaches: 2, slaCompliance: 72,
    team: { total: 148, contractors: 4 },
    agent: 'A-301',
    keyIssues: ['HVAC CO pending ($2.1M)', 'Monthly report data-stitching delay', 'CPI declining 3 consecutive weeks'],
    nextMilestone: { name: 'Mechanical Rough-in Complete', date: '2026-05-18', status: 'at-risk' as const },
  },
  {
    id: 'PRJ-002', name: 'Henderson', program: 'West', location: 'Henderson, NV', phase: 'Construction',
    completion: 39, health: 'critical' as const,
    cpi: 0.91, spi: 0.85, eac: '$105M', bac: '$98M',
    milestones: { total: 14, complete: 4, overdue: 3 },
    risks: { p1: 2, p2: 1, total: 4 },
    activeBreaches: 3, slaCompliance: 65,
    team: { total: 112, contractors: 3 },
    agent: 'A-301',
    keyIssues: ['Contractor performance (Acme Electrical 18% SLA miss rate)', 'Schedule slip: 18 days', 'Key-person risk: no backup for Legal Review'],
    nextMilestone: { name: 'Structural Steel Complete', date: '2026-05-10', status: 'overdue' as const },
  },
  {
    id: 'PRJ-003', name: 'Pryor Creek', program: 'Central', location: 'Pryor Creek, OK', phase: 'Construction',
    completion: 48, health: 'at-risk' as const,
    cpi: 0.96, spi: 0.92, eac: '$118M', bac: '$112M',
    milestones: { total: 11, complete: 4, overdue: 1 },
    risks: { p1: 1, p2: 0, total: 2 },
    activeBreaches: 2, slaCompliance: 78,
    team: { total: 134, contractors: 5 },
    agent: 'A-301',
    keyIssues: ['RFI backlog: 4 concurrent (Structural Lead)', 'Critical path RFI-1188 overdue'],
    nextMilestone: { name: 'Underground Utilities Complete', date: '2026-05-22', status: 'on-track' as const },
  },
  {
    id: 'PRJ-004', name: 'Papillion', program: 'Central', location: 'Papillion, NE', phase: 'Construction',
    completion: 38, health: 'on-track' as const,
    cpi: 0.97, spi: 0.94, eac: '$92M', bac: '$89M',
    milestones: { total: 10, complete: 3, overdue: 0 },
    risks: { p1: 1, p2: 0, total: 1 },
    activeBreaches: 0, slaCompliance: 92,
    team: { total: 98, contractors: 3 },
    agent: null,
    keyIssues: ['Labor shortage risk (monitoring)', 'CO-0090 approved -- cable tray rerouting'],
    nextMilestone: { name: 'Foundation Pour Complete', date: '2026-05-15', status: 'on-track' as const },
  },
  {
    id: 'PRJ-005', name: 'New Albany', program: 'Southeast', location: 'New Albany, OH', phase: 'Early Construction',
    completion: 28, health: 'on-track' as const,
    cpi: 0.98, spi: 0.96, eac: '$78M', bac: '$76M',
    milestones: { total: 12, complete: 2, overdue: 0 },
    risks: { p1: 0, p2: 1, total: 1 },
    activeBreaches: 0, slaCompliance: 95,
    team: { total: 72, contractors: 2 },
    agent: 'A-301',
    keyIssues: ['Permit delay risk (Franklin County)', 'On track overall'],
    nextMilestone: { name: 'Site Grading Complete', date: '2026-05-20', status: 'on-track' as const },
  },
  {
    id: 'PRJ-006', name: 'Storey County', program: 'West', location: 'Storey County, NV', phase: 'Pre-Construction',
    completion: 19, health: 'on-track' as const,
    cpi: 0.99, spi: 0.97, eac: '$96M', bac: '$95M',
    milestones: { total: 15, complete: 2, overdue: 0 },
    risks: { p1: 0, p2: 1, total: 1 },
    activeBreaches: 0, slaCompliance: 98,
    team: { total: 45, contractors: 1 },
    agent: null,
    keyIssues: ['Seismic study in progress'],
    nextMilestone: { name: 'Design Review Complete', date: '2026-05-25', status: 'on-track' as const },
  },
  {
    id: 'PRJ-007', name: 'De Soto', program: 'Central', location: 'De Soto, KS', phase: 'Construction',
    completion: 41, health: 'at-risk' as const,
    cpi: 0.94, spi: 0.88, eac: '$72M', bac: '$68M',
    milestones: { total: 11, complete: 3, overdue: 1 },
    risks: { p1: 1, p2: 0, total: 2 },
    activeBreaches: 1, slaCompliance: 80,
    team: { total: 88, contractors: 3 },
    agent: 'A-301',
    keyIssues: ['Easement dispute -- legal action pending', 'Budget overrun from legal costs'],
    nextMilestone: { name: 'Easement Resolution', date: '2026-05-12', status: 'at-risk' as const },
  },
  {
    id: 'PRJ-008', name: 'Midlothian', program: 'Northeast', location: 'Midlothian, TX', phase: 'Pre-Construction',
    completion: 22, health: 'on-track' as const,
    cpi: 0.99, spi: 0.98, eac: '$55M', bac: '$54M',
    milestones: { total: 13, complete: 2, overdue: 0 },
    risks: { p1: 0, p2: 0, total: 0 },
    activeBreaches: 0, slaCompliance: 100,
    team: { total: 38, contractors: 1 },
    agent: null,
    keyIssues: ['On track -- no significant issues'],
    nextMilestone: { name: 'Permitting Submission', date: '2026-05-28', status: 'on-track' as const },
  },
]

const healthConfig = {
  'on-track': {
    label: 'On Track',
    color: 'text-green',
    bg: 'bg-green-bg',
    border: 'border-green/30',
    dot: 'bg-green',
  },
  'at-risk': {
    label: 'At Risk',
    color: 'text-amber',
    bg: 'bg-amber-bg',
    border: 'border-amber/30',
    dot: 'bg-amber',
  },
  critical: {
    label: 'Critical',
    color: 'text-red',
    bg: 'bg-red-bg',
    border: 'border-red/30',
    dot: 'bg-red',
  },
  overdue: {
    label: 'Overdue',
    color: 'text-red',
    bg: 'bg-red-bg',
    border: 'border-red/30',
    dot: 'bg-red',
  },
}

const REGION_LABELS: Record<RegionFilterValue, string> = {
  all: 'All Regions',
  southeast: 'Southeast',
  central: 'Central',
  west: 'West',
  northeast: 'Northeast',
}

function projectInitials(name: string) {
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return name.slice(0, 2).toUpperCase()
}

type HealthFilter = 'all' | 'on-track' | 'at-risk' | 'critical'

export default function ProjectHealthPage() {
  const { aiEnabled } = useAI()
  const { regionFilter } = useRegionFilter()
  const { healthRows: userProjects, reload } = useProjectStore()
  const [filter, setFilter] = React.useState<HealthFilter>('all')
  const [expandedProject, setExpandedProject] = React.useState<string | null>(null)

  React.useEffect(() => {
    reload()
  }, [reload])

  const allProjects: ProjectHealthRow[] = React.useMemo(
    () => [...userProjects, ...projectsData],
    [userProjects],
  )

  const programFiltered = allProjects.filter((p) =>
    projectMatchesRegionFilter(p.program, regionFilter),
  )

  const filtered = filter === 'all' ? programFiltered : programFiltered.filter((p) => p.health === filter)

  const portfolioStats = React.useMemo(() => {
    const n = programFiltered.length || 1
    return {
      avgCpi: programFiltered.reduce((s, p) => s + p.cpi, 0) / n,
      avgSpi: programFiltered.reduce((s, p) => s + p.spi, 0) / n,
      avgSla: Math.round(programFiltered.reduce((s, p) => s + p.slaCompliance, 0) / n),
      breaches: programFiltered.reduce((s, p) => s + p.activeBreaches, 0),
      userCreated: programFiltered.filter((p) => p.isUserCreated).length,
    }
  }, [programFiltered])

  const summaryCards = [
    {
      key: 'all' as HealthFilter,
      label: 'All Projects',
      sub: `${REGION_LABELS[regionFilter]} portfolio`,
      count: programFiltered.length,
      icon: Building2,
      iconBg: 'bg-gold/10',
      iconColor: 'text-gold',
      valueColor: 'text-foreground',
      labelColor: 'text-muted-foreground',
    },
    {
      key: 'critical' as HealthFilter,
      label: 'Critical',
      sub: 'Immediate attention',
      count: programFiltered.filter((p) => p.health === 'critical').length,
      icon: AlertTriangle,
      iconBg: 'bg-red/10',
      iconColor: 'text-red',
      valueColor: 'text-red',
      labelColor: 'text-red',
    },
    {
      key: 'at-risk' as HealthFilter,
      label: 'At Risk',
      sub: 'Watch list',
      count: programFiltered.filter((p) => p.health === 'at-risk').length,
      icon: Clock,
      iconBg: 'bg-amber/10',
      iconColor: 'text-amber',
      valueColor: 'text-amber',
      labelColor: 'text-amber',
    },
    {
      key: 'on-track' as HealthFilter,
      label: 'On Track',
      sub: 'Meeting targets',
      count: programFiltered.filter((p) => p.health === 'on-track').length,
      icon: CheckCircle2,
      iconBg: 'bg-green/10',
      iconColor: 'text-green',
      valueColor: 'text-green',
      labelColor: 'text-green',
    },
  ]

  return (
    <AppShell title="Project Health Dashboard" subtitle="Comprehensive project status overview" activeHref="/projects">
      <div className="space-y-4 sm:space-y-6 w-full">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-[11px] text-muted-foreground">
            {programFiltered.length} project{programFiltered.length !== 1 ? 's' : ''} · CPI {portfolioStats.avgCpi.toFixed(2)} avg · SPI {portfolioStats.avgSpi.toFixed(2)} avg · {portfolioStats.breaches} SLA breach{portfolioStats.breaches !== 1 ? 'es' : ''}
          </p>
          <Button asChild size="sm" className="h-9 gap-1.5 bg-gold text-navy font-semibold hover:bg-gold/90 shrink-0">
            <Link href="/projects/new">
              <Plus className="w-3.5 h-3.5" />
              New Project
            </Link>
          </Button>
        </div>

        {/* Summary strip — matches SLA / Controls pattern */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          {summaryCards.map((card, i) => {
            const isActive = filter === card.key
            const Icon = card.icon
            return (
              <FadeUp key={card.key} delay={i * 0.06}>
                <button
                  type="button"
                  onClick={() => setFilter(card.key)}
                  className={cn(
                    'w-full text-left bg-card rounded-lg border p-3 shadow-[var(--shadow-sm)] transition-all',
                    isActive ? 'border-gold ring-1 ring-gold/20' : 'border-border hover:border-gold/30',
                  )}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className={cn('w-7 h-7 rounded-md flex items-center justify-center shrink-0', card.iconBg)}>
                      <Icon className={cn('w-3.5 h-3.5', card.iconColor)} />
                    </div>
                    <span className={cn('text-[10px] font-semibold uppercase tracking-wider', card.labelColor)}>
                      {card.label}
                    </span>
                  </div>
                  <p className={cn('text-xl font-bold font-mono tracking-tight leading-none', card.valueColor)}>
                    <AnimNum value={String(card.count)} delay={i * 80 + 120} />
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-1">{card.sub}</p>
                </button>
              </FadeUp>
            )
          })}
        </div>

        {/* Project register */}
        <div className="bg-card rounded-xl border border-border shadow-[var(--shadow-sm)] overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-line">
            <div>
              <h3 className="text-sm font-semibold text-foreground">Project Register</h3>
              <p className="text-[11px] text-muted-foreground mt-0.5">{filtered.length} shown</p>
            </div>
            {filter !== 'all' && (
              <button
                type="button"
                onClick={() => setFilter('all')}
                className="text-[11px] font-medium text-gold hover:text-gold/80"
              >
                Clear filter
              </button>
            )}
          </div>

          <div className="hidden lg:grid lg:grid-cols-[minmax(0,2fr)_0.6fr_0.55fr_0.55fr_0.55fr_0.5fr_100px] border-b border-line bg-muted/20">
            {['Project', 'Progress', 'CPI', 'SPI', 'SLA', 'Issues', 'Status'].map((col, i) => (
              <div
                key={col}
                className={cn(
                  'px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground',
                  i === 6 && 'text-right',
                )}
              >
                {col}
              </div>
            ))}
          </div>

          <div className="divide-y divide-line">
            <AnimatePresence mode="popLayout">
              {filtered.length === 0 ? (
                <div className="px-6 py-14 text-center">
                  <Building2 className="w-8 h-8 text-muted-foreground/40 mx-auto mb-3" />
                  <p className="text-sm font-medium text-foreground">No projects in this view</p>
                  <p className="text-[11px] text-muted-foreground mt-1">Adjust the header region filter or add a new project.</p>
                  <Button asChild size="sm" className="mt-4 bg-gold text-navy font-semibold hover:bg-gold/90">
                    <Link href="/projects/new">
                      <Plus className="w-3.5 h-3.5 mr-1" />
                      New Project
                    </Link>
                  </Button>
                </div>
              ) : (
                filtered.map((project, idx) => {
                  const hCfg = healthConfig[project.health]
                  const isExpanded = expandedProject === project.id

                  return (
                    <motion.div
                      key={project.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ delay: idx * 0.02, duration: 0.18 }}
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedProject(isExpanded ? null : project.id)}
                        className={cn(
                          'w-full grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_0.6fr_0.55fr_0.55fr_0.55fr_0.5fr_100px] items-center text-left transition-colors',
                          'hover:bg-secondary/40',
                          isExpanded && 'bg-secondary/25',
                        )}
                      >
                        <div className="px-4 sm:px-5 py-3 flex items-center gap-3 min-w-0">
                          <ChevronRight
                            className={cn(
                              'w-4 h-4 text-muted-foreground shrink-0 transition-transform',
                              isExpanded && 'rotate-90',
                            )}
                          />
                          <div className="w-8 h-8 rounded-lg bg-gold/10 border border-gold/20 flex items-center justify-center text-[10px] font-bold text-gold shrink-0">
                            {projectInitials(project.name)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-sm font-semibold text-foreground truncate">{project.name}</span>
                              {project.isUserCreated && (
                                <Badge variant="outline" className="text-[9px] h-5 border-gold/30 text-gold bg-gold/5">
                                  New
                                </Badge>
                              )}
                              <Badge variant="outline" className="text-[9px] h-5 border-line text-muted-foreground hidden sm:inline-flex">
                                {project.phase}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground mt-0.5">
                              <MapPin className="w-3 h-3 shrink-0" />
                              <span className="truncate">{project.location}</span>
                              <span className="text-muted-foreground/40">·</span>
                              <span>{project.program}</span>
                            </div>
                          </div>
                        </div>

                        <div className="px-4 py-3 hidden lg:block">
                          <span className="text-xs font-mono font-semibold text-foreground tabular-nums">
                            {project.completion}%
                          </span>
                        </div>

                        <div className="px-4 py-3 hidden lg:block">
                          <span className="text-xs font-mono font-semibold text-foreground tabular-nums">
                            {project.cpi.toFixed(2)}
                          </span>
                        </div>

                        <div className="px-4 py-3 hidden lg:block">
                          <span className="text-xs font-mono font-semibold text-foreground tabular-nums">
                            {project.spi.toFixed(2)}
                          </span>
                        </div>

                        <div className="px-4 py-3 hidden lg:block">
                          <span className="text-xs font-mono font-semibold text-foreground tabular-nums">
                            {project.slaCompliance}%
                          </span>
                        </div>

                        <div className="px-4 py-3 hidden lg:flex items-center gap-2">
                          {project.activeBreaches > 0 ? (
                            <span className="text-[11px] font-semibold text-red font-mono">{project.activeBreaches}</span>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                          {aiEnabled && project.agent && (
                            <Badge variant="outline" className="text-[9px] font-mono border-line text-muted-foreground h-5">
                              <Bot className="w-3 h-3 mr-0.5" />
                              {project.agent}
                            </Badge>
                          )}
                        </div>

                        <div className="px-4 py-3 flex justify-end">
                          <Badge variant="outline" className={cn('text-[10px] font-medium', hCfg.color, hCfg.border, hCfg.bg)}>
                            {hCfg.label}
                          </Badge>
                        </div>
                      </button>

                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.18 }}
                            className="overflow-hidden border-t border-line bg-secondary/20"
                          >
                            <div className="px-4 sm:px-5 py-4 grid grid-cols-1 md:grid-cols-3 gap-3">
                              <div className="p-4 rounded-xl border border-line bg-card">
                                <div className="flex items-center gap-2 mb-2">
                                  <DollarSign className="w-3.5 h-3.5 text-gold" />
                                  <span className="text-xs font-semibold text-foreground">Budget</span>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <p className="text-[10px] text-muted-foreground uppercase">BAC</p>
                                    <p className="text-base font-mono font-bold text-foreground">{project.bac}</p>
                                  </div>
                                  <div>
                                    <p className="text-[10px] text-muted-foreground uppercase">EAC</p>
                                    <p className="text-base font-mono font-bold text-foreground">{project.eac}</p>
                                  </div>
                                </div>
                              </div>

                              <div className="p-4 rounded-xl border border-line bg-card">
                                <div className="flex items-center gap-2 mb-2">
                                  <Target className="w-3.5 h-3.5 text-gold" />
                                  <span className="text-xs font-semibold text-foreground">Milestones</span>
                                </div>
                                <p className="text-[10px] text-muted-foreground uppercase">Complete</p>
                                <p className="text-base font-mono font-bold text-foreground mb-2">
                                  {project.milestones.complete}/{project.milestones.total}
                                </p>
                                <p className="text-[10px] text-muted-foreground">Next: {project.nextMilestone.name}</p>
                                <p className="text-[10px] text-muted-foreground mt-0.5">{project.nextMilestone.date}</p>
                              </div>

                              <div className="p-4 rounded-xl border border-line bg-card">
                                <div className="flex items-center gap-2 mb-2">
                                  <Users className="w-3.5 h-3.5 text-gold" />
                                  <span className="text-xs font-semibold text-foreground">Team & Risks</span>
                                </div>
                                <p className="text-sm text-foreground">
                                  {project.team.total}{' '}
                                  <span className="text-muted-foreground text-xs">({project.team.contractors} contractors)</span>
                                </p>
                                <div className="flex flex-wrap gap-1.5 mt-2">
                                  {project.risks.p1 > 0 && (
                                    <span className="text-[10px] px-1.5 py-0.5 rounded border border-red/30 bg-red-bg text-red">{project.risks.p1} P1</span>
                                  )}
                                  {project.risks.p2 > 0 && (
                                    <span className="text-[10px] px-1.5 py-0.5 rounded border border-amber/30 bg-amber-bg text-amber">{project.risks.p2} P2</span>
                                  )}
                                  {project.risks.total === 0 && (
                                    <span className="text-[10px] px-1.5 py-0.5 rounded border border-green/30 bg-green-bg text-green">No risks</span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="px-4 sm:px-5 pb-4">
                              <div className="p-4 rounded-xl border border-line bg-card">
                                <div className="flex items-center gap-2 mb-2">
                                  <Zap className="w-3.5 h-3.5 text-gold" />
                                  <span className="text-xs font-semibold text-foreground">Key Issues</span>
                                </div>
                                <ul className="space-y-1">
                                  {project.keyIssues.map((issue, i) => (
                                    <li key={i} className="text-[11px] text-muted-foreground flex gap-2">
                                      <span className="text-gold shrink-0">·</span>
                                      <span>{issue}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  )
                })
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
