'use client'

import { useState } from 'react'
import { FiX, FiPlus, FiZap, FiLoader, FiCheck, FiStar, FiTrendingUp } from 'react-icons/fi'
import { callAIAgent, AIAgentResponse } from '@/lib/aiAgent'

const TOPIC_RESEARCH_AGENT_ID = '69b592b31966754ed93e8ec2'

interface RunPipelineModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (keywords: string[], audience: string, length: string) => void
  isLoading: boolean
}

interface SuggestedKeyword {
  keyword: string
  selected: boolean
  volume?: string
  competition?: string
}

const QUICK_NICHES = [
  { label: 'Accounting Software', seed: 'free accounting software india, GST billing software, small business accounting' },
  { label: 'SaaS Marketing', seed: 'saas growth strategies, b2b saas marketing, saas onboarding' },
  { label: 'E-commerce SEO', seed: 'ecommerce seo checklist, product page optimization, shopping cart seo' },
  { label: 'AI Tools', seed: 'ai powered tools, best ai tools for business, ai automation' },
  { label: 'Developer Tools', seed: 'developer productivity tools, code review tools, api testing' },
]

function parseAISuggestions(result: AIAgentResponse): SuggestedKeyword[] {
  if (!result.success) return []
  const data = result.response?.result
  if (!data) return []

  let parsed: any = data
  if (typeof data === 'string') {
    try { parsed = JSON.parse(data) } catch {
      const jsonMatch = data.match(/```(?:json)?\s*([\s\S]*?)```/)
      if (jsonMatch) {
        try { parsed = JSON.parse(jsonMatch[1].trim()) } catch { return [] }
      } else {
        // Try to extract keywords from plain text
        const lines = data.split('\n').filter((l: string) => l.trim())
        return lines.slice(0, 15).map((line: string) => ({
          keyword: line.replace(/^[-*\d.)\s]+/, '').trim(),
          selected: false,
        })).filter((k: SuggestedKeyword) => k.keyword.length > 2 && k.keyword.length < 80)
      }
    }
  }

  const suggestions: SuggestedKeyword[] = []

  // Extract from topics array
  if (Array.isArray(parsed?.topics)) {
    parsed.topics.forEach((t: any) => {
      if (t?.topic) {
        suggestions.push({
          keyword: t.topic,
          selected: false,
          volume: t.search_volume ?? undefined,
          competition: t.competition ?? undefined,
        })
      }
    })
  }

  // Extract from keyword_clusters
  if (Array.isArray(parsed?.keyword_clusters)) {
    parsed.keyword_clusters.forEach((c: any) => {
      if (Array.isArray(c?.keywords)) {
        c.keywords.forEach((kw: string) => {
          if (kw && !suggestions.some(s => s.keyword.toLowerCase() === kw.toLowerCase())) {
            suggestions.push({ keyword: kw, selected: false })
          }
        })
      }
    })
  }

  // If nothing was found from structured data, try flat keywords
  if (suggestions.length === 0 && Array.isArray(parsed?.keywords)) {
    parsed.keywords.forEach((kw: string) => {
      suggestions.push({ keyword: kw, selected: false })
    })
  }

  // Deduplicate
  const seen = new Set<string>()
  return suggestions.filter(s => {
    const lower = s.keyword.toLowerCase()
    if (seen.has(lower)) return false
    seen.add(lower)
    return true
  })
}

export default function RunPipelineModal({ isOpen, onClose, onSubmit, isLoading }: RunPipelineModalProps) {
  const [keywords, setKeywords] = useState<string[]>([])
  const [inputValue, setInputValue] = useState('')
  const [audience, setAudience] = useState('general')
  const [contentLength, setContentLength] = useState('long')

  // AI suggestion state
  const [nicheInput, setNicheInput] = useState('')
  const [suggestLoading, setSuggestLoading] = useState(false)
  const [suggestions, setSuggestions] = useState<SuggestedKeyword[]>([])
  const [suggestError, setSuggestError] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)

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
    setSuggestions([])
    setShowSuggestions(false)
  }

  const handleAISuggest = async (seedText?: string) => {
    const query = seedText || nicheInput.trim()
    if (!query) return

    setSuggestLoading(true)
    setSuggestError('')
    setSuggestions([])
    setShowSuggestions(true)

    try {
      const message = `You are an SEO keyword research expert. Given this business/niche/topic: "${query}"

Discover the top 10-15 high-intent, trending SEO keywords and topics that would be most valuable for content creation. Focus on:
1. High search volume keywords with low-to-medium competition
2. Long-tail keywords with clear purchase/action intent
3. Content gap opportunities competitors are missing
4. Related keyword clusters

Analyze search volume (high/medium/low) and competition level for each.`

      const result = await callAIAgent(message, TOPIC_RESEARCH_AGENT_ID)
      const parsed = parseAISuggestions(result)

      if (parsed.length > 0) {
        setSuggestions(parsed)
      } else {
        setSuggestError('Could not parse keyword suggestions. Try a different niche description.')
      }
    } catch {
      setSuggestError('Failed to fetch suggestions. Please try again.')
    }

    setSuggestLoading(false)
  }

  const toggleSuggestion = (idx: number) => {
    setSuggestions(prev => prev.map((s, i) => i === idx ? { ...s, selected: !s.selected } : s))
  }

  const addSelectedSuggestions = () => {
    const selected = suggestions.filter(s => s.selected).map(s => s.keyword)
    const unique = selected.filter(kw => !keywords.includes(kw))
    if (unique.length > 0) {
      setKeywords(prev => [...prev, ...unique])
    }
  }

  const addAllSuggestions = () => {
    const allKws = suggestions.map(s => s.keyword)
    const unique = allKws.filter(kw => !keywords.includes(kw))
    if (unique.length > 0) {
      setKeywords(prev => [...prev, ...unique])
    }
  }

  const selectedCount = suggestions.filter(s => s.selected).length

  const getVolumeBadgeColor = (vol?: string) => {
    if (!vol) return 'bg-muted text-muted-foreground'
    const v = vol.toLowerCase()
    if (v === 'high') return 'bg-[hsl(135,94%,60%)]/15 text-[hsl(135,94%,60%)]'
    if (v === 'medium') return 'bg-[hsl(31,100%,65%)]/15 text-[hsl(31,100%,65%)]'
    return 'bg-muted text-muted-foreground'
  }

  const getCompBadgeColor = (comp?: string) => {
    if (!comp) return 'bg-muted text-muted-foreground'
    const c = comp.toLowerCase()
    if (c === 'low') return 'bg-[hsl(135,94%,60%)]/15 text-[hsl(135,94%,60%)]'
    if (c === 'medium') return 'bg-[hsl(31,100%,65%)]/15 text-[hsl(31,100%,65%)]'
    if (c === 'high') return 'bg-destructive/15 text-destructive'
    return 'bg-muted text-muted-foreground'
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-card border border-border rounded-2xl shadow-2xl shadow-black/30 w-full max-w-2xl mx-4 p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold tracking-tight">Run SEO Pipeline</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground">
            <FiX className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-5">
          {/* AI Keyword Suggestions Section */}
          <div className="bg-secondary/50 border border-border rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <FiZap className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-semibold">AI Keyword Suggestions</h3>
              <span className="text-xs text-muted-foreground ml-auto">Powered by Topic Research Agent</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Enter your business niche or topic and let AI discover the best high-intent keywords for you.
            </p>

            <div className="flex gap-2">
              <input
                type="text"
                value={nicheInput}
                onChange={(e) => setNicheInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAISuggest() } }}
                placeholder="e.g. myBillBook accounting software, free invoicing app india"
                className="flex-1 px-3 py-2 rounded-xl bg-input border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                disabled={suggestLoading}
              />
              <button
                onClick={() => handleAISuggest()}
                disabled={!nicheInput.trim() || suggestLoading}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {suggestLoading ? <FiLoader className="w-4 h-4 animate-spin" /> : <FiZap className="w-4 h-4" />}
                {suggestLoading ? 'Researching...' : 'Suggest Keywords'}
              </button>
            </div>

            {/* Quick Niche Buttons */}
            <div className="flex flex-wrap gap-1.5">
              <span className="text-xs text-muted-foreground self-center mr-1">Quick:</span>
              {QUICK_NICHES.map((niche) => (
                <button
                  key={niche.label}
                  onClick={() => { setNicheInput(niche.seed); handleAISuggest(niche.seed) }}
                  disabled={suggestLoading}
                  className="px-2.5 py-1 rounded-lg bg-secondary border border-border text-xs text-muted-foreground hover:text-foreground hover:border-primary/30 transition-all disabled:opacity-50"
                >
                  {niche.label}
                </button>
              ))}
            </div>

            {/* Loading skeleton */}
            {suggestLoading && (
              <div className="space-y-2 pt-2">
                <div className="flex items-center gap-2 text-xs text-primary">
                  <FiLoader className="w-3 h-3 animate-spin" />
                  <span>Analyzing search trends and discovering high-intent keywords...</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[1, 2, 3, 4, 5, 6].map(n => (
                    <div key={n} className="animate-pulse bg-muted rounded-xl h-10" />
                  ))}
                </div>
              </div>
            )}

            {/* Error */}
            {suggestError && (
              <div className="flex items-center gap-2 text-xs text-destructive bg-destructive/10 rounded-xl px-3 py-2">
                <FiX className="w-3.5 h-3.5 flex-shrink-0" />
                {suggestError}
              </div>
            )}

            {/* Suggestions results */}
            {!suggestLoading && suggestions.length > 0 && (
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-muted-foreground">
                    {suggestions.length} keywords discovered {selectedCount > 0 && <span className="text-primary">({selectedCount} selected)</span>}
                  </p>
                  <div className="flex gap-2">
                    {selectedCount > 0 && (
                      <button
                        onClick={addSelectedSuggestions}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary text-white text-xs font-medium hover:bg-primary/80 transition-colors"
                      >
                        <FiPlus className="w-3 h-3" />Add Selected ({selectedCount})
                      </button>
                    )}
                    <button
                      onClick={addAllSuggestions}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-secondary text-foreground text-xs font-medium hover:bg-muted transition-colors"
                    >
                      <FiCheck className="w-3 h-3" />Add All
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-[240px] overflow-y-auto pr-1">
                  {suggestions.map((s, idx) => {
                    const alreadyAdded = keywords.includes(s.keyword)
                    return (
                      <button
                        key={idx}
                        onClick={() => alreadyAdded ? undefined : toggleSuggestion(idx)}
                        disabled={alreadyAdded}
                        className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition-all ${
                          alreadyAdded
                            ? 'border-[hsl(135,94%,60%)]/30 bg-[hsl(135,94%,60%)]/5 opacity-60 cursor-default'
                            : s.selected
                            ? 'border-primary/40 bg-primary/10'
                            : 'border-border bg-card hover:border-primary/20 hover:bg-secondary/80'
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 border transition-all ${
                          alreadyAdded
                            ? 'bg-[hsl(135,94%,60%)]/20 border-[hsl(135,94%,60%)]/40'
                            : s.selected
                            ? 'bg-primary border-primary'
                            : 'border-border bg-secondary'
                        }`}>
                          {alreadyAdded ? (
                            <FiCheck className="w-3 h-3 text-[hsl(135,94%,60%)]" />
                          ) : s.selected ? (
                            <FiCheck className="w-3 h-3 text-white" />
                          ) : null}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium truncate">{s.keyword}</p>
                          {(s.volume || s.competition) && (
                            <div className="flex gap-1.5 mt-0.5">
                              {s.volume && (
                                <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-medium ${getVolumeBadgeColor(s.volume)}`}>
                                  Vol: {s.volume}
                                </span>
                              )}
                              {s.competition && (
                                <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-medium ${getCompBadgeColor(s.competition)}`}>
                                  Comp: {s.competition}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                        {!alreadyAdded && (
                          <FiStar className={`w-3.5 h-3.5 flex-shrink-0 ${s.selected ? 'text-primary' : 'text-muted-foreground/30'}`} />
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Manual keyword input */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              Seed Keywords *
              {keywords.length > 0 && <span className="text-xs font-normal text-muted-foreground ml-2">({keywords.length} added)</span>}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a keyword and press Enter, or use AI suggestions above"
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
                {keywords.length > 2 && (
                  <button
                    onClick={() => setKeywords([])}
                    className="px-3 py-1 rounded-full bg-destructive/10 text-destructive text-xs font-medium hover:bg-destructive/20 transition-colors"
                  >
                    Clear All
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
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
                <option value="short">Short (500-800)</option>
                <option value="medium">Medium (800-1500)</option>
                <option value="long">Long (1500-2500)</option>
                <option value="pillar">Pillar (2500+)</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={keywords.length === 0 || isLoading}
            className="w-full py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <><FiLoader className="w-4 h-4 animate-spin" />Starting Pipeline...</>
            ) : (
              <><FiTrendingUp className="w-4 h-4" />Start Pipeline {keywords.length > 0 ? `(${keywords.length} keywords)` : ''}</>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
