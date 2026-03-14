'use client'

import { useState } from 'react'
import { FiGithub, FiCheckCircle, FiAlertCircle } from 'react-icons/fi'
import { FaSlack, FaBookOpen } from 'react-icons/fa'

interface SettingsViewProps {
  githubDefaults: { owner: string; repo: string; branch: string }
  slackDefaults: { channel: string }
  notionDefaults: { dbId: string }
  onSaveGithub: (data: { owner: string; repo: string; branch: string }) => void
  onSaveSlack: (data: { channel: string }) => void
  onSaveNotion: (data: { dbId: string }) => void
}

export default function SettingsView({
  githubDefaults, slackDefaults, notionDefaults,
  onSaveGithub, onSaveSlack, onSaveNotion
}: SettingsViewProps) {
  const [activeTab, setActiveTab] = useState('integrations')
  const [gh, setGh] = useState(githubDefaults)
  const [sl, setSl] = useState(slackDefaults)
  const [nt, setNt] = useState(notionDefaults)
  const [savedMsg, setSavedMsg] = useState('')

  const showSaved = (msg: string) => {
    setSavedMsg(msg)
    setTimeout(() => setSavedMsg(''), 2000)
  }

  const tabs = [
    { id: 'integrations', label: 'Integrations' },
    { id: 'defaults', label: 'Defaults' },
    { id: 'notifications', label: 'Notifications' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Configure integrations and pipeline defaults</p>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[hsl(135,94%,60%)]/15 text-[hsl(135,94%,60%)] text-sm font-medium">
          <FiCheckCircle className="w-4 h-4" />
          {savedMsg}
        </div>
      )}

      <div className="flex gap-1 bg-secondary rounded-xl p-1">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${activeTab === tab.id ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'integrations' && (
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-2xl p-5 shadow-lg shadow-black/10">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
                <FiGithub className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">GitHub</h3>
                <p className="text-xs text-muted-foreground">Create PRs for generated content</p>
              </div>
              <span className={`ml-auto text-xs font-medium px-2 py-0.5 rounded-full ${gh.owner && gh.repo ? 'bg-[hsl(135,94%,60%)]/15 text-[hsl(135,94%,60%)]' : 'bg-destructive/15 text-destructive'}`}>
                {gh.owner && gh.repo ? 'Configured' : 'Not Set'}
              </span>
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Repo Owner</label>
                  <input value={gh.owner} onChange={(e) => setGh(prev => ({ ...prev, owner: e.target.value }))} placeholder="owner" className="w-full px-3 py-2 rounded-xl bg-input border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Repo Name</label>
                  <input value={gh.repo} onChange={(e) => setGh(prev => ({ ...prev, repo: e.target.value }))} placeholder="repo" className="w-full px-3 py-2 rounded-xl bg-input border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Target Branch</label>
                <input value={gh.branch} onChange={(e) => setGh(prev => ({ ...prev, branch: e.target.value }))} placeholder="main" className="w-full px-3 py-2 rounded-xl bg-input border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
              </div>
              <button onClick={() => { onSaveGithub(gh); showSaved('GitHub settings saved') }} className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary/80 transition-colors">Save GitHub</button>
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-5 shadow-lg shadow-black/10">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
                <FaSlack className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">Slack</h3>
                <p className="text-xs text-muted-foreground">Post pipeline updates to a channel</p>
              </div>
              <span className={`ml-auto text-xs font-medium px-2 py-0.5 rounded-full ${sl.channel ? 'bg-[hsl(135,94%,60%)]/15 text-[hsl(135,94%,60%)]' : 'bg-destructive/15 text-destructive'}`}>
                {sl.channel ? 'Configured' : 'Not Set'}
              </span>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Slack Channel</label>
                <input value={sl.channel} onChange={(e) => setSl(prev => ({ ...prev, channel: e.target.value }))} placeholder="#seo-content" className="w-full px-3 py-2 rounded-xl bg-input border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
              </div>
              <button onClick={() => { onSaveSlack(sl); showSaved('Slack settings saved') }} className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary/80 transition-colors">Save Slack</button>
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-5 shadow-lg shadow-black/10">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
                <FaBookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">Notion</h3>
                <p className="text-xs text-muted-foreground">Track content in a Notion database</p>
              </div>
              <span className={`ml-auto text-xs font-medium px-2 py-0.5 rounded-full ${nt.dbId ? 'bg-[hsl(135,94%,60%)]/15 text-[hsl(135,94%,60%)]' : 'bg-destructive/15 text-destructive'}`}>
                {nt.dbId ? 'Configured' : 'Not Set'}
              </span>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Notion Database ID</label>
                <input value={nt.dbId} onChange={(e) => setNt(prev => ({ ...prev, dbId: e.target.value }))} placeholder="abc123..." className="w-full px-3 py-2 rounded-xl bg-input border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
              </div>
              <button onClick={() => { onSaveNotion(nt); showSaved('Notion settings saved') }} className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary/80 transition-colors">Save Notion</button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'defaults' && (
        <div className="bg-card border border-border rounded-2xl p-5 shadow-lg shadow-black/10">
          <h3 className="font-semibold mb-4">Pipeline Defaults</h3>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Default Content Length</label>
              <select className="w-full px-3 py-2 rounded-xl bg-input border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
                <option>Long (1500-2500 words)</option>
                <option>Short (500-800 words)</option>
                <option>Medium (800-1500 words)</option>
                <option>Pillar (2500+ words)</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Default Audience</label>
              <select className="w-full px-3 py-2 rounded-xl bg-input border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
                <option>General</option>
                <option>Developers</option>
                <option>Marketers</option>
                <option>Business Owners</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Preferred Framework</label>
              <select className="w-full px-3 py-2 rounded-xl bg-input border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
                <option>Next.js 14 (App Router)</option>
                <option>Next.js (Pages Router)</option>
                <option>Static HTML</option>
                <option>Astro</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="bg-card border border-border rounded-2xl p-5 shadow-lg shadow-black/10">
          <h3 className="font-semibold mb-4">Notification Preferences</h3>
          <div className="space-y-4">
            {[
              { label: 'Pipeline started', desc: 'When a new pipeline run begins' },
              { label: 'Pipeline completed', desc: 'When a pipeline finishes successfully' },
              { label: 'Pipeline failed', desc: 'When a pipeline encounters an error' },
              { label: 'PR created', desc: 'When a pull request is created on GitHub' },
            ].map((pref) => (
              <div key={pref.label} className="flex items-center justify-between py-2">
                <div>
                  <p className="text-sm font-medium">{pref.label}</p>
                  <p className="text-xs text-muted-foreground">{pref.desc}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" defaultChecked className="sr-only peer" />
                  <div className="w-9 h-5 bg-muted peer-checked:bg-primary rounded-full peer-focus:ring-2 peer-focus:ring-primary/30 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-full" />
                </label>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
