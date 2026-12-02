
import React from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "../component/Sidebar";
import Navbar from "../component/Navbar";

const DashboardLayout = () => {
  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-black text-white">

      {/* SIDEBAR - ORIGINAL COMPONENT */}
      <div className="shrink-0">
        <Sidebar />
      </div>

      {/* MAIN DASHBOARD */}
      <div className="flex min-w-0 flex-1 flex-col">

        {/* NAVBAR - ORIGINAL COMPONENT */}
        <div className="w-full min-w-0">
          <Navbar />
        </div>

        {/* DYNAMIC PAGE CONTENT */}
        <main className="w-full min-w-0 flex-1 p-2 sm:p-3 md:p-4 lg:p-5">
          <Outlet />
        </main>

      </div>

    </div>
  );
};

export default DashboardLayout;
