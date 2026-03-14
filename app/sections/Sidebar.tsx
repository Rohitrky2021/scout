'use client'

import { FiHome, FiLayers, FiSettings, FiChevronLeft, FiChevronRight, FiZap, FiTrendingUp } from 'react-icons/fi'

interface SidebarProps {
  activeView: string
  onNavigate: (view: string) => void
  collapsed: boolean
  onToggleCollapse: () => void
}

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: FiHome },
  { id: 'pipeline', label: 'Pipeline Runs', icon: FiLayers },
  { id: 'ranktracking', label: 'Rank Tracking', icon: FiTrendingUp },
  { id: 'settings', label: 'Settings', icon: FiSettings },
]

export default function Sidebar({ activeView, onNavigate, collapsed, onToggleCollapse }: SidebarProps) {
  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-[hsl(231,18%,12%)] border-r border-border flex flex-col transition-all duration-300 z-40 ${collapsed ? 'w-16' : 'w-56'}`}
    >
      <div className="flex items-center gap-2 px-4 py-5 border-b border-border min-h-[64px]">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
          <FiZap className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <span className="font-bold text-base tracking-tight text-foreground whitespace-nowrap">
            SEO Pipeline
          </span>
        )}
      </div>

      <nav className="flex-1 px-2 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id
          const Icon = item.icon
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${isActive ? 'bg-primary/15 text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}
              title={collapsed ? item.label : undefined}
            >
              <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-primary' : ''}`} />
              {!collapsed && <span>{item.label}</span>}
            </button>
          )
        })}
      </nav>

      <div className="px-2 py-3 border-t border-border">
        <button
          onClick={onToggleCollapse}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-all duration-200"
        >
          {collapsed ? <FiChevronRight className="w-4 h-4" /> : <FiChevronLeft className="w-4 h-4" />}
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  )
}
