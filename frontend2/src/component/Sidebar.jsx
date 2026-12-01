
import React from 'react'
import { NavLink } from 'react-router-dom'

import {
  LayoutDashboard,
  Table,
  Brush,
  Workflow,
  ChartNoAxesCombined,
  Brain,
  Download,
  Database,
  Upload
} from 'lucide-react'

const Sidebar = () => {

  const menuItems = [
    {
      name: 'Upload Dataset',
      path: '/dashboard',
      icon: Upload
    },
    {
      name: 'Overview',
      path: '/dashboard/overview',
      icon: LayoutDashboard
    },
    {
      name: 'Data Preview',
      path: '/dashboard/preview',
      icon: Table
    },
    {
      name: 'Visualizations',
      path: '/dashboard/visualizations',
      icon: ChartNoAxesCombined
    },
    {
      name: 'Cleaning Studio',
      path: '/dashboard/cleaning',
      icon: Brush
    },
    {
      name: 'Processing',
      path: '/dashboard/processing',
      icon: Workflow
    },
    {
      name: 'AIInsights',
      path: '/dashboard/insights',
      icon: Brain
    },
    // {
    //   name: 'Export',
    //   path: '/dashboard/export',
    //   icon: Download
    // }
  ]

  return (
    <aside className="w-[76px] min-h-screen shrink-0 bg-[#111111] border-r border-white/10 flex flex-col items-center py-6">

      {/* Logo */}
      <div className="mb-10">
        <Database size={27} className="text-white" />
      </div>

      {/* Navigation */}
      <nav className="flex flex-col items-center gap-4">

        {menuItems.map((item) => {

          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/dashboard'}
              title={item.name}
              className={({ isActive }) =>
                `w-11 h-11 flex items-center justify-center rounded-xl transition-all duration-200
                ${
                  isActive
                    ? 'bg-white text-black shadow-lg'
                    : 'text-gray-400 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon size={21} strokeWidth={1.8} />
            </NavLink>
          )
        })}

      </nav>

    </aside>
  )
}

export default Sidebar
