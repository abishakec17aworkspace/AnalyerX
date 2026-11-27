import React from 'react'
import { Outlet } from 'react-router-dom'

import Sidebar from '../component/Sidebar'
import Navbar from '../component/Navbar'

const DashboardLayout = () => {

  return (

    <div className="flex min-h-screen bg-black text-white">

      {/* Sidebar */}
      <Sidebar />

      {/* Main Dashboard */}
      <div className="flex-1 min-w-0 flex flex-col">

        {/* Navbar */}
        <Navbar />

        {/* Dynamic Page Content */}
        <main className="flex-1 p-4">

          <Outlet />

        </main>

      </div>

    </div>

  )
}

export default DashboardLayout