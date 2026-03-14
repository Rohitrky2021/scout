'use client'

import { useState } from 'react'
import { FiSearch, FiFileText, FiCode, FiGitPullRequest, FiBell, FiCheckCircle, FiLoader, FiClock, FiXCircle, FiCopy, FiEye, FiEdit3, FiChevronDown, FiChevronUp, FiRefreshCw, FiExternalLink, FiFolder } from 'react-icons/fi'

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

interface PipelineExecutionViewProps {
  currentRun: PipelineRun | null
  onCreatePR: (repoOwner: string, repoName: string, branch: string, prTitle: string) => void
  onNotifyTeam: (slackChannel: string, notionDbId: string) => void
  onRegenerate: (stage: string) => void
  prLoading: boolean
  notifyLoading: boolean
  activeAgentId: string | null
  statusMessage: string
  githubDefaults: { owner: string; repo: string; branch: string }
  slackDefaults: { channel: string }
  notionDefaults: { dbId: string }
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-2 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-2 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-3 mb-1">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) {
          const parts = line.slice(2).split(/\*\*(.*?)\*\*/g)
          return (
            <li key={i} className="ml-4 list-disc text-sm">
              {parts.length === 1 ? parts[0] : parts.map((p, j) => j % 2 === 1 ? <strong key={j} className="font-semibold">{p}</strong> : p)}
            </li>
          )
        }
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{line.replace(/^\d+\.\s/, '')}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        const parts = line.split(/\*\*(.*?)\*\*/g)
        return <p key={i} className="text-sm">{parts.length === 1 ? parts[0] : parts.map((p, j) => j % 2 === 1 ? <strong key={j} className="font-semibold">{p}</strong> : p)}</p>
      })}
    </div>
  )
}

const STAGES = [
  { key: 'research', label: 'Research', icon: FiSearch },
  { key: 'content', label: 'Content', icon: FiFileText },
  { key: 'code', label: 'Code', icon: FiCode },
  { key: 'pr', label: 'PR', icon: FiGitPullRequest },
  { key: 'notify', label: 'Notify', icon: FiBell },
] as const

export default function PipelineExecutionView({
  currentRun, onCreatePR, onNotifyTeam, onRegenerate,
  prLoading, notifyLoading, activeAgentId, statusMessage,
  githubDefaults, slackDefaults, notionDefaults,
}: PipelineExecutionViewProps) {
  const [contentView, setContentView] = useState<'preview' | 'raw'>('preview')
  const [expandedTopics, setExpandedTopics] = useState<Record<number, boolean>>({})
  const [showPRForm, setShowPRForm] = useState(false)
  const [showNotifyForm, setShowNotifyForm] = useState(false)
  const [prForm, setPrForm] = useState({ owner: githubDefaults.owner, repo: githubDefaults.repo, branch: githubDefaults.branch, title: '' })
  const [notifyForm, setNotifyForm] = useState({ channel: slackDefaults.channel, dbId: notionDefaults.dbId })
  const [copiedCode, setCopiedCode] = useState(false)

  const handleCopyCode = () => {
    const codeText = currentRun?.code?.code ?? ''
    if (codeText) {
      navigator.clipboard.writeText(codeText).catch(() => {})
      setCopiedCode(true)
      setTimeout(() => setCopiedCode(false), 2000)
    }
  }

  if (!currentRun) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mb-4">
          <FiSearch className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="font-semibold text-lg mb-1">No active pipeline</h3>
        <p className="text-sm text-muted-foreground max-w-sm">Start a new pipeline run or select one from the dashboard to view details.</p>
      </div>
    )
  }

  const research = currentRun.research
  const content = currentRun.content
  const code = currentRun.code
  const pr = currentRun.pr
  const notification = currentRun.notification
  const pipelineComplete = currentRun.stages.code === 'completed'
  const prComplete = currentRun.stages.pr === 'completed'

  const getStageIcon = (status: string) => {
    switch (status) {
      case 'completed': return <FiCheckCircle className="w-4 h-4 text-[hsl(135,94%,60%)]" />
      case 'running': return <FiLoader className="w-4 h-4 text-primary animate-spin" />
      case 'failed': return <FiXCircle className="w-4 h-4 text-destructive" />
      default: return <FiClock className="w-4 h-4 text-muted-foreground" />
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Pipeline Execution</h1>
          <p className="text-sm text-muted-foreground mt-1">{currentRun.topic || 'Processing...'}</p>
        </div>
        {statusMessage && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-medium">
            <FiLoader className="w-3 h-3 animate-spin" />{statusMessage}
          </div>
        )}
      </div>

      <div className="bg-card border border-border rounded-2xl p-4 shadow-lg shadow-black/10">
        <div className="flex items-center justify-between">
          {STAGES.map((stage, idx) => {
            const stageStatus = currentRun.stages[stage.key]
            const Icon = stage.icon
            return (
              <div key={stage.key} className="flex items-center flex-1">
                <div className="flex flex-col items-center gap-1.5">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${stageStatus === 'completed' ? 'bg-[hsl(135,94%,60%)]/15' : stageStatus === 'running' ? 'bg-primary/15' : stageStatus === 'failed' ? 'bg-destructive/15' : 'bg-secondary'}`}>
                    {stageStatus === 'running' ? <FiLoader className="w-5 h-5 text-primary animate-spin" /> : stageStatus === 'completed' ? <FiCheckCircle className="w-5 h-5 text-[hsl(135,94%,60%)]" /> : stageStatus === 'failed' ? <FiXCircle className="w-5 h-5 text-destructive" /> : <Icon className="w-5 h-5 text-muted-foreground" />}
                  </div>
                  <span className={`text-xs font-medium ${stageStatus === 'completed' ? 'text-[hsl(135,94%,60%)]' : stageStatus === 'running' ? 'text-primary' : stageStatus === 'failed' ? 'text-destructive' : 'text-muted-foreground'}`}>{stage.label}</span>
                </div>
                {idx < STAGES.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-3 rounded-full transition-all ${stageStatus === 'completed' ? 'bg-[hsl(135,94%,60%)]/40' : 'bg-border'}`} />
                )}
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-2xl shadow-lg shadow-black/10 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FiSearch className="w-4 h-4 text-primary" />
              <h3 className="font-semibold text-sm">Research</h3>
            </div>
            {currentRun.stages.research === 'completed' && (
              <button onClick={() => onRegenerate('research')} className="p-1.5 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground" title="Regenerate">
                <FiRefreshCw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="p-4 flex-1 overflow-y-auto max-h-[500px]">
            {currentRun.stages.research === 'pending' || currentRun.stages.research === 'running' ? (
              <div className="space-y-3">
                {[1, 2, 3].map(n => <div key={n} className="animate-pulse bg-muted rounded-lg h-12" />)}
              </div>
            ) : research ? (
              <div className="space-y-4">
                {research?.summary && (
                  <div className="bg-secondary/50 rounded-xl p-3">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Summary</p>
                    {renderMarkdown(research.summary)}
                  </div>
                )}
                {Array.isArray(research?.topics) && research.topics.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2">Topics ({research.topics.length})</p>
                    <div className="space-y-2">
                      {research.topics.map((t: any, i: number) => (
                        <div key={i} className="border border-border rounded-xl overflow-hidden">
                          <button onClick={() => setExpandedTopics(prev => ({ ...prev, [i]: !prev[i] }))} className="w-full flex items-center justify-between p-3 text-left hover:bg-secondary/50 transition-colors">
                            <span className="text-sm font-medium truncate flex-1">{t?.topic ?? 'Untitled'}</span>
                            {expandedTopics[i] ? <FiChevronUp className="w-3.5 h-3.5 text-muted-foreground" /> : <FiChevronDown className="w-3.5 h-3.5 text-muted-foreground" />}
                          </button>
                          {expandedTopics[i] && (
                            <div className="px-3 pb-3 space-y-1.5 border-t border-border pt-2">
                              <div className="flex justify-between text-xs"><span className="text-muted-foreground">Volume</span><span className="font-medium">{t?.search_volume ?? 'N/A'}</span></div>
                              <div className="flex justify-between text-xs"><span className="text-muted-foreground">Competition</span><span className="font-medium">{t?.competition ?? 'N/A'}</span></div>
                              <p className="text-xs text-muted-foreground">{t?.content_gap ?? ''}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {Array.isArray(research?.keyword_clusters) && research.keyword_clusters.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2">Keyword Clusters</p>
                    <div className="space-y-2">
                      {research.keyword_clusters.map((c: any, i: number) => (
                        <div key={i} className="bg-secondary/50 rounded-xl p-3">
                          <p className="text-xs font-semibold mb-1.5">{c?.cluster_name ?? 'Cluster'}</p>
                          <div className="flex flex-wrap gap-1">
                            {Array.isArray(c?.keywords) && c.keywords.map((kw: string, j: number) => (
                              <span key={j} className="px-2 py-0.5 text-xs rounded-full bg-primary/10 text-primary">{kw}</span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : <p className="text-sm text-muted-foreground">No research data</p>}
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl shadow-lg shadow-black/10 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FiFileText className="w-4 h-4 text-[hsl(326,100%,68%)]" />
              <h3 className="font-semibold text-sm">Content</h3>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => setContentView('preview')} className={`p-1.5 rounded-lg transition-colors ${contentView === 'preview' ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground'}`} title="Preview">
                <FiEye className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => setContentView('raw')} className={`p-1.5 rounded-lg transition-colors ${contentView === 'raw' ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground'}`} title="Raw">
                <FiEdit3 className="w-3.5 h-3.5" />
              </button>
              {currentRun.stages.content === 'completed' && (
                <button onClick={() => onRegenerate('content')} className="p-1.5 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground" title="Regenerate">
                  <FiRefreshCw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
          <div className="p-4 flex-1 overflow-y-auto max-h-[500px]">
            {currentRun.stages.content === 'pending' || currentRun.stages.content === 'running' ? (
              <div className="space-y-3">
                <div className="animate-pulse bg-muted rounded-lg h-6 w-3/4" />
                <div className="animate-pulse bg-muted rounded-lg h-4 w-full" />
                <div className="animate-pulse bg-muted rounded-lg h-4 w-5/6" />
                <div className="animate-pulse bg-muted rounded-lg h-32" />
              </div>
            ) : content ? (
              <div className="space-y-4">
                {content?.title && <h2 className="text-lg font-bold tracking-tight">{content.title}</h2>}
                {content?.meta_description && (
                  <div className="bg-secondary/50 rounded-xl p-3">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Meta Description</p>
                    <p className="text-sm italic">{content.meta_description}</p>
                  </div>
                )}
                {Array.isArray(content?.headers) && content.headers.length > 0 && (
                  <div className="bg-secondary/50 rounded-xl p-3">
                    <p className="text-xs font-medium text-muted-foreground mb-1.5">Headers</p>
                    {content.headers.map((h: string, i: number) => (
                      <p key={i} className="text-sm font-medium">{h}</p>
                    ))}
                  </div>
                )}
                {content?.blog_content && (
                  contentView === 'preview' ? renderMarkdown(content.blog_content) : (
                    <pre className="text-xs bg-secondary/50 p-3 rounded-xl overflow-x-auto whitespace-pre-wrap font-mono">{content.blog_content}</pre>
                  )
                )}
                {Array.isArray(content?.internal_links) && content.internal_links.length > 0 && (
                  <div className="bg-secondary/50 rounded-xl p-3">
                    <p className="text-xs font-medium text-muted-foreground mb-1.5">Internal Links</p>
                    {content.internal_links.map((l: any, i: number) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <FiExternalLink className="w-3 h-3 text-primary flex-shrink-0" />
                        <span className="text-primary">{l?.anchor_text ?? ''}</span>
                        <span className="text-muted-foreground text-xs">{l?.suggested_url ?? ''}</span>
                      </div>
                    ))}
                  </div>
                )}
                {content?.schema_markup && (
                  <div className="bg-secondary/50 rounded-xl p-3">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Schema Markup</p>
                    <pre className="text-xs font-mono overflow-x-auto whitespace-pre-wrap">{content.schema_markup}</pre>
                  </div>
                )}
              </div>
            ) : <p className="text-sm text-muted-foreground">No content data</p>}
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl shadow-lg shadow-black/10 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FiCode className="w-4 h-4 text-[hsl(191,97%,70%)]" />
              <h3 className="font-semibold text-sm">Code</h3>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={handleCopyCode} className="p-1.5 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground" title="Copy code">
                {copiedCode ? <FiCheckCircle className="w-3.5 h-3.5 text-[hsl(135,94%,60%)]" /> : <FiCopy className="w-3.5 h-3.5" />}
              </button>
              {currentRun.stages.code === 'completed' && (
                <button onClick={() => onRegenerate('code')} className="p-1.5 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground" title="Regenerate">
                  <FiRefreshCw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
          <div className="p-4 flex-1 overflow-y-auto max-h-[500px]">
            {currentRun.stages.code === 'pending' || currentRun.stages.code === 'running' ? (
              <div className="space-y-3">
                {[95, 70, 85, 60, 78].map((w, n) => <div key={n} className="animate-pulse bg-muted rounded-lg h-4" style={{ width: `${w}%` }} />)}
              </div>
            ) : code ? (
              <div className="space-y-4">
                {code?.file_name && (
                  <div className="flex items-center gap-2">
                    <FiFileText className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-sm font-mono">{code.file_name}</span>
                    {code?.framework && <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">{code.framework}</span>}
                  </div>
                )}
                {Array.isArray(code?.file_tree) && code.file_tree.length > 0 && (
                  <div className="bg-secondary/50 rounded-xl p-3">
                    <div className="flex items-center gap-1.5 mb-2">
                      <FiFolder className="w-3.5 h-3.5 text-muted-foreground" />
                      <p className="text-xs font-medium text-muted-foreground">File Tree</p>
                    </div>
                    {code.file_tree.map((f: string, i: number) => (
                      <p key={i} className="text-xs font-mono text-muted-foreground ml-4">{f}</p>
                    ))}
                  </div>
                )}
                {code?.code && (
                  <pre className="text-xs bg-[hsl(231,18%,10%)] p-4 rounded-xl overflow-x-auto whitespace-pre-wrap font-mono text-[hsl(191,97%,70%)] leading-relaxed border border-border">{code.code}</pre>
                )}
                {code?.structured_data && (
                  <div className="bg-secondary/50 rounded-xl p-3">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Structured Data</p>
                    <pre className="text-xs font-mono overflow-x-auto whitespace-pre-wrap">{code.structured_data}</pre>
                  </div>
                )}
              </div>
            ) : <p className="text-sm text-muted-foreground">No code data</p>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-2xl p-5 shadow-lg shadow-black/10">
          <div className="flex items-center gap-2 mb-4">
            <FiGitPullRequest className="w-5 h-5 text-[hsl(31,100%,65%)]" />
            <h3 className="font-semibold">Create Pull Request</h3>
          </div>
          {pr ? (
            <div className="space-y-3">
              <div className="bg-[hsl(135,94%,60%)]/10 border border-[hsl(135,94%,60%)]/20 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <FiCheckCircle className="w-4 h-4 text-[hsl(135,94%,60%)]" />
                  <span className="text-sm font-semibold text-[hsl(135,94%,60%)]">PR Created</span>
                </div>
                {pr?.pr_title && <p className="text-sm font-medium">{pr.pr_title}</p>}
                <div className="grid grid-cols-2 gap-2 mt-2 text-xs text-muted-foreground">
                  {pr?.branch_name && <div>Branch: <span className="text-foreground font-mono">{pr.branch_name}</span></div>}
                  {pr?.pr_number && <div>PR #{pr.pr_number}</div>}
                  {pr?.pr_status && <div>Status: {pr.pr_status}</div>}
                  {pr?.commit_sha && <div>SHA: <span className="font-mono">{String(pr.commit_sha).slice(0, 7)}</span></div>}
                </div>
                {pr?.pr_url && (
                  <a href={pr.pr_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 mt-3 text-sm text-primary hover:underline">
                    <FiExternalLink className="w-3.5 h-3.5" />View on GitHub
                  </a>
                )}
              </div>
            </div>
          ) : showPRForm ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Repo Owner *</label>
                  <input value={prForm.owner} onChange={(e) => setPrForm(prev => ({ ...prev, owner: e.target.value }))} placeholder="owner" className="w-full px-3 py-2 rounded-xl bg-input border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Repo Name *</label>
                  <input value={prForm.repo} onChange={(e) => setPrForm(prev => ({ ...prev, repo: e.target.value }))} placeholder="repo" className="w-full px-3 py-2 rounded-xl bg-input border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Target Branch</label>
                <input value={prForm.branch} onChange={(e) => setPrForm(prev => ({ ...prev, branch: e.target.value }))} placeholder="main" className="w-full px-3 py-2 rounded-xl bg-input border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">PR Title</label>
                <input value={prForm.title || `Add SEO content: ${content?.title ?? ''}`} onChange={(e) => setPrForm(prev => ({ ...prev, title: e.target.value }))} className="w-full px-3 py-2 rounded-xl bg-input border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
              </div>
              <div className="flex gap-2">
                <button onClick={() => onCreatePR(prForm.owner, prForm.repo, prForm.branch, prForm.title || `Add SEO content: ${content?.title ?? ''}`)} disabled={!prForm.owner || !prForm.repo || prLoading} className="flex-1 py-2 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                  {prLoading ? <span className="flex items-center justify-center gap-2"><FiLoader className="w-4 h-4 animate-spin" />Creating...</span> : 'Create PR'}
                </button>
                <button onClick={() => setShowPRForm(false)} className="px-4 py-2 rounded-xl bg-secondary text-sm font-medium hover:bg-muted transition-colors">Cancel</button>
              </div>
            </div>
          ) : (
            <button onClick={() => setShowPRForm(true)} disabled={!pipelineComplete} className="w-full py-2.5 rounded-xl bg-secondary text-sm font-medium hover:bg-muted transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
              {!pipelineComplete ? 'Waiting for pipeline to complete...' : 'Configure & Create PR'}
            </button>
          )}
        </div>

        <div className="bg-card border border-border rounded-2xl p-5 shadow-lg shadow-black/10">
          <div className="flex items-center gap-2 mb-4">
            <FiBell className="w-5 h-5 text-[hsl(326,100%,68%)]" />
            <h3 className="font-semibold">Notify Team</h3>
          </div>
          {notification ? (
            <div className="space-y-3">
              <div className="bg-[hsl(135,94%,60%)]/10 border border-[hsl(135,94%,60%)]/20 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <FiCheckCircle className="w-4 h-4 text-[hsl(135,94%,60%)]" />
                  <span className="text-sm font-semibold text-[hsl(135,94%,60%)]">Notifications Sent</span>
                </div>
                <div className="space-y-1.5 text-sm">
                  {notification?.slack_status && <div>Slack: <span className="font-medium">{notification.slack_status}</span> {notification?.slack_channel && <span className="text-muted-foreground">({notification.slack_channel})</span>}</div>}
                  {notification?.notion_status && <div>Notion: <span className="font-medium">{notification.notion_status}</span></div>}
                  {notification?.notion_page_url && (
                    <a href={notification.notion_page_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline text-xs">
                      <FiExternalLink className="w-3 h-3" />View in Notion
                    </a>
                  )}
                </div>
                {notification?.notification_summary && (
                  <div className="mt-2 pt-2 border-t border-border">
                    {renderMarkdown(notification.notification_summary)}
                  </div>
                )}
              </div>
            </div>
          ) : showNotifyForm ? (
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Slack Channel *</label>
                <input value={notifyForm.channel} onChange={(e) => setNotifyForm(prev => ({ ...prev, channel: e.target.value }))} placeholder="#seo-content" className="w-full px-3 py-2 rounded-xl bg-input border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Notion Database ID</label>
                <input value={notifyForm.dbId} onChange={(e) => setNotifyForm(prev => ({ ...prev, dbId: e.target.value }))} placeholder="abc123..." className="w-full px-3 py-2 rounded-xl bg-input border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
              </div>
              <div className="flex gap-2">
                <button onClick={() => onNotifyTeam(notifyForm.channel, notifyForm.dbId)} disabled={!notifyForm.channel || notifyLoading} className="flex-1 py-2 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                  {notifyLoading ? <span className="flex items-center justify-center gap-2"><FiLoader className="w-4 h-4 animate-spin" />Sending...</span> : 'Send Notifications'}
                </button>
                <button onClick={() => setShowNotifyForm(false)} className="px-4 py-2 rounded-xl bg-secondary text-sm font-medium hover:bg-muted transition-colors">Cancel</button>
              </div>
            </div>
          ) : (
            <button onClick={() => setShowNotifyForm(true)} disabled={!prComplete} className="w-full py-2.5 rounded-xl bg-secondary text-sm font-medium hover:bg-muted transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
              {!prComplete ? 'Create a PR first to enable notifications' : 'Configure & Notify Team'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
