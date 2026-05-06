import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Resources from './pages/Resources';
import MyUploads from './pages/MyUploads';
import Settings from './pages/Settings';
import ResourcePreview from './pages/ResourcePreview';
import AdminPanel from './pages/AdminPanel'; // Import the new Admin Panel

function App() {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('userRole');

  return (
    <BrowserRouter>
      <Routes>
        {/* Protected Routes: Require Token */}
        <Route path="/" element={token ? <Dashboard /> : <Navigate to="/auth" />} />
        <Route path="/resources" element={token ? <Resources /> : <Navigate to="/auth" />} />
        <Route path="/my-uploads" element={token ? <MyUploads /> : <Navigate to="/auth" />} />
        <Route path="/settings" element={token ? <Settings /> : <Navigate to="/auth" />} />
        <Route path="/resource/:id" element={token ? <ResourcePreview /> : <Navigate to="/auth" />} />

        {/* Admin Route: Requires Token AND Admin Role */}
        <Route 
          path="/admin" 
          element={token && userRole === 'admin' ? <AdminPanel /> : <Navigate to="/" />} 
        />

        {/* Public Route: Only if not logged in */}
        <Route path="/auth" element={!token ? <Auth /> : <Navigate to="/" />} />
        
        {/* Fallback */}
        <Route path="*" element={<Navigate to={token ? "/" : "/auth"} />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;