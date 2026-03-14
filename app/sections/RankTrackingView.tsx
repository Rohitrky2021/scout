'use client'

import { useState } from 'react'
import { callAIAgent, AIAgentResponse } from '@/lib/aiAgent'
import {
  FiTrendingUp, FiTrendingDown, FiLoader, FiRefreshCw, FiTarget,
  FiBarChart2, FiArrowUp, FiArrowDown, FiMinus, FiAlertTriangle,
  FiCheckCircle, FiXCircle, FiClock, FiChevronDown, FiChevronUp,
  FiDatabase, FiSliders, FiAward, FiZap, FiInfo
} from 'react-icons/fi'

const RANK_TRACKING_AGENT_ID = '69b59b96f51f867df79818fc'

interface RankTrackingViewProps {
  sampleMode: boolean
}

interface PagePerformance {
  url: string
  target_keyword: string
  current_position: number
  initial_position: number
  position_change: number
  rank_velocity: string
  impressions: number
  clicks: number
  ctr: number
  days_to_top10: number
  trend: string
  status: string
}

interface SectorWeight {
  sector: string
  weight: number
  change: number
  confidence: string
  reason: string
}

interface TopicTypeWeight {
  type: string
  weight: number
  change: number
  confidence: string
  reason: string
}

interface Recommendation {
  action: string
  impact: string
  confidence: string
  data_points: number
}

interface RankTrackingData {
  site_url: string
  analysis_period: string
  total_pages_tracked: number
  pages_performance: PagePerformance[]
  scoring_weights: {
    sector_weights: SectorWeight[]
    topic_type_weights: TopicTypeWeight[]
    competition_threshold: { max_competition: string; optimal_range: string; confidence: string }
    content_length_bonus: { optimal_words: string; performance_multiplier: number; confidence: string }
    freshness_factor: { trending_weight: number; evergreen_weight: number; confidence: string }
  }
  recommendations: Recommendation[]
  weekly_summary: string
  next_run_adjustments: string
}

function parseRankResult(result: AIAgentResponse): RankTrackingData | null {
  if (!result.success) return null
  const data = result.response?.result
  if (!data) return null
  if (typeof data === 'object') return data as RankTrackingData
  if (typeof data === 'string') {
    try { return JSON.parse(data) } catch {
      const jsonMatch = data.match(/```(?:json)?\s*([\s\S]*?)```/)
      if (jsonMatch) {
        try { return JSON.parse(jsonMatch[1].trim()) } catch { return null }
      }
      return null
    }
  }
  return null
}

const SAMPLE_DATA: RankTrackingData = {
  site_url: 'mybillbook.in',
  analysis_period: 'Last 28 days (Feb 14 - Mar 14, 2026)',
  total_pages_tracked: 12,
  pages_performance: [
    { url: '/blog/pharmacy-billing-software', target_keyword: 'pharmacy billing software', current_position: 3.2, initial_position: 42, position_change: -38.8, rank_velocity: 'fast', impressions: 8400, clicks: 1260, ctr: 15.0, days_to_top10: 9, trend: 'improving', status: 'top5' },
    { url: '/blog/free-accounting-software-india', target_keyword: 'free accounting software india', current_position: 5.1, initial_position: 28, position_change: -22.9, rank_velocity: 'fast', impressions: 12300, clicks: 1845, ctr: 15.0, days_to_top10: 12, trend: 'stable', status: 'top10' },
    { url: '/blog/gst-billing-software', target_keyword: 'gst billing software free', current_position: 7.8, initial_position: 35, position_change: -27.2, rank_velocity: 'medium', impressions: 6200, clicks: 558, ctr: 9.0, days_to_top10: 18, trend: 'improving', status: 'top10' },
    { url: '/blog/inventory-management-small-business', target_keyword: 'inventory management small business', current_position: 11.4, initial_position: 55, position_change: -43.6, rank_velocity: 'medium', impressions: 3800, clicks: 190, ctr: 5.0, days_to_top10: 25, trend: 'improving', status: 'top20' },
    { url: '/blog/gst-calculator-online', target_keyword: 'gst calculator online', current_position: 28.5, initial_position: 30, position_change: -1.5, rank_velocity: 'slow', impressions: 15000, clicks: 150, ctr: 1.0, days_to_top10: -1, trend: 'stable', status: 'stalled' },
    { url: '/blog/invoice-generator-free', target_keyword: 'free invoice generator india', current_position: 4.7, initial_position: 38, position_change: -33.3, rank_velocity: 'fast', impressions: 9100, clicks: 1365, ctr: 15.0, days_to_top10: 11, trend: 'improving', status: 'top5' },
    { url: '/blog/retail-pos-software', target_keyword: 'retail pos software india', current_position: 8.2, initial_position: 45, position_change: -36.8, rank_velocity: 'medium', impressions: 4500, clicks: 360, ctr: 8.0, days_to_top10: 20, trend: 'improving', status: 'top10' },
    { url: '/blog/tally-alternative-free', target_keyword: 'tally alternative free', current_position: 6.3, initial_position: 22, position_change: -15.7, rank_velocity: 'fast', impressions: 7800, clicks: 936, ctr: 12.0, days_to_top10: 10, trend: 'stable', status: 'top10' },
  ],
  scoring_weights: {
    sector_weights: [
      { sector: 'Pharmacy / Healthcare', weight: 1.3, change: 0.3, confidence: 'high', reason: '4/5 pharmacy pages ranked top 5 within 14 days' },
      { sector: 'Retail / POS', weight: 1.1, change: 0.1, confidence: 'medium', reason: '2/3 retail pages reached top 10 within 20 days' },
      { sector: 'General Accounting', weight: 1.0, change: 0.0, confidence: 'high', reason: 'Baseline performance, consistent results' },
      { sector: 'Calculator / Tools', weight: 0.6, change: -0.4, confidence: 'high', reason: '0/3 calculator pages ranked above position 20 after 28 days' },
      { sector: 'Invoicing', weight: 1.2, change: 0.2, confidence: 'medium', reason: '3/4 invoicing pages reached top 10' },
    ],
    topic_type_weights: [
      { type: 'Comparison / Alternative', weight: 1.25, change: 0.25, confidence: 'high', reason: '"Tally alternative" type pages rank fastest — avg 10 days to top 10' },
      { type: 'How-to Guide', weight: 1.1, change: 0.1, confidence: 'medium', reason: 'Guides perform well with 12 day avg to top 10' },
      { type: 'Software List / Roundup', weight: 1.15, change: 0.15, confidence: 'medium', reason: 'Roundup posts get high impressions and decent CTR' },
      { type: 'Calculator / Tool Page', weight: 0.5, change: -0.5, confidence: 'high', reason: 'Tool pages stall — high impressions but no ranking progress' },
      { type: 'Industry-specific Guide', weight: 1.2, change: 0.2, confidence: 'medium', reason: 'Niche industry pages outperform generic ones' },
    ],
    competition_threshold: { max_competition: 'medium', optimal_range: 'low to medium', confidence: 'high' },
    content_length_bonus: { optimal_words: '1800-2200', performance_multiplier: 2.3, confidence: 'high' },
    freshness_factor: { trending_weight: 0.7, evergreen_weight: 1.3, confidence: 'medium' },
  },
  recommendations: [
    { action: 'Increase pharmacy-sector keyword weight by 30% -- 4/5 pharmacy pages ranked top 5 within 14 days', impact: 'high', confidence: 'high', data_points: 5 },
    { action: 'Deprioritize pure calculator/tool pages -- 0/3 ranked above position 20 after 28 days', impact: 'high', confidence: 'high', data_points: 3 },
    { action: 'Focus on "alternative to X" content format -- avg 10 days to top 10, highest CTR at 12%', impact: 'high', confidence: 'high', data_points: 4 },
    { action: 'Content length sweet spot: 1800-2200 words performs 2.3x better than shorter content', impact: 'medium', confidence: 'high', data_points: 12 },
    { action: 'Prioritize evergreen content over trending topics -- evergreen pages maintain position longer', impact: 'medium', confidence: 'medium', data_points: 8 },
    { action: 'Target "free invoice generator india" cluster -- high volume, fast ranking, strong CTR', impact: 'high', confidence: 'medium', data_points: 3 },
  ],
  weekly_summary: 'Strong week for the pipeline. 5 out of 8 tracked pages are now in the top 10, with pharmacy and invoicing sectors outperforming. Calculator pages continue to underperform — recommend shifting resources away from tool pages toward comparison and industry-specific guides. The pipeline is learning: pharmacy sector weight has been increased by 30%, calculator weight decreased by 40%. Next week\'s research should produce significantly better-targeted topics.',
  next_run_adjustments: 'For the next pipeline run: (1) Apply updated sector weights favoring pharmacy and invoicing keywords. (2) Avoid calculator/tool page topics. (3) Target 1800-2200 word count. (4) Prioritize "alternative to X" and industry-specific guide formats. (5) Focus on low-to-medium competition keywords only.',
}

export default function RankTrackingView({ sampleMode }: RankTrackingViewProps) {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<RankTrackingData | null>(null)
  const [error, setError] = useState('')
  const [siteUrl, setSiteUrl] = useState('')
  const [expandedRows, setExpandedRows] = useState<Record<number, boolean>>({})
  const [activeTab, setActiveTab] = useState<'overview' | 'pages' | 'weights' | 'recommendations'>('overview')

  const displayData = sampleMode ? SAMPLE_DATA : data

  const handleFetchData = async () => {
    if (!siteUrl.trim()) return
    setLoading(true)
    setError('')

    try {
      const message = `Analyze the rank tracking performance for site: ${siteUrl.trim()}

Pull Google Search Console search analytics data for the last 28 days. For each page/URL that was published through our SEO content pipeline:
1. Get current average position, impressions, clicks, CTR
2. Calculate rank velocity — how fast did each page move from initial position
3. Identify fast rankers (top 5 within 2 weeks) and stalled pages (position 20+ after 4 weeks)
4. Group pages by keyword sector (pharmacy, retail, accounting, invoicing, etc.) and content type (guide, comparison, calculator, etc.)
5. Generate updated scoring weights based on what actually performed well
6. Provide specific, data-backed recommendations for the next pipeline run

Focus on actionable insights — what keyword sectors and content types should we prioritize or deprioritize based on actual ranking data.`

      const result = await callAIAgent(message, RANK_TRACKING_AGENT_ID)
      const parsed = parseRankResult(result)
      if (parsed) {
        setData(parsed)
      } else {
        setError('Could not parse rank tracking data. Please try again.')
      }
    } catch {
      setError('Failed to fetch rank tracking data. Check your Google Search Console connection.')
    }
    setLoading(false)
  }

  const getTrendIcon = (trend: string) => {
    switch (trend?.toLowerCase()) {
      case 'improving': return <FiArrowUp className="w-3.5 h-3.5 text-[hsl(135,94%,60%)]" />
      case 'declining': return <FiArrowDown className="w-3.5 h-3.5 text-destructive" />
      default: return <FiMinus className="w-3.5 h-3.5 text-muted-foreground" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'top5': return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[hsl(135,94%,60%)]/15 text-[hsl(135,94%,60%)]">Top 5</span>
      case 'top10': return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[hsl(191,97%,70%)]/15 text-[hsl(191,97%,70%)]">Top 10</span>
      case 'top20': return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[hsl(31,100%,65%)]/15 text-[hsl(31,100%,65%)]">Top 20</span>
      case 'stalled': return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-destructive/15 text-destructive">Stalled</span>
      default: return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-muted text-muted-foreground">{status}</span>
    }
  }

  const getVelocityColor = (v: string) => {
    switch (v?.toLowerCase()) {
      case 'fast': return 'text-[hsl(135,94%,60%)]'
      case 'medium': return 'text-[hsl(31,100%,65%)]'
      case 'slow': return 'text-destructive'
      default: return 'text-muted-foreground'
    }
  }

  const getConfidenceBadge = (c: string) => {
    switch (c?.toLowerCase()) {
      case 'high': return <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-[hsl(135,94%,60%)]/15 text-[hsl(135,94%,60%)]">High</span>
      case 'medium': return <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-[hsl(31,100%,65%)]/15 text-[hsl(31,100%,65%)]">Medium</span>
      case 'low': return <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-destructive/15 text-destructive">Low</span>
      default: return <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-muted text-muted-foreground">{c}</span>
    }
  }

  const getWeightBar = (weight: number, maxWeight: number = 1.5) => {
    const pct = Math.min((weight / maxWeight) * 100, 100)
    const color = weight >= 1.2 ? 'bg-[hsl(135,94%,60%)]' : weight >= 0.8 ? 'bg-primary' : 'bg-destructive'
    return (
      <div className="w-full bg-secondary rounded-full h-2">
        <div className={`h-2 rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
      </div>
    )
  }

  const tabs = [
    { id: 'overview' as const, label: 'Overview', icon: FiBarChart2 },
    { id: 'pages' as const, label: 'Page Performance', icon: FiTarget },
    { id: 'weights' as const, label: 'Scoring Weights', icon: FiSliders },
    { id: 'recommendations' as const, label: 'Recommendations', icon: FiAward },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <FiTrendingUp className="w-6 h-6 text-[hsl(135,94%,60%)]" />
            Rank Tracking Feedback Loop
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Self-improving scoring weights based on actual Google Search Console data. Compounds weekly.
          </p>
        </div>
      </div>

      {/* GSC Input / Trigger */}
      <div className="bg-card border border-border rounded-2xl p-5 shadow-lg shadow-black/10">
        <div className="flex items-center gap-2 mb-3">
          <FiDatabase className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold">Google Search Console Data Pull</h3>
          <span className="ml-auto text-xs text-muted-foreground">Powered by Rank Tracking Agent</span>
        </div>
        <div className="flex gap-3">
          <input
            type="text"
            value={siteUrl}
            onChange={(e) => setSiteUrl(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleFetchData() }}
            placeholder="Enter your site URL (e.g., mybillbook.in)"
            className="flex-1 px-3 py-2.5 rounded-xl bg-input border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            disabled={loading}
          />
          <button
            onClick={handleFetchData}
            disabled={!siteUrl.trim() || loading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/20"
          >
            {loading ? <FiLoader className="w-4 h-4 animate-spin" /> : <FiRefreshCw className="w-4 h-4" />}
            {loading ? 'Analyzing...' : 'Pull & Analyze'}
          </button>
        </div>
        {error && (
          <div className="flex items-center gap-2 mt-3 text-xs text-destructive bg-destructive/10 rounded-xl px-3 py-2">
            <FiXCircle className="w-3.5 h-3.5 flex-shrink-0" />{error}
          </div>
        )}
        {loading && (
          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-2 text-xs text-primary">
              <FiLoader className="w-3 h-3 animate-spin" />
              <span>Pulling GSC data, analyzing rank velocity, generating scoring weights...</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map(n => <div key={n} className="animate-pulse bg-muted rounded-xl h-16" />)}
            </div>
          </div>
        )}
      </div>

      {/* Data Display */}
      {displayData && (
        <>
          {/* Info bar */}
          <div className="flex items-center gap-4 text-xs text-muted-foreground bg-secondary/50 rounded-xl px-4 py-2.5 border border-border">
            <span className="flex items-center gap-1.5"><FiInfo className="w-3 h-3" /> Site: <strong className="text-foreground">{displayData.site_url}</strong></span>
            <span>Period: {displayData.analysis_period}</span>
            <span>Pages tracked: <strong className="text-foreground">{displayData.total_pages_tracked}</strong></span>
            <span className="ml-auto flex items-center gap-1.5">
              <FiZap className="w-3 h-3 text-[hsl(135,94%,60%)]" />
              Feedback loop active
            </span>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-secondary/50 rounded-xl p-1 border border-border">
            {tabs.map(tab => {
              const TabIcon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all flex-1 justify-center ${
                    activeTab === tab.id ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <TabIcon className="w-4 h-4" />{tab.label}
                </button>
              )
            })}
          </div>

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              {/* Quick metrics */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                {[
                  { label: 'Top 5 Pages', value: Array.isArray(displayData.pages_performance) ? displayData.pages_performance.filter(p => p.status === 'top5').length : 0, color: 'text-[hsl(135,94%,60%)]', icon: FiAward },
                  { label: 'Top 10 Pages', value: Array.isArray(displayData.pages_performance) ? displayData.pages_performance.filter(p => p.status === 'top10').length : 0, color: 'text-[hsl(191,97%,70%)]', icon: FiCheckCircle },
                  { label: 'Stalled', value: Array.isArray(displayData.pages_performance) ? displayData.pages_performance.filter(p => p.status === 'stalled').length : 0, color: 'text-destructive', icon: FiAlertTriangle },
                  { label: 'Avg Position', value: Array.isArray(displayData.pages_performance) && displayData.pages_performance.length > 0 ? (displayData.pages_performance.reduce((a, p) => a + p.current_position, 0) / displayData.pages_performance.length).toFixed(1) : '--', color: 'text-primary', icon: FiTarget },
                  { label: 'Total Clicks', value: Array.isArray(displayData.pages_performance) ? displayData.pages_performance.reduce((a, p) => a + p.clicks, 0).toLocaleString() : '0', color: 'text-[hsl(31,100%,65%)]', icon: FiTrendingUp },
                ].map(m => {
                  const MIcon = m.icon
                  return (
                    <div key={m.label} className="bg-card border border-border rounded-2xl p-4 shadow-lg shadow-black/10">
                      <div className="flex items-center gap-2">
                        <MIcon className={`w-4 h-4 ${m.color}`} />
                        <span className="text-xs text-muted-foreground">{m.label}</span>
                      </div>
                      <p className={`text-2xl font-bold mt-1 tracking-tight ${m.color}`}>{m.value}</p>
                    </div>
                  )
                })}
              </div>

              {/* Weekly summary */}
              {displayData.weekly_summary && (
                <div className="bg-card border border-border rounded-2xl p-5 shadow-lg shadow-black/10">
                  <div className="flex items-center gap-2 mb-3">
                    <FiBarChart2 className="w-4 h-4 text-primary" />
                    <h3 className="text-sm font-semibold">Weekly Summary</h3>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">{displayData.weekly_summary}</p>
                </div>
              )}

              {/* Next run adjustments */}
              {displayData.next_run_adjustments && (
                <div className="bg-primary/5 border border-primary/20 rounded-2xl p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <FiZap className="w-4 h-4 text-primary" />
                    <h3 className="text-sm font-semibold text-primary">Next Pipeline Run Adjustments</h3>
                  </div>
                  <p className="text-sm leading-relaxed">{displayData.next_run_adjustments}</p>
                </div>
              )}
            </div>
          )}

          {/* PAGES TAB */}
          {activeTab === 'pages' && (
            <div className="bg-card border border-border rounded-2xl shadow-lg shadow-black/10 overflow-hidden">
              <div className="p-4 border-b border-border">
                <h3 className="text-sm font-semibold">Page-Level Performance</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Click any row to expand details</p>
              </div>
              <div className="divide-y divide-border">
                {Array.isArray(displayData.pages_performance) && displayData.pages_performance.map((page, idx) => (
                  <div key={idx}>
                    <button
                      onClick={() => setExpandedRows(prev => ({ ...prev, [idx]: !prev[idx] }))}
                      className="w-full flex items-center gap-3 p-4 text-left hover:bg-secondary/30 transition-colors"
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        {getTrendIcon(page.trend)}
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate">{page.target_keyword}</p>
                          <p className="text-xs text-muted-foreground truncate">{page.url}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <div className="text-right">
                          <p className="text-sm font-bold">{page.current_position.toFixed(1)}</p>
                          <p className="text-[10px] text-muted-foreground">Position</p>
                        </div>
                        <div className={`text-right ${page.position_change < 0 ? 'text-[hsl(135,94%,60%)]' : page.position_change > 0 ? 'text-destructive' : 'text-muted-foreground'}`}>
                          <p className="text-xs font-semibold flex items-center gap-0.5">
                            {page.position_change < 0 ? <FiArrowUp className="w-3 h-3" /> : page.position_change > 0 ? <FiArrowDown className="w-3 h-3" /> : null}
                            {Math.abs(page.position_change).toFixed(1)}
                          </p>
                        </div>
                        <span className={`text-xs font-semibold ${getVelocityColor(page.rank_velocity)}`}>{page.rank_velocity}</span>
                        {getStatusBadge(page.status)}
                        {expandedRows[idx] ? <FiChevronUp className="w-4 h-4 text-muted-foreground" /> : <FiChevronDown className="w-4 h-4 text-muted-foreground" />}
                      </div>
                    </button>
                    {expandedRows[idx] && (
                      <div className="px-4 pb-4 pt-1 bg-secondary/20">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          <div className="bg-card rounded-xl p-3 border border-border">
                            <p className="text-[10px] text-muted-foreground font-medium">Impressions</p>
                            <p className="text-lg font-bold">{page.impressions.toLocaleString()}</p>
                          </div>
                          <div className="bg-card rounded-xl p-3 border border-border">
                            <p className="text-[10px] text-muted-foreground font-medium">Clicks</p>
                            <p className="text-lg font-bold">{page.clicks.toLocaleString()}</p>
                          </div>
                          <div className="bg-card rounded-xl p-3 border border-border">
                            <p className="text-[10px] text-muted-foreground font-medium">CTR</p>
                            <p className="text-lg font-bold">{page.ctr}%</p>
                          </div>
                          <div className="bg-card rounded-xl p-3 border border-border">
                            <p className="text-[10px] text-muted-foreground font-medium">Days to Top 10</p>
                            <p className="text-lg font-bold">{page.days_to_top10 === -1 ? 'N/A' : page.days_to_top10}</p>
                          </div>
                        </div>
                        <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                          <span>Initial: #{page.initial_position}</span>
                          <FiArrowDown className="w-3 h-3 rotate-[225deg] text-[hsl(135,94%,60%)]" />
                          <span>Current: #{page.current_position.toFixed(1)}</span>
                          <span className="ml-2">Trend: <strong className="text-foreground capitalize">{page.trend}</strong></span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* WEIGHTS TAB */}
          {activeTab === 'weights' && (
            <div className="space-y-4">
              {/* Sector Weights */}
              <div className="bg-card border border-border rounded-2xl p-5 shadow-lg shadow-black/10">
                <div className="flex items-center gap-2 mb-4">
                  <FiSliders className="w-4 h-4 text-primary" />
                  <h3 className="text-sm font-semibold">Sector Weights</h3>
                  <span className="text-xs text-muted-foreground ml-auto">Higher = prioritize in next research</span>
                </div>
                <div className="space-y-3">
                  {Array.isArray(displayData.scoring_weights?.sector_weights) && displayData.scoring_weights.sector_weights.map((sw, idx) => (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{sw.sector}</span>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold ${sw.change > 0 ? 'text-[hsl(135,94%,60%)]' : sw.change < 0 ? 'text-destructive' : 'text-muted-foreground'}`}>
                            {sw.change > 0 ? '+' : ''}{sw.change.toFixed(1)}
                          </span>
                          <span className="text-sm font-bold w-10 text-right">{sw.weight.toFixed(1)}x</span>
                          {getConfidenceBadge(sw.confidence)}
                        </div>
                      </div>
                      {getWeightBar(sw.weight)}
                      <p className="text-xs text-muted-foreground">{sw.reason}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Topic Type Weights */}
              <div className="bg-card border border-border rounded-2xl p-5 shadow-lg shadow-black/10">
                <div className="flex items-center gap-2 mb-4">
                  <FiTarget className="w-4 h-4 text-[hsl(326,100%,68%)]" />
                  <h3 className="text-sm font-semibold">Content Type Weights</h3>
                </div>
                <div className="space-y-3">
                  {Array.isArray(displayData.scoring_weights?.topic_type_weights) && displayData.scoring_weights.topic_type_weights.map((tw, idx) => (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{tw.type}</span>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold ${tw.change > 0 ? 'text-[hsl(135,94%,60%)]' : tw.change < 0 ? 'text-destructive' : 'text-muted-foreground'}`}>
                            {tw.change > 0 ? '+' : ''}{tw.change.toFixed(1)}
                          </span>
                          <span className="text-sm font-bold w-10 text-right">{tw.weight.toFixed(2)}x</span>
                          {getConfidenceBadge(tw.confidence)}
                        </div>
                      </div>
                      {getWeightBar(tw.weight)}
                      <p className="text-xs text-muted-foreground">{tw.reason}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Other scoring parameters */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="bg-card border border-border rounded-2xl p-4 shadow-lg shadow-black/10">
                  <div className="flex items-center gap-2 mb-2">
                    <FiAlertTriangle className="w-3.5 h-3.5 text-[hsl(31,100%,65%)]" />
                    <h4 className="text-xs font-semibold">Competition Threshold</h4>
                  </div>
                  <p className="text-sm font-bold">{displayData.scoring_weights?.competition_threshold?.optimal_range ?? 'N/A'}</p>
                  <p className="text-xs text-muted-foreground mt-1">Max: {displayData.scoring_weights?.competition_threshold?.max_competition ?? 'N/A'}</p>
                  <div className="mt-2">{getConfidenceBadge(displayData.scoring_weights?.competition_threshold?.confidence ?? '')}</div>
                </div>
                <div className="bg-card border border-border rounded-2xl p-4 shadow-lg shadow-black/10">
                  <div className="flex items-center gap-2 mb-2">
                    <FiBarChart2 className="w-3.5 h-3.5 text-[hsl(191,97%,70%)]" />
                    <h4 className="text-xs font-semibold">Content Length</h4>
                  </div>
                  <p className="text-sm font-bold">{displayData.scoring_weights?.content_length_bonus?.optimal_words ?? 'N/A'} words</p>
                  <p className="text-xs text-muted-foreground mt-1">{displayData.scoring_weights?.content_length_bonus?.performance_multiplier ?? 0}x performance vs shorter</p>
                  <div className="mt-2">{getConfidenceBadge(displayData.scoring_weights?.content_length_bonus?.confidence ?? '')}</div>
                </div>
                <div className="bg-card border border-border rounded-2xl p-4 shadow-lg shadow-black/10">
                  <div className="flex items-center gap-2 mb-2">
                    <FiClock className="w-3.5 h-3.5 text-[hsl(326,100%,68%)]" />
                    <h4 className="text-xs font-semibold">Freshness Factor</h4>
                  </div>
                  <div className="flex gap-3 mt-1">
                    <div>
                      <p className="text-xs text-muted-foreground">Trending</p>
                      <p className="text-sm font-bold">{displayData.scoring_weights?.freshness_factor?.trending_weight ?? 0}x</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Evergreen</p>
                      <p className="text-sm font-bold">{displayData.scoring_weights?.freshness_factor?.evergreen_weight ?? 0}x</p>
                    </div>
                  </div>
                  <div className="mt-2">{getConfidenceBadge(displayData.scoring_weights?.freshness_factor?.confidence ?? '')}</div>
                </div>
              </div>
            </div>
          )}

          {/* RECOMMENDATIONS TAB */}
          {activeTab === 'recommendations' && (
            <div className="space-y-3">
              {Array.isArray(displayData.recommendations) && displayData.recommendations.map((rec, idx) => (
                <div key={idx} className="bg-card border border-border rounded-2xl p-4 shadow-lg shadow-black/10">
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      rec.impact === 'high' ? 'bg-[hsl(135,94%,60%)]/15' : 'bg-[hsl(31,100%,65%)]/15'
                    }`}>
                      <span className="text-sm font-bold">{idx + 1}</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium leading-relaxed">{rec.action}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <span className="text-xs text-muted-foreground">Impact:</span>
                        <span className={`text-xs font-semibold capitalize ${rec.impact === 'high' ? 'text-[hsl(135,94%,60%)]' : 'text-[hsl(31,100%,65%)]'}`}>{rec.impact}</span>
                        <span className="text-xs text-muted-foreground">Confidence:</span>
                        {getConfidenceBadge(rec.confidence)}
                        <span className="text-xs text-muted-foreground">Data points: <strong className="text-foreground">{rec.data_points}</strong></span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Empty state */}
      {!displayData && !loading && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mb-4">
            <FiTrendingUp className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="font-semibold text-lg mb-1">No rank tracking data yet</h3>
          <p className="text-sm text-muted-foreground max-w-md mb-2">
            Enter your site URL above and pull Google Search Console data to see how your published SEO pages are performing and get AI-generated scoring weight updates.
          </p>
          <p className="text-xs text-muted-foreground max-w-md">
            The feedback loop compounds weekly -- each analysis improves your next pipeline run by teaching the system what actually works for your domain.
          </p>
        </div>
      )}
    </div>
  )
}
