import { useState } from 'react'
import Navbar  from './Navbar'
import Sidebar from './Sidebar'

/**
 * Shared shell for all authenticated pages.
 * Provides fixed Navbar + collapsible Sidebar + scrollable main content.
 */
export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="app-layout">
      <Navbar
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((o) => !o)}
      />

      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="main-with-sidebar animate-fade">
        {children}
      </main>
    </div>
  )
}
