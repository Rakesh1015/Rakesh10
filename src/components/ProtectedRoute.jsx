import React, { useState, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, userData, loading } = useAuth();
  const location = useLocation();
  const [waitTimeout, setWaitTimeout] = useState(false);

  // If allowedRoles is required but userData is still null (fetching),
  // give it max 3 seconds before giving up and letting user through
  useEffect(() => {
    if (user && allowedRoles && !userData) {
      const timer = setTimeout(() => setWaitTimeout(true), 3000);
      return () => clearTimeout(timer);
    }
  }, [user, allowedRoles, userData]);

  // Still resolving Firebase auth
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading MediVault...</p>
      </div>
    );
  }

  // Not logged in
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Role check required
  if (allowedRoles) {
    // Still waiting for userData from Firestore
    if (!userData && !waitTimeout) {
      return (
        <div className="loading-screen">
          <div className="spinner"></div>
          <p>Loading your profile...</p>
        </div>
      );
    }
    // userData loaded — check role
    if (userData && !allowedRoles.includes(userData.role)) {
      return <Navigate to="/unauthorized" replace />;
    }
    // waitTimeout hit & still no userData — let through (avoid infinite block)
  }

  return children;
};

export default ProtectedRoute;
