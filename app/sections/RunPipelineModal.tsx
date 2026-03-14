'use client'

import { useState } from 'react'
import { FiX, FiPlus } from 'react-icons/fi'

interface RunPipelineModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (keywords: string[], audience: string, length: string) => void
  isLoading: boolean
}

export default function RunPipelineModal({ isOpen, onClose, onSubmit, isLoading }: RunPipelineModalProps) {
  const [keywords, setKeywords] = useState<string[]>([])
  const [inputValue, setInputValue] = useState('')
  const [audience, setAudience] = useState('general')
  const [contentLength, setContentLength] = useState('long')

  const addKeyword = () => {
    const trimmed = inputValue.trim()
    if (trimmed && !keywords.includes(trimmed)) {
      setKeywords(prev => [...prev, trimmed])
      setInputValue('')
    }
  }

  const removeKeyword = (kw: string) => {
    setKeywords(prev => prev.filter(k => k !== kw))
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addKeyword()
    }
  }

  const handleSubmit = () => {
    if (keywords.length === 0) return
    onSubmit(keywords, audience, contentLength)
    setKeywords([])
    setInputValue('')
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-card border border-border rounded-2xl shadow-2xl shadow-black/30 w-full max-w-lg mx-4 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold tracking-tight">Run SEO Pipeline</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground">
            <FiX className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-5">
          <div>
            <label className="block text-sm font-semibold mb-2">Seed Keywords *</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a keyword and press Enter"
                className="flex-1 px-3 py-2 rounded-xl bg-input border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
              <button onClick={addKeyword} className="p-2 rounded-xl bg-primary text-white hover:bg-primary/80 transition-colors">
                <FiPlus className="w-4 h-4" />
              </button>
            </div>
            {keywords.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {keywords.map((kw) => (
                  <span key={kw} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/15 text-primary text-xs font-medium">
                    {kw}
                    <button onClick={() => removeKeyword(kw)} className="hover:text-white transition-colors">
                      <FiX className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Target Audience</label>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-input border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value="general">General</option>
              <option value="developers">Developers</option>
              <option value="marketers">Marketers</option>
              <option value="business">Business Owners</option>
              <option value="enterprise">Enterprise</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Content Length</label>
            <select
              value={contentLength}
              onChange={(e) => setContentLength(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-input border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value="short">Short (500-800 words)</option>
              <option value="medium">Medium (800-1500 words)</option>
              <option value="long">Long (1500-2500 words)</option>
              <option value="pillar">Pillar (2500+ words)</option>
            </select>
          </div>

          <button
            onClick={handleSubmit}
            disabled={keywords.length === 0 || isLoading}
            className="w-full py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Starting Pipeline...' : 'Start Pipeline'}
          </button>
        </div>
      </div>
    </div>
  )
}
