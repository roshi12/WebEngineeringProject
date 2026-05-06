import React from 'react';
import { 
  LayoutGrid, 
  FileText, 
  UploadCloud, 
  Settings, 
  LogOut, 
  ShieldCheck, 
  X, 
  Library // Added for My Library
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const NavItem = ({ icon, label, active, onClick }) => (
  <div 
    onClick={onClick}
    className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 ${active ? 'bg-[#004ac6] text-white shadow-md shadow-blue-100' : 'text-[#434655] hover:bg-slate-50'}`}
  >
    {icon} <span className="font-medium">{label}</span>
  </div>
);

const Sidebar = ({ isMobileOpen, setMobileOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const userName = localStorage.getItem('userName') || 'User';
  const userRole = localStorage.getItem('userRole') || 'user';

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to log out?")) {
      localStorage.clear();
      window.location.href = "/auth";
    }
  };

  const handleNav = (path) => {
    navigate(path);
    if (setMobileOpen) setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[45] md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`
        fixed top-0 left-0 h-screen w-64 bg-white border-r border-slate-200 p-6 flex flex-col z-[50] 
        transition-transform duration-300 ease-in-out
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        
        <div className="flex items-center justify-between mb-10 px-2">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#004ac6] rounded-lg flex items-center justify-center text-white font-bold italic shadow-lg shadow-blue-100">EV</div>
            <div className="text-xl font-bold text-[#191b23] tracking-tight">EduVault</div>
          </div>
          <button onClick={() => setMobileOpen(false)} className="md:hidden text-slate-400"><X size={24} /></button>
        </div>
        
        <nav className="flex-1 space-y-2">
          <NavItem 
            icon={<LayoutGrid size={20}/>} 
            label="Dashboard" 
            active={location.pathname === '/'} 
            onClick={() => handleNav('/')} 
          />
          <NavItem 
            icon={<FileText size={20}/>} 
            label="Resources" 
            active={location.pathname === '/resources'} 
            onClick={() => handleNav('/resources')} 
          />
          
          {/* NEW: MY LIBRARY LINK */}
          <NavItem 
            icon={<Library size={20}/>} 
            label="My Library" 
            active={location.pathname === '/library'} 
            onClick={() => handleNav('/library')} 
          />

          <NavItem 
            icon={<UploadCloud size={20}/>} 
            label="My Uploads" 
            active={location.pathname === '/my-uploads'} 
            onClick={() => handleNav('/my-uploads')} 
          />
          
          {userRole === 'admin' && (
              <NavItem 
                  icon={<ShieldCheck size={20} className={location.pathname === '/admin' ? 'text-white' : 'text-amber-500'} />} 
                  label="Admin Panel" 
                  active={location.pathname === '/admin'} 
                  onClick={() => handleNav('/admin')} 
              />
          )}

          <NavItem 
            icon={<Settings size={20}/>} 
            label="Settings" 
            active={location.pathname === '/settings'} 
            onClick={() => handleNav('/settings')} 
          />
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-100">
          <div className="flex items-center gap-3 p-3 bg-[#faf8ff] rounded-2xl mb-4 border border-slate-50">
            <div className="w-10 h-10 bg-[#004ac6] text-white rounded-xl flex items-center justify-center font-bold shadow-sm">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-[#191b23] truncate">{userName}</p>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{userRole}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 w-full px-4 py-2 text-xs font-bold text-red-500 hover:bg-red-50 rounded-xl transition duration-200">
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;