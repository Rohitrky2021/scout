'use client'

import { useState } from 'react'
import { FiClock, FiCheckCircle, FiXCircle, FiLoader, FiChevronDown, FiChevronUp, FiRefreshCw } from 'react-icons/fi'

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

interface HistoryViewProps {
  runs: PipelineRun[]
  onRerun: (keywords: string[]) => void
  onSelectRun: (run: PipelineRun) => void
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-2 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-2 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-3 mb-1">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{line.slice(2)}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{line}</p>
      })}
    </div>
  )
}

export default function HistoryView({ runs, onRerun, onSelectRun }: HistoryViewProps) {
  const [expanded, setExpanded] = useState<string | null>(null)
  const completedRuns = runs.filter(r => r.status === 'completed' || r.status === 'failed')

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <FiCheckCircle className="w-4 h-4 text-[hsl(135,94%,60%)]" />
      case 'failed': return <FiXCircle className="w-4 h-4 text-destructive" />
      case 'running': return <FiLoader className="w-4 h-4 text-primary animate-spin" />
      default: return <FiClock className="w-4 h-4 text-muted-foreground" />
    }
  }

  if (completedRuns.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Pipeline History</h1>
          <p className="text-sm text-muted-foreground mt-1">View and review past pipeline runs</p>
        </div>
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mb-4">
            <FiClock className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="font-semibold text-lg mb-1">No pipeline history yet</h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            Completed pipeline runs will appear here. Start by running your first SEO content pipeline.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Pipeline History</h1>
        <p className="text-sm text-muted-foreground mt-1">{completedRuns.length} pipeline run{completedRuns.length !== 1 ? 's' : ''}</p>
      </div>

      <div className="space-y-3">
        {completedRuns.map((run) => (
          <div key={run.id} className="bg-card border border-border rounded-2xl shadow-lg shadow-black/10 overflow-hidden">
            <button
              onClick={() => setExpanded(expanded === run.id ? null : run.id)}
              className="w-full flex items-center gap-4 p-4 text-left hover:bg-secondary/50 transition-colors"
            >
              {getStatusIcon(run.status)}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate">{run.topic || 'Untitled Run'}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {run.createdAt} {run.duration ? ` -- ${run.duration}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${run.status === 'completed' ? 'bg-[hsl(135,94%,60%)]/15 text-[hsl(135,94%,60%)]' : 'bg-destructive/15 text-destructive'}`}>
                  {run.status}
                </span>
                {expanded === run.id ? <FiChevronUp className="w-4 h-4 text-muted-foreground" /> : <FiChevronDown className="w-4 h-4 text-muted-foreground" />}
              </div>
            </button>

            {expanded === run.id && (
              <div className="border-t border-border p-4 space-y-4">
                <div className="flex flex-wrap gap-1.5">
                  {Array.isArray(run.keywords) && run.keywords.map((kw) => (
                    <span key={kw} className="px-2 py-0.5 text-xs rounded-full bg-primary/10 text-primary">{kw}</span>
                  ))}
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {(['research', 'content', 'code', 'pr', 'notify'] as const).map((stage) => (
                    <div key={stage} className="flex items-center gap-1.5 text-xs">
                      {getStatusIcon(run.stages[stage])}
                      <span className="capitalize text-muted-foreground">{stage}</span>
                    </div>
                  ))}
                </div>

                {run.content?.title && (
                  <div className="bg-secondary/50 rounded-xl p-3">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Generated Title</p>
                    <p className="text-sm font-semibold">{run.content.title}</p>
                  </div>
                )}

                {run.research?.summary && (
                  <div className="bg-secondary/50 rounded-xl p-3">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Research Summary</p>
                    {renderMarkdown(run.research.summary)}
                  </div>
                )}

                {run.pr?.pr_url && (
                  <div className="bg-secondary/50 rounded-xl p-3">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Pull Request</p>
                    <a href={run.pr.pr_url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">{run.pr.pr_title || run.pr.pr_url}</a>
                  </div>
                )}

                <div className="flex gap-2">
                  <button onClick={() => onSelectRun(run)} className="px-3 py-1.5 rounded-lg bg-secondary text-sm font-medium hover:bg-muted transition-colors">View Details</button>
                  <button onClick={() => onRerun(run.keywords)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/15 text-primary text-sm font-medium hover:bg-primary/25 transition-colors">
                    <FiRefreshCw className="w-3 h-3" />Re-run
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
