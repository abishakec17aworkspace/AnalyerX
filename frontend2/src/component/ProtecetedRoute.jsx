
import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useAuth();

  // Wait until Supabase checks the session
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        Checking authentication...
      </div>
    );
  }

  // Redirect only if the user is not authenticated
  return isAuthenticated
    ? <Outlet />
    : <Navigate to="/Login" replace />;
};

export default ProtectedRoute;
