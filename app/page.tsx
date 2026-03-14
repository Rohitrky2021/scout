'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent, AIAgentResponse } from '@/lib/aiAgent'
import Sidebar from './sections/Sidebar'
import DashboardView from './sections/DashboardView'
import PipelineExecutionView from './sections/PipelineExecutionView'
import HistoryView from './sections/HistoryView'
import SettingsView from './sections/SettingsView'
import RunPipelineModal from './sections/RunPipelineModal'
import RankTrackingView from './sections/RankTrackingView'
import { FiZap, FiSearch, FiFileText, FiCode, FiGitPullRequest, FiBell, FiLoader, FiTrendingUp } from 'react-icons/fi'

// --- Agent IDs ---
const AGENT_IDS = {
  PIPELINE_ORCHESTRATOR: '69b592dd1966754ed93e8ec8',
  TOPIC_RESEARCH: '69b592b31966754ed93e8ec2',
  CONTENT_GENERATION: '69b592b31966754ed93e8ec4',
  CODE_GENERATION: '69b592b34360077bcc44eff8',
  GITHUB_PR: '69b592f861582de3f8913884',
  NOTIFICATION: '69b592f91966754ed93e8eca',
  RANK_TRACKING: '69b59b96f51f867df79818fc',
}

const AGENTS_INFO = [
  { id: AGENT_IDS.PIPELINE_ORCHESTRATOR, name: 'Pipeline Orchestrator', purpose: 'Coordinates end-to-end pipeline', icon: FiZap },
  { id: AGENT_IDS.TOPIC_RESEARCH, name: 'Topic Research', purpose: 'Discovers trending SEO topics', icon: FiSearch },
  { id: AGENT_IDS.CONTENT_GENERATION, name: 'Content Generation', purpose: 'Produces SEO-optimized content', icon: FiFileText },
  { id: AGENT_IDS.CODE_GENERATION, name: 'Code Generation', purpose: 'Generates static page code', icon: FiCode },
  { id: AGENT_IDS.GITHUB_PR, name: 'GitHub PR', purpose: 'Creates pull requests', icon: FiGitPullRequest },
  { id: AGENT_IDS.NOTIFICATION, name: 'Notifications', purpose: 'Sends Slack & Notion updates', icon: FiBell },
  { id: AGENT_IDS.RANK_TRACKING, name: 'Rank Tracking', purpose: 'GSC feedback loop & scoring', icon: FiTrendingUp },
]

// --- Types ---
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

// --- JSON Parser ---
function parseAgentResult(result: AIAgentResponse): any {
  if (!result.success) return null
  const data = result.response?.result
  if (!data) return null
  if (typeof data === 'object') return data
  if (typeof data === 'string') {
    try { return JSON.parse(data) } catch {
      const jsonMatch = data.match(/```(?:json)?\s*([\s\S]*?)```/)
      if (jsonMatch) {
        try { return JSON.parse(jsonMatch[1].trim()) } catch { /* fall through */ }
      }
      return { text: data }
    }
  }
  return data
}

// --- localStorage helpers ---
const STORAGE_KEY = 'seo-pipeline-runs'
const SETTINGS_KEY = 'seo-pipeline-settings'

function loadRuns(): PipelineRun[] {
  if (typeof window === 'undefined') return []
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch { return [] }
}

function saveRuns(runs: PipelineRun[]) {
  if (typeof window === 'undefined') return
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(runs)) } catch { /* ignore */ }
}

function loadSettings() {
  if (typeof window === 'undefined') return null
  try {
    const data = localStorage.getItem(SETTINGS_KEY)
    return data ? JSON.parse(data) : null
  } catch { return null }
}

function saveSettings(settings: any) {
  if (typeof window === 'undefined') return
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)) } catch { /* ignore */ }
}

// --- Error Boundary ---
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Main Page ---
export default function Page() {
  const [activeView, setActiveView] = useState('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [sampleMode, setSampleMode] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [runs, setRuns] = useState<PipelineRun[]>([])
  const [currentRun, setCurrentRun] = useState<PipelineRun | null>(null)
  const [statusFilter, setStatusFilter] = useState('all')
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState('')
  const [prLoading, setPrLoading] = useState(false)
  const [notifyLoading, setNotifyLoading] = useState(false)
  const [pipelineLoading, setPipelineLoading] = useState(false)

  const [githubDefaults, setGithubDefaults] = useState({ owner: '', repo: '', branch: 'main' })
  const [slackDefaults, setSlackDefaults] = useState({ channel: '' })
  const [notionDefaults, setNotionDefaults] = useState({ dbId: '' })

  useEffect(() => {
    setRuns(loadRuns())
    const s = loadSettings()
    if (s) {
      if (s.github) setGithubDefaults(s.github)
      if (s.slack) setSlackDefaults(s.slack)
      if (s.notion) setNotionDefaults(s.notion)
    }
  }, [])

  useEffect(() => { saveRuns(runs) }, [runs])

  const persistSettings = useCallback((gh: any, sl: any, nt: any) => {
    saveSettings({ github: gh, slack: sl, notion: nt })
  }, [])

  const updateRun = useCallback((id: string, updates: Partial<PipelineRun>) => {
    setRuns(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r))
    setCurrentRun(prev => prev && prev.id === id ? { ...prev, ...updates } : prev)
  }, [])

  const genId = () => `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`

  const getNow = () => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  }

  const runPipeline = async (keywords: string[], audience: string, length: string) => {
    const runId = genId()
    const newRun: PipelineRun = {
      id: runId,
      topic: keywords.join(', '),
      keywords,
      status: 'running',
      createdAt: getNow(),
      stages: { research: 'running', content: 'pending', code: 'pending', pr: 'pending', notify: 'pending' },
    }

    setRuns(prev => [newRun, ...prev])
    setCurrentRun(newRun)
    setActiveView('pipeline')
    setShowModal(false)
    setPipelineLoading(true)
    setStatusMessage('Running pipeline orchestrator...')
    setActiveAgentId(AGENT_IDS.PIPELINE_ORCHESTRATOR)

    const startTime = Date.now()

    try {
      const message = `Run the SEO content pipeline for these seed keywords: ${keywords.join(', ')}. Target audience: ${audience}. Content length preference: ${length}. Research trending topics, generate SEO-optimized blog content, and create static page code.`
      const result = await callAIAgent(message, AGENT_IDS.PIPELINE_ORCHESTRATOR)
      const parsed = parseAgentResult(result)

      if (parsed) {
        const elapsed = Math.round((Date.now() - startTime) / 1000)
        const mins = Math.floor(elapsed / 60)
        const secs = elapsed % 60
        const dur = `${mins}m ${secs}s`

        const updates: Partial<PipelineRun> = {
          status: 'completed',
          completedAt: getNow(),
          duration: dur,
          research: parsed?.research ?? null,
          content: parsed?.content ?? null,
          code: parsed?.code ?? null,
          topic: parsed?.content?.title || keywords.join(', '),
          stages: {
            research: parsed?.research ? 'completed' : 'failed',
            content: parsed?.content ? 'completed' : 'failed',
            code: parsed?.code ? 'completed' : 'failed',
            pr: 'pending',
            notify: 'pending',
          },
        }
        updateRun(runId, updates)
      } else {
        updateRun(runId, {
          status: 'failed',
          stages: { research: 'failed', content: 'failed', code: 'failed', pr: 'pending', notify: 'pending' },
        })
      }
    } catch {
      updateRun(runId, {
        status: 'failed',
        stages: { research: 'failed', content: 'failed', code: 'failed', pr: 'pending', notify: 'pending' },
      })
    }

    setActiveAgentId(null)
    setStatusMessage('')
    setPipelineLoading(false)
  }

  const handleCreatePR = async (repoOwner: string, repoName: string, branch: string, prTitle: string) => {
    if (!currentRun?.code) return
    setPrLoading(true)
    setActiveAgentId(AGENT_IDS.GITHUB_PR)
    setStatusMessage('Creating pull request...')

    try {
      const message = `Create a GitHub pull request for this SEO content page:\nRepository: ${repoOwner}/${repoName}\nTarget branch: ${branch}\nPR Title: ${prTitle}\nContent topic: ${currentRun?.content?.title ?? currentRun?.topic ?? ''}\n\nGenerated code to commit:\n${currentRun.code?.code ?? ''}\n\nFile name: ${currentRun.code?.file_name ?? ''}\nFramework: ${currentRun.code?.framework ?? ''}`
      const result = await callAIAgent(message, AGENT_IDS.GITHUB_PR)
      const parsed = parseAgentResult(result)

      if (parsed && currentRun) {
        updateRun(currentRun.id, {
          pr: parsed,
          stages: { ...currentRun.stages, pr: 'completed' },
        })
      }
    } catch { /* error handled by status */ }

    setActiveAgentId(null)
    setStatusMessage('')
    setPrLoading(false)
  }

  const handleNotifyTeam = async (slackChannel: string, notionDbId: string) => {
    if (!currentRun?.pr) return
    setNotifyLoading(true)
    setActiveAgentId(AGENT_IDS.NOTIFICATION)
    setStatusMessage('Sending notifications...')

    try {
      const message = `Send notifications for completed SEO pipeline:\nContent topic: ${currentRun?.content?.title ?? currentRun?.topic ?? ''}\nPR URL: ${currentRun.pr?.pr_url ?? ''}\nPR #${currentRun.pr?.pr_number ?? ''}: ${currentRun.pr?.pr_title ?? ''}\nBranch: ${currentRun.pr?.branch_name ?? ''}\n\nSlack channel: ${slackChannel}\nNotion database ID: ${notionDbId}\n\nPlease post a summary to Slack and create a tracking entry in Notion.`
      const result = await callAIAgent(message, AGENT_IDS.NOTIFICATION)
      const parsed = parseAgentResult(result)

      if (parsed && currentRun) {
        updateRun(currentRun.id, {
          notification: parsed,
          stages: { ...currentRun.stages, notify: 'completed' },
        })
      }
    } catch { /* error handled by status */ }

    setActiveAgentId(null)
    setStatusMessage('')
    setNotifyLoading(false)
  }

  const handleRegenerate = (stage: string) => {
    if (!currentRun) return
    setStatusMessage(`Regenerating ${stage}...`)
  }

  const handleSelectRun = (run: PipelineRun) => {
    setCurrentRun(run)
    setActiveView('pipeline')
  }

  const handleRerun = (keywords: string[]) => {
    runPipeline(keywords, 'general', 'long')
  }

  const handleSaveGithub = (data: { owner: string; repo: string; branch: string }) => {
    setGithubDefaults(data)
    persistSettings(data, slackDefaults, notionDefaults)
  }

  const handleSaveSlack = (data: { channel: string }) => {
    setSlackDefaults(data)
    persistSettings(githubDefaults, data, notionDefaults)
  }

  const handleSaveNotion = (data: { dbId: string }) => {
    setNotionDefaults(data)
    persistSettings(githubDefaults, slackDefaults, data)
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground">
        <Sidebar activeView={activeView} onNavigate={setActiveView} collapsed={sidebarCollapsed} onToggleCollapse={() => setSidebarCollapsed(p => !p)} />

        <main className={`transition-all duration-300 ${sidebarCollapsed ? 'ml-16' : 'ml-56'}`}>
          <div className="sticky top-0 z-30 bg-background/80 backdrop-blur-lg border-b border-border px-6 py-3 flex items-center justify-end gap-3">
            <label className="flex items-center gap-2 cursor-pointer text-sm text-muted-foreground">
              <span>Sample Data</span>
              <div className="relative">
                <input type="checkbox" checked={sampleMode} onChange={(e) => setSampleMode(e.target.checked)} className="sr-only peer" />
                <div className="w-9 h-5 bg-muted peer-checked:bg-primary rounded-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-full" />
              </div>
            </label>
          </div>

          <div className="p-6 max-w-[1400px] mx-auto">
            {activeView === 'dashboard' && (
              <DashboardView
                runs={runs}
                onRunPipeline={() => setShowModal(true)}
                onSelectRun={handleSelectRun}
                statusFilter={statusFilter}
                onStatusFilterChange={setStatusFilter}
                sampleMode={sampleMode}
              />
            )}
            {activeView === 'pipeline' && (
              <>
                <PipelineExecutionView
                  currentRun={currentRun}
                  onCreatePR={handleCreatePR}
                  onNotifyTeam={handleNotifyTeam}
                  onRegenerate={handleRegenerate}
                  prLoading={prLoading}
                  notifyLoading={notifyLoading}
                  activeAgentId={activeAgentId}
                  statusMessage={statusMessage}
                  githubDefaults={githubDefaults}
                  slackDefaults={slackDefaults}
                  notionDefaults={notionDefaults}
                />
                <div className="mt-8">
                  <HistoryView runs={runs} onRerun={handleRerun} onSelectRun={handleSelectRun} />
                </div>
              </>
            )}
            {activeView === 'ranktracking' && (
              <RankTrackingView sampleMode={sampleMode} />
            )}
            {activeView === 'settings' && (
              <SettingsView
                githubDefaults={githubDefaults}
                slackDefaults={slackDefaults}
                notionDefaults={notionDefaults}
                onSaveGithub={handleSaveGithub}
                onSaveSlack={handleSaveSlack}
                onSaveNotion={handleSaveNotion}
              />
            )}

            <div className="mt-8 bg-card border border-border rounded-2xl p-4 shadow-lg shadow-black/10">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Agents Powering This Pipeline</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2">
                {AGENTS_INFO.map((agent) => {
                  const Icon = agent.icon
                  const isActive = activeAgentId === agent.id
                  return (
                    <div key={agent.id} className={`flex items-center gap-2 p-2 rounded-xl transition-all ${isActive ? 'bg-primary/10 ring-1 ring-primary/30' : 'bg-secondary/50'}`}>
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${isActive ? 'bg-primary/20' : 'bg-secondary'}`}>
                        {isActive ? <FiLoader className="w-3.5 h-3.5 text-primary animate-spin" /> : <Icon className="w-3.5 h-3.5 text-muted-foreground" />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium truncate">{agent.name}</p>
                        <p className="text-[10px] text-muted-foreground truncate">{agent.purpose}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </main>

        <RunPipelineModal isOpen={showModal} onClose={() => setShowModal(false)} onSubmit={runPipeline} isLoading={pipelineLoading} />
      </div>
    </ErrorBoundary>
  )
}
