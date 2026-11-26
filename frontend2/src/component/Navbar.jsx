import React from 'react'

import {
  Search,
  Bell,
  UserCircle,
  ChevronDown
} from 'lucide-react'

const Navbar = () => {

  return (

    <header className="h-20 border-b border-white/10 bg-[#111111] px-8 flex items-center justify-between">

      {/* Left Section */}
      <div>
        <h2 className="text-xl font-semibold text-white">
          Dashboard
        </h2>

        <p className="text-xs text-gray-500">
          Analyze your dataset
        </p>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-6">

        {/* Search */}
        <div className="flex items-center gap-2 bg-[#1c1c1c] border border-white/10 rounded-xl px-4 py-2">

          <Search size={17} className="text-gray-500" />

          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent outline-none text-sm text-white w-36"
          />

        </div>

        {/* Notification */}
        <button className="text-gray-400 hover:text-white">
          <Bell size={20} />
        </button>

        {/* Profile */}
        <div className="flex items-center gap-3 cursor-pointer">

          <UserCircle size={30} />

          <div>
            <p className="text-sm text-white font-medium">
              User
            </p>

            <p className="text-xs text-gray-500">
              Analyst
            </p>
          </div>

          <ChevronDown size={16} className="text-gray-400" />

        </div>

      </div>

    </header>

  )
}

export default Navbar