import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import { Menu, User, Mail, LogOut, Shield } from 'lucide-react';

const Settings = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const userName = localStorage.getItem('userName') || 'User';
  const userEmail = localStorage.getItem('userEmail') || 'student@nu.edu.pk';
  const userRole = localStorage.getItem('userRole') || 'student';

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to log out?")) {
      localStorage.clear();
      window.location.href = "/auth";
    }
  };

  return (
    <div className="flex bg-[#faf8ff] min-h-screen font-sans">
      {/* Sidebar with Mobile Support */}
      <Sidebar isMobileOpen={isSidebarOpen} setMobileOpen={setIsSidebarOpen} />
      
      <main className="flex-1 p-4 md:p-10 ml-0 md:ml-64 transition-all duration-300">
        
        {/* Mobile Header */}
        <header className="flex items-center gap-4 mb-8">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="md:hidden p-2.5 bg-white rounded-xl shadow-sm border border-slate-100 text-[#004ac6]"
          >
            <Menu size={24} />
          </button>
          <h1 className="text-2xl md:text-3xl font-black text-[#191b23] tracking-tight">Account Settings</h1>
        </header>

        <div className="bg-white p-6 md:p-10 rounded-[2rem] border border-slate-100 w-full max-w-2xl shadow-[0_10px_40px_rgba(0,0,0,0.02)]">
          <div className="flex items-center gap-4 mb-8 pb-6 border-b border-slate-50">
             <div className="w-16 h-16 bg-[#f0f4ff] rounded-2xl flex items-center justify-center text-[#004ac6] font-black text-2xl">
                {userName.charAt(0).toUpperCase()}
             </div>
             <div>
                <h3 className="font-bold text-lg text-[#191b23]">Profile Overview</h3>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest flex items-center gap-1.5 mt-1">
                    <Shield size={12} className="text-blue-500" /> {userRole} Account
                </p>
             </div>
          </div>
          
          <div className="space-y-6">
            <div className="group">
              <label className="text-[10px] text-slate-400 uppercase font-black tracking-[0.2em] mb-2 block ml-1">Full Identity</label>
              <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-transparent group-hover:border-blue-100 transition-all">
                <User size={18} className="text-slate-300" />
                <p className="font-semibold text-sm text-[#191b23]">{userName}</p>
              </div>
            </div>

            <div className="group">
              <label className="text-[10px] text-slate-400 uppercase font-black tracking-[0.2em] mb-2 block ml-1">Contact Email</label>
              <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-transparent group-hover:border-blue-100 transition-all">
                <Mail size={18} className="text-slate-300" />
                <p className="font-semibold text-sm text-[#191b23]">{userEmail}</p>
              </div>
            </div>
          </div>
          
          <div className="mt-12 pt-8 border-t border-slate-50">
            <h4 className="text-xs font-black text-red-400 uppercase tracking-widest mb-4 ml-1">Danger Zone</h4>
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 px-6 py-3 bg-red-50 text-red-600 rounded-xl font-bold text-sm hover:bg-red-100 transition-colors"
            >
              <LogOut size={18} /> Sign Out from EduVault
            </button>
            <p className="text-[10px] text-slate-400 mt-4 italic ml-1">
                Your session will be terminated and all local vault keys will be cleared.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Settings;