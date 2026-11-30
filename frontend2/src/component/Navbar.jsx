
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  Bell,
  UserCircle,
  ChevronDown,
  User,
  LogOut
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const Navbar = () => {

  const [dropdownOpen, setDropdownOpen] = useState(false);

  const navigate = useNavigate();

  const { user, logout } = useAuth();

  // Get logged-in user's details
  const userName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    "User";

  const userEmail = user?.email || "Analyst";

  // Profile navigation
  const handleProfile = () => {
    setDropdownOpen(false);
    navigate("/dashboard/profile");
  };

  // Logout
  const handleLogout = async () => {
    try {
      await logout();
      setDropdownOpen(false);
      navigate("/Login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error.message);
    }
  };

  return (
    <header className="h-20 border-b border-white/10 bg-[#111111] px-8 flex items-center justify-between">

      {/* Left Section */}
      <div>
        <h2 className="text-2xl font-light text-white">
          Analytic Studio
        </h2>

        <p className="text-xs text-gray-500">
          Dashboard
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
        <button className="text-gray-400 hover:text-white transition">
          <Bell size={20} />
        </button>

        {/* Profile Dropdown */}
        <div className="relative">

          {/* Profile Trigger */}
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-3 cursor-pointer group"
          >

            <UserCircle
              size={30}
              className="text-gray-400 group-hover:text-white transition"
            />

            <div className="text-left">
              <p className="text-sm text-white font-medium">
                {userName}
              </p>

              <p className="text-xs text-gray-500 max-w-36 truncate">
                {userEmail}
              </p>
            </div>

            <ChevronDown
              size={16}
              className={`text-gray-400 transition-transform duration-200 ${
                dropdownOpen ? "rotate-180" : ""
              }`}
            />

          </button>

          {/* Dropdown Box */}
          {dropdownOpen && (
            <div className="absolute right-0 top-14 w-52 bg-[#1b1b1b] border border-white/10 rounded-xl shadow-2xl p-2 z-50">

              {/* Profile */}
              <button
                onClick={handleProfile}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-300 hover:bg-white/10 hover:text-white transition text-sm"
              >
                <User size={17} />
                <span>Profile</span>
              </button>

              {/* Divider */}
              <div className="h-px bg-white/10 my-2" />

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-400 hover:bg-red-500/10 transition text-sm"
              >
                <LogOut size={17} />
                <span>Logout</span>
              </button>

            </div>
          )}

        </div>

      </div>

    </header>
  );
};

export default Navbar;
