'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Building2,
  ChevronRight,
  Loader2,
  MapPin,
  Users,
  DollarSign,
  Target,
  ShieldCheck,
  CalendarDays,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { AppShell } from '@/components/app-shell'
import { cn } from '@/lib/utils'
import { USERS } from '@/lib/governance-data'
import { CURRENT_USER } from '@/hooks/use-pip-store'
import {
  PROJECT_PROGRAMS,
  buildUserProject,
  saveNewProject,
  deriveProjectCode,
  type ProjectPhase,
  type ProjectHealth,
  type ProjectProgram,
} from '@/lib/project-store'

const PHASES: ProjectPhase[] = [
  'Pre-Construction',
  'Early Construction',
  'Construction',
  'Closeout',
]

const HEALTH_OPTIONS: { value: ProjectHealth; label: string; desc: string }[] = [
  { value: 'on-track', label: 'On Track', desc: 'Baseline green — no active escalations' },
  { value: 'at-risk', label: 'At Risk', desc: 'Watch items present — PM oversight needed' },
  { value: 'critical', label: 'Critical', desc: 'Active breaches or schedule/cost pressure' },
]

const ease = [0.25, 0.1, 0.25, 1] as const

const labelCls = 'text-[11px] font-semibold uppercase tracking-wide text-muted-foreground'
const inputCls =
  'w-full px-3 py-2 rounded-lg border border-line bg-background text-foreground text-[12.5px] placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold/50 transition-all'
const selectCls = inputCls

function SectionCard({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ElementType
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="bg-card rounded-xl border border-line shadow-sm overflow-hidden">
      <div className="px-4 py-2.5 border-b border-line flex items-center gap-2">
        <Icon className="w-3.5 h-3.5 text-gold shrink-0" />
        <span className="text-[10px] font-bold uppercase tracking-widest text-gold">{title}</span>
      </div>
      <div className="p-4 space-y-3.5">{children}</div>
    </div>
  )
}

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string
  required?: boolean
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1">
      <label className={labelCls}>
        {label}
        {required && <span className="text-gold ml-0.5">*</span>}
      </label>
      {children}
      {hint && <p className="text-[10px] text-muted-foreground">{hint}</p>}
    </div>
  )
}

export default function NewProjectPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = React.useState(false)
  const [formData, setFormData] = React.useState({
    name: '',
    code: '',
    program: 'Southeast' as ProjectProgram,
    location: '',
    phase: 'Pre-Construction' as ProjectPhase,
    description: '',
    bac: '',
    ownerId: CURRENT_USER.id,
    health: 'on-track' as ProjectHealth,
    teamTotal: '80',
    contractorCount: '3',
    keyIssues: '',
    nextMilestoneName: '',
    nextMilestoneDate: '',
  })

  const set = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const autoCode = formData.code || (formData.name ? deriveProjectCode(formData.name) : '—')
  const bacNum = parseFloat(formData.bac) || 0
  const teamNum = parseInt(formData.teamTotal, 10) || 0
  const contractorNum = parseInt(formData.contractorCount, 10) || 0
  const owner = USERS.find((u) => u.id === formData.ownerId)

  const stepDone = [
    !!(formData.name.trim() && formData.location.trim() && formData.program),
    bacNum > 0 && teamNum > 0,
    true,
  ]
  const completedCount = stepDone.filter(Boolean).length

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name.trim() || !formData.location.trim() || bacNum <= 0) {
      toast.error('Complete required fields', { description: 'Name, location, and budget are required.' })
      return
    }

    setIsLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 600))

    const project = buildUserProject({
      name: formData.name,
      code: formData.code,
      program: formData.program,
      location: formData.location,
      phase: formData.phase,
      description: formData.description,
      bac: bacNum,
      ownerId: formData.ownerId,
      ownerName: owner?.name ?? CURRENT_USER.name,
      health: formData.health,
      teamTotal: teamNum,
      contractorCount: contractorNum,
      keyIssues: formData.keyIssues
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      nextMilestoneName: formData.nextMilestoneName,
      nextMilestoneDate: formData.nextMilestoneDate,
      createdById: CURRENT_USER.id,
      createdByName: CURRENT_USER.name,
    })

    saveNewProject(project)
    setIsLoading(false)

    toast.success('Project created', {
      description: `${project.name} (${project.id}) is now on the Project Health dashboard.`,
    })
    router.push('/projects')
  }

  const steps = [
    { label: 'Project identity', icon: Building2, done: stepDone[0] },
    { label: 'Budget & team', icon: DollarSign, done: stepDone[1] },
    { label: 'Health & milestones', icon: Target, done: stepDone[2] },
  ]

  return (
    <AppShell
      title="New Project"
      subtitle="Register portfolio project details"
      activeHref="/projects"
    >
      <div className="-mx-2 sm:-mx-3 lg:-mx-4 -my-3 sm:-my-4 lg:-my-5 flex flex-col min-h-[calc(100vh-3.5rem)] bg-background">
        <div className="flex items-center gap-2 px-4 sm:px-5 py-2.5 border-b border-line bg-card text-[12px] text-muted-foreground shrink-0">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-1.5 hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => router.push('/projects')} className="hover:text-foreground transition-colors">
            Project Health
          </button>
          <ChevronRight className="w-3 h-3 opacity-40" />
          <span className="text-foreground font-medium">New Project</span>
        </div>

        <div className="flex flex-1 min-h-0 overflow-hidden">
          <div className="hidden lg:flex w-[17rem] xl:w-72 shrink-0 border-r border-line bg-card flex-col gap-3 px-4 py-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease }}
              className="rounded-xl border border-gold/30 bg-gold/5 p-3"
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-lg bg-gold/15 flex items-center justify-center shrink-0">
                  <Building2 className="w-4 h-4 text-gold" />
                </div>
                <span className="text-[9px] font-bold uppercase tracking-widest text-gold bg-gold/15 border border-gold/25 px-2 py-0.5 rounded-full">
                  New Project
                </span>
              </div>
              <p className="text-[12px] font-bold text-foreground leading-snug">
                {formData.name.trim() || 'Untitled Project'}
              </p>
              <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed line-clamp-3">
                Register location, program, budget, and baseline health for the Project Health dashboard.
              </p>
              {formData.name.trim() && (
                <div className="mt-2 flex flex-wrap gap-1">
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-background border border-line text-muted-foreground">
                    {autoCode}
                  </span>
                  {formData.location && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-background border border-line text-muted-foreground inline-flex items-center gap-1">
                      <MapPin className="w-2.5 h-2.5" />
                      {formData.location}
                    </span>
                  )}
                </div>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: 0.05, ease }}
              className="rounded-xl border border-line bg-background p-3 space-y-2"
            >
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
                <ShieldCheck className="w-3 h-3" /> Progress
              </p>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1 rounded-full bg-secondary overflow-hidden">
                  <div
                    className="h-full bg-gold rounded-full transition-all duration-300"
                    style={{ width: `${(completedCount / steps.length) * 100}%` }}
                  />
                </div>
                <span className="text-[10px] font-mono text-muted-foreground">
                  {completedCount}/{steps.length}
                </span>
              </div>
              <div className="space-y-1.5">
                {steps.map((step) => (
                  <div key={step.label} className="flex items-center gap-2">
                    <div
                      className={cn(
                        'w-4 h-4 rounded-full flex items-center justify-center shrink-0 border',
                        step.done
                          ? 'bg-gold/15 border-gold/40 text-gold'
                          : 'bg-secondary border-line text-muted-foreground',
                      )}
                    >
                      <step.icon className="w-2.5 h-2.5" />
                    </div>
                    <span
                      className={cn(
                        'text-[10px]',
                        step.done ? 'text-foreground font-medium' : 'text-muted-foreground',
                      )}
                    >
                      {step.label}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: 0.1, ease }}
              className="rounded-xl border border-line bg-background p-3 space-y-1.5"
            >
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Snapshot</p>
              {[
                { label: 'Program', value: formData.program },
                { label: 'Phase', value: formData.phase },
                { label: 'BAC', value: bacNum > 0 ? `$${bacNum}M` : '—' },
                { label: 'Team', value: teamNum > 0 ? `${teamNum}` : '—' },
                { label: 'Owner', value: owner?.name ?? '—' },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between text-[10px] gap-2">
                  <span className="text-muted-foreground shrink-0">{row.label}</span>
                  <span className="font-medium text-foreground truncate text-right">{row.value}</span>
                </div>
              ))}
            </motion.div>
          </div>

          <form onSubmit={handleSubmit} className="flex-1 min-w-0 overflow-y-auto px-4 sm:px-5 lg:px-6 py-4">
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease }}
              className="w-full space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h1 className="text-base font-bold text-foreground leading-snug">Project details</h1>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Complete required fields to add the project to the portfolio
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="w-24 h-1 rounded-full bg-secondary overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gold transition-all duration-300"
                      style={{ width: `${(completedCount / steps.length) * 100}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-muted-foreground font-mono">
                    {completedCount}/{steps.length}
                  </span>
                </div>
              </div>

              <SectionCard icon={Building2} title="Project Identity">
                <Field label="Project name" required>
                  <input
                    className={inputCls}
                    placeholder="e.g., Henderson Substation Expansion"
                    value={formData.name}
                    onChange={(e) => set('name', e.target.value)}
                    required
                  />
                </Field>

                <div className="grid sm:grid-cols-2 gap-3">
                  <Field label="Project code" hint="Auto-generated if left blank">
                    <input
                      className={cn(inputCls, 'font-mono')}
                      placeholder={autoCode !== '—' ? autoCode : 'HDL'}
                      value={formData.code}
                      onChange={(e) => set('code', e.target.value.toUpperCase())}
                    />
                  </Field>
                  <Field label="Program / region" required>
                    <select
                      className={selectCls}
                      value={formData.program}
                      onChange={(e) => set('program', e.target.value)}
                    >
                      {PROJECT_PROGRAMS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <Field label="Location" required>
                    <input
                      className={inputCls}
                      placeholder="City, State or Region"
                      value={formData.location}
                      onChange={(e) => set('location', e.target.value)}
                      required
                    />
                  </Field>
                  <Field label="Phase">
                    <select
                      className={selectCls}
                      value={formData.phase}
                      onChange={(e) => set('phase', e.target.value)}
                    >
                      {PHASES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                <Field label="Description">
                  <textarea
                    className={cn(inputCls, 'resize-none')}
                    rows={2}
                    placeholder="Brief scope summary or gate context…"
                    value={formData.description}
                    onChange={(e) => set('description', e.target.value)}
                  />
                </Field>
              </SectionCard>

              <SectionCard icon={DollarSign} title="Budget & Team">
                <div className="grid sm:grid-cols-3 gap-3">
                  <Field label="BAC ($M)" required>
                    <input
                      type="number"
                      min="0.1"
                      step="0.1"
                      className={cn(inputCls, 'font-mono')}
                      placeholder="95"
                      value={formData.bac}
                      onChange={(e) => set('bac', e.target.value)}
                      required
                    />
                  </Field>
                  <Field label="Team size">
                    <input
                      type="number"
                      min="1"
                      className={cn(inputCls, 'font-mono')}
                      value={formData.teamTotal}
                      onChange={(e) => set('teamTotal', e.target.value)}
                    />
                  </Field>
                  <Field label="Contractors">
                    <input
                      type="number"
                      min="0"
                      className={cn(inputCls, 'font-mono')}
                      value={formData.contractorCount}
                      onChange={(e) => set('contractorCount', e.target.value)}
                    />
                  </Field>
                </div>

                <Field label="Project owner">
                  <select
                    className={selectCls}
                    value={formData.ownerId}
                    onChange={(e) => set('ownerId', e.target.value)}
                  >
                    {USERS.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} — {u.role}
                      </option>
                    ))}
                  </select>
                </Field>
              </SectionCard>

              <SectionCard icon={Target} title="Health & Milestones">
                <div className="grid gap-1.5">
                  {HEALTH_OPTIONS.map((opt) => {
                    const on = formData.health === opt.value
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => set('health', opt.value)}
                        className={cn(
                          'flex items-center gap-2.5 px-3 py-2 rounded-lg border text-left transition-all',
                          on
                            ? 'border-gold/50 bg-gold/5 ring-1 ring-gold/20'
                            : 'border-line hover:border-gold/30 hover:bg-secondary/30',
                        )}
                      >
                        <div
                          className={cn(
                            'w-3.5 h-3.5 rounded-full border-2 shrink-0',
                            on ? 'border-gold bg-gold' : 'border-muted-foreground/40',
                          )}
                        />
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-foreground">{opt.label}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{opt.desc}</p>
                        </div>
                      </button>
                    )
                  })}
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <Field label="Next milestone">
                    <input
                      className={inputCls}
                      placeholder="e.g., Foundation Pour Complete"
                      value={formData.nextMilestoneName}
                      onChange={(e) => set('nextMilestoneName', e.target.value)}
                    />
                  </Field>
                  <Field label="Target date">
                    <input
                      type="date"
                      className={inputCls}
                      value={formData.nextMilestoneDate}
                      onChange={(e) => set('nextMilestoneDate', e.target.value)}
                    />
                  </Field>
                </div>

                <Field label="Key issues (one per line)">
                  <textarea
                    className={cn(inputCls, 'resize-none')}
                    rows={2}
                    placeholder={'Permit review in progress\nContractor mobilization pending'}
                    value={formData.keyIssues}
                    onChange={(e) => set('keyIssues', e.target.value)}
                  />
                </Field>
              </SectionCard>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1 pb-2">
                <p className="text-[10px] text-muted-foreground flex items-center gap-1.5">
                  <ShieldCheck className="w-3 h-3 text-gold shrink-0" />
                  Saved locally — visible on Project Health immediately.
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => router.push('/projects')}
                    className="h-8 px-4 rounded-lg border border-line text-[12px] font-medium text-foreground hover:bg-secondary/50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading || !formData.name.trim() || !formData.location.trim() || bacNum <= 0}
                    className="h-8 px-5 rounded-lg bg-gold text-navy font-semibold text-[12px] flex items-center gap-2 hover:bg-gold/90 disabled:opacity-40 transition-colors"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Creating…
                      </>
                    ) : (
                      'Create project'
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </form>
        </div>
      </div>
    </AppShell>
  )
}
