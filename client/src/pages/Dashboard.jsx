import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom'; 
import Sidebar from '../components/Sidebar';
import UploadModal from '../components/UploadModal';
import EduBot from '../components/EduBot'; 
import api from '../api';
import { Bell, Search, ExternalLink, Star, ArrowRight, Menu } from 'lucide-react'; // Added Menu

const Dashboard = () => {
  const [resources, setResources] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Mobile Sidebar State
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate(); 
  const userName = localStorage.getItem('userName') || 'Student';

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async (searchQuery = '') => {
    try {
      const res = await api.get(`/resources?search=${searchQuery}&limit=6`);
      setResources(res.data.resources || []);
    } catch (err) {
      console.error("Dashboard Fetch failed", err);
    }
  };

  const handleSearch = (e) => {
    if (e.key === 'Enter') {
      fetchData(searchTerm);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#faf8ff] font-sans text-[#191b23]">
      {/* Updated Sidebar with Mobile Props */}
      <Sidebar isMobileOpen={isSidebarOpen} setMobileOpen={setIsSidebarOpen} />
      
      <UploadModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <EduBot /> 

      {/* ml-0 on mobile, md:ml-64 on desktop */}
      <main className="flex-1 p-4 md:p-8 ml-0 md:ml-64 transition-all duration-300">
        
        {/* Header Section */}
        <header className="flex justify-between items-center mb-8 md:mb-10 gap-4">
          {/* Hamburger Menu - Visible only on Mobile */}
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="md:hidden p-2.5 bg-white rounded-xl shadow-sm border border-slate-100 text-[#004ac6]"
          >
            <Menu size={24} />
          </button>

          <div className="relative flex-1 max-w-96 group hidden sm:block">
            <Search className="absolute left-4 top-3 text-slate-300 group-focus-within:text-[#004ac6] transition-colors" size={18} />
            <input 
              className="w-full pl-12 pr-4 py-3 bg-white border border-slate-100 rounded-full outline-none shadow-sm focus:ring-4 focus:ring-blue-50 focus:border-[#004ac6] transition-all text-sm" 
              placeholder="Search resource vault..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleSearch}
            />
          </div>

          <div className="flex items-center gap-3 md:gap-5 ml-auto">
            <button 
              onClick={() => setIsModalOpen(true)}
              className="bg-[#004ac6] text-white px-5 md:px-8 py-2.5 md:py-3 rounded-full text-xs md:text-sm font-bold hover:bg-[#003ea8] shadow-lg shadow-blue-100 transition-all"
            >
              Upload
            </button>
            <div className="relative cursor-pointer p-2 md:p-2.5 bg-white rounded-xl shadow-sm border border-slate-100 hidden xs:flex">
                <Bell size={20} className="text-slate-500" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </div>
          </div>
        </header>

        {/* Welcome Banner */}
        <div className="mb-8 md:mb-10">
            <h1 className="text-2xl md:text-4xl font-black tracking-tight mb-2 uppercase leading-tight">
                Welcome, <span className="text-[#004ac6]">{userName}!</span>
            </h1>
            <p className="text-slate-400 font-medium text-xs md:text-sm border-l-4 border-[#004ac6] pl-4 max-w-2xl">
              Your academic hub for centralized resources and collaboration. Everything you need for the semester is right here.
            </p>
        </div>
        
        {/* Dynamic Stats Section - Stack on mobile, 3 cols on desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 mb-10 md:mb-12">
          <StatCard title={`${resources.length}`} sub="Resources Found" color="text-[#004ac6]" />
          <StatCard title="Verified" sub="Account Status" color="text-emerald-500" />
          <StatCard title="1,250" sub="User Points" color="text-amber-500" />
        </div>

        {/* Recommended Resources */}
        <section>
          <div className="flex flex-col xs:flex-row justify-between items-start xs:items-end mb-6 md:mb-8 px-2 gap-4">
            <div>
                <h2 className="text-xl md:text-2xl font-black tracking-tight text-[#191b23]">Recommended For You</h2>
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-1">Based on recent activity</p>
            </div>
            <button 
                onClick={() => navigate('/resources')}
                className="text-[#004ac6] text-[10px] md:text-xs font-black uppercase tracking-widest hover:underline bg-blue-50 px-4 py-2 rounded-lg transition-colors whitespace-nowrap"
            >
                Explore All →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {resources.length > 0 ? (
              resources.slice(0, 3).map(res => (
                <ResourceCard 
                  key={res._id} 
                  id={res._id}
                  title={res.title} 
                  type="PDF" 
                  sub={res.subject} 
                  url={res.fileUrl}
                />
              ))
            ) : (
              <div className="col-span-full bg-white py-16 md:py-24 rounded-[2rem] md:rounded-[2.5rem] border-2 border-dashed border-slate-100 text-center px-6">
                <div className="w-12 h-12 md:w-16 md:h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                    <Search size={24} />
                </div>
                <p className="text-slate-400 text-sm md:text-base font-bold italic">The vault is quiet. Be the first to upload a resource!</p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

// Internal Components
const StatCard = ({ title, sub, color }) => (
  <div className="bg-white p-6 md:p-8 rounded-2xl md:rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all group">
    <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-black mb-1 group-hover:text-[#004ac6] transition-colors">{sub}</p>
    <p className={`text-2xl md:text-4xl font-black ${color} tracking-tighter`}>{title}</p>
    <div className="w-full h-1 bg-slate-50 mt-4 md:mt-5 rounded-full overflow-hidden">
        <div className="w-2/3 h-full bg-[#004ac6] opacity-20"></div>
    </div>
  </div>
);

const ResourceCard = ({ id, title, type, sub, url }) => {
  const navigate = useNavigate();

  return (
    <div 
      onClick={() => navigate(`/resource/${id}`)} 
      className="bg-white p-5 rounded-[2rem] md:rounded-[2.2rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 group cursor-pointer relative"
    >
      <div className="h-36 md:h-44 bg-slate-50 rounded-[1.5rem] md:rounded-[1.8rem] mb-5 flex items-center justify-center text-4xl md:text-5xl group-hover:bg-blue-50 transition-colors duration-500">
        📄
      </div>
      
      <div className="flex justify-between items-start mb-4">
          <div className="flex-1 pr-2">
              <div className="flex items-center gap-2 mb-2">
                  <span className="text-[9px] bg-[#f0f3ff] text-[#004ac6] px-2.5 py-1 rounded-lg font-black uppercase tracking-tighter border border-blue-100">
                      {type}
                  </span>
                  <div className="flex items-center text-amber-500 gap-0.5">
                      <Star size={10} fill="currentColor" />
                      <span className="text-[10px] font-black">4.9</span>
                  </div>
              </div>
              <h3 className="font-bold text-base md:text-lg text-[#191b23] line-clamp-1 group-hover:text-[#004ac6] transition-colors">{title}</h3>
              <p className="text-[10px] md:text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">{sub}</p>
          </div>
          <button 
              className="p-2.5 md:p-3 bg-slate-50 text-slate-400 hover:text-[#004ac6] hover:bg-white hover:shadow-sm rounded-xl md:rounded-2xl transition-all"
              onClick={(e) => {
                  e.stopPropagation(); 
                  window.open(url, '_blank');
              }}
          >
              <ExternalLink size={16} />
          </button>
      </div>

      <div className="pt-4 border-t border-slate-50 flex justify-between items-center group-hover:border-blue-50 transition-colors">
          <span className="text-[9px] text-slate-300 font-black uppercase tracking-[0.2em] group-hover:text-[#004ac6]">View Details</span>
          <div className="w-7 h-7 bg-slate-50 rounded-full flex items-center justify-center group-hover:bg-[#004ac6] group-hover:text-white transition-all">
              <ArrowRight size={14} />
          </div>
      </div>
    </div>
  );
};

export default Dashboard;