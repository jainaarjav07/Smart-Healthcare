import { Outlet } from 'react-router-dom'
import { Sidebar, TopBar } from './Sidebar'
import { CommandPalette } from '../ui/CommandPalette'
import { useAppStore } from '../../store'

interface DashboardLayoutProps { title: string }

export function DashboardLayout({ title }: DashboardLayoutProps) {
  const { sidebarOpen } = useAppStore()
  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg)]">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar title={title} />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
      <CommandPalette />
    </div>
  )
}
