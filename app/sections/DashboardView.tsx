'use client'

import { FiPlay, FiTrendingUp, FiCheckCircle, FiClock, FiXCircle, FiLoader, FiActivity } from 'react-icons/fi'

interface PipelineRun {
  id: string
  topic: string
  keywords: string[]
  status: 'running' | 'completed' | 'failed'
  createdAt: string
  completedAt?: string
  duration?: string
  research?: any
  content?: any
  code?: any
  pr?: any
  notification?: any
  stages: {
    research: 'pending' | 'running' | 'completed' | 'failed'
    content: 'pending' | 'running' | 'completed' | 'failed'
    code: 'pending' | 'running' | 'completed' | 'failed'
    pr: 'pending' | 'running' | 'completed' | 'failed'
    notify: 'pending' | 'running' | 'completed' | 'failed'
  }
}

interface DashboardViewProps {
  runs: PipelineRun[]
  onRunPipeline: () => void
  onSelectRun: (run: PipelineRun) => void
  statusFilter: string
  onStatusFilterChange: (filter: string) => void
  sampleMode: boolean
}

const SAMPLE_RUNS: PipelineRun[] = [
  {
    id: 'sample-1', topic: 'AI-Powered SEO Tools for Small Business', keywords: ['ai seo', 'small business seo'],
    status: 'completed', createdAt: '2026-03-14 09:15', completedAt: '2026-03-14 09:18', duration: '2m 43s',
    stages: { research: 'completed', content: 'completed', code: 'completed', pr: 'completed', notify: 'completed' },
    research: { summary: 'Found 8 topics with high search volume' },
    content: { title: '10 AI SEO Tools Every Small Business Needs' },
    code: { framework: 'Next.js 14' },
    pr: { pr_url: 'https://github.com/example/repo/pull/42', pr_number: '42' },
  },
  {
    id: 'sample-2', topic: 'Voice Search Optimization Guide', keywords: ['voice search', 'voice seo'],
    status: 'completed', createdAt: '2026-03-13 14:30', completedAt: '2026-03-13 14:34', duration: '3m 12s',
    stages: { research: 'completed', content: 'completed', code: 'completed', pr: 'pending', notify: 'pending' },
    content: { title: 'The Complete Voice Search Optimization Guide' },
  },
  {
    id: 'sample-3', topic: 'Core Web Vitals 2026', keywords: ['core web vitals', 'page speed'],
    status: 'running', createdAt: '2026-03-14 10:00',
    stages: { research: 'completed', content: 'running', code: 'pending', pr: 'pending', notify: 'pending' },
  },
  {
    id: 'sample-4', topic: 'E-commerce SEO Checklist', keywords: ['ecommerce seo'],
    status: 'failed', createdAt: '2026-03-12 11:00', duration: '0m 45s',
    stages: { research: 'completed', content: 'failed', code: 'pending', pr: 'pending', notify: 'pending' },
  },
]

export default function DashboardView({ runs, onRunPipeline, onSelectRun, statusFilter, onStatusFilterChange, sampleMode }: DashboardViewProps) {
  const displayRuns = sampleMode ? SAMPLE_RUNS : runs
  const filteredRuns = statusFilter === 'all' ? displayRuns : displayRuns.filter(r => r.status === statusFilter)
  const totalRuns = displayRuns.length
  const activeRuns = displayRuns.filter(r => r.status === 'running').length
  const completedRuns = displayRuns.filter(r => r.status === 'completed').length
  const successRate = totalRuns > 0 ? Math.round((completedRuns / totalRuns) * 100) : 0

  const metrics = [
    { label: 'Total Runs', value: totalRuns, icon: FiTrendingUp, color: 'text-primary' },
    { label: 'Active', value: activeRuns, icon: FiLoader, color: 'text-[hsl(191,97%,70%)]' },
    { label: 'Success Rate', value: `${successRate}%`, icon: FiCheckCircle, color: 'text-[hsl(135,94%,60%)]' },
    { label: 'Avg Time', value: sampleMode ? '2m 53s' : '--', icon: FiClock, color: 'text-[hsl(31,100%,65%)]' },
  ]

  const filters = [
    { id: 'all', label: 'All' },
    { id: 'running', label: 'Running' },
    { id: 'completed', label: 'Completed' },
    { id: 'failed', label: 'Failed' },
  ]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed': return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[hsl(135,94%,60%)]/15 text-[hsl(135,94%,60%)] text-xs font-medium"><FiCheckCircle className="w-3 h-3" />Completed</span>
      case 'running': return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/15 text-primary text-xs font-medium"><FiLoader className="w-3 h-3 animate-spin" />Running</span>
      case 'failed': return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-destructive/15 text-destructive text-xs font-medium"><FiXCircle className="w-3 h-3" />Failed</span>
      default: return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-xs font-medium">{status}</span>
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Monitor your SEO content pipeline</p>
        </div>
        <button onClick={onRunPipeline} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary/80 transition-all shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30">
          <FiPlay className="w-4 h-4" />Run Pipeline
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => {
          const Icon = m.icon
          return (
            <div key={m.label} className="bg-card border border-border rounded-2xl p-4 shadow-lg shadow-black/10">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-secondary flex items-center justify-center ${m.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">{m.label}</p>
                  <p className="text-xl font-bold tracking-tight">{m.value}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
        <div className="bg-card border border-border rounded-2xl shadow-lg shadow-black/10 overflow-hidden">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h2 className="font-semibold text-sm">Pipeline Runs</h2>
            <div className="flex gap-1 bg-secondary rounded-lg p-0.5">
              {filters.map(f => (
                <button key={f.id} onClick={() => onStatusFilterChange(f.id)} className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${statusFilter === f.id ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {filteredRuns.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center px-4">
              <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center mb-3">
                <FiTrendingUp className="w-7 h-7 text-muted-foreground" />
              </div>
              <h3 className="font-semibold mb-1">No pipeline runs yet</h3>
              <p className="text-sm text-muted-foreground max-w-xs mb-4">Start your first SEO content pipeline to see results here</p>
              <button onClick={onRunPipeline} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary/80 transition-colors">
                <FiPlay className="w-3.5 h-3.5" />Run Pipeline
              </button>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filteredRuns.map((run) => (
                <button key={run.id} onClick={() => onSelectRun(run)} className="w-full flex items-center gap-4 p-4 text-left hover:bg-secondary/50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{run.topic || `Run ${run.id.slice(0, 8)}`}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{run.createdAt}</p>
                  </div>
                  {getStatusBadge(run.status)}
                  {run.duration && <span className="text-xs text-muted-foreground hidden sm:block">{run.duration}</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="bg-card border border-border rounded-2xl shadow-lg shadow-black/10 overflow-hidden">
          <div className="p-4 border-b border-border flex items-center gap-2">
            <FiActivity className="w-4 h-4 text-primary" />
            <h2 className="font-semibold text-sm">Activity Feed</h2>
          </div>
          <div className="p-4 space-y-3 max-h-[420px] overflow-y-auto">
            {displayRuns.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No activity yet</p>
            ) : (
              displayRuns.slice(0, 8).map((run, idx) => (
                <div key={`${run.id}-${idx}`} className="flex items-start gap-3">
                  <div className="mt-0.5">
                    {run.status === 'completed' ? <FiCheckCircle className="w-4 h-4 text-[hsl(135,94%,60%)]" /> :
                     run.status === 'running' ? <FiLoader className="w-4 h-4 text-primary animate-spin" /> :
                     <FiXCircle className="w-4 h-4 text-destructive" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{run.topic || `Run ${run.id.slice(0, 8)}`}</p>
                    <p className="text-xs text-muted-foreground">{run.status === 'completed' ? `Completed in ${run.duration || 'N/A'}` : run.status === 'running' ? 'In progress...' : 'Failed'}</p>
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">{run.createdAt?.split(' ')[1] || ''}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
