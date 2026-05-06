import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import UploadModal from '../components/UploadModal';
import api from '../api';
import { Search, Bell, Star, Bookmark, ExternalLink, Trash2, Menu, Filter } from 'lucide-react';

const Resources = () => {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeSubject, setActiveSubject] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Mobile Sidebar State

  const userRole = localStorage.getItem('userRole');

  useEffect(() => {
    fetchResources(1, '', '');
  }, []);

  const fetchResources = async (pageNum = 1, query = '', subject = '') => {
    try {
      setLoading(true);
      const res = await api.get(`/resources?search=${query}&subject=${subject}&page=${pageNum}&limit=6`);
      
      if (pageNum === 1) {
        setResources(res.data.resources || []);
      } else {
        setResources(prev => [...prev, ...res.data.resources]);
      }
      
      setTotalPages(res.data.totalPages);
      setPage(pageNum);
    } catch (err) {
      console.error("Error fetching resources:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    if (e.key === 'Enter') {
      fetchResources(1, searchTerm, activeSubject);
    }
  };

  const handleFilterClick = (sub) => {
    const newSub = activeSubject === sub ? '' : sub;
    setActiveSubject(newSub);
    fetchResources(1, searchTerm, newSub);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Admin: Are you sure you want to delete this resource?")) {
      try {
        await api.delete(`/resources/${id}`);
        setResources(resources.filter(r => r._id !== id));
      } catch (err) {
        alert("Delete failed");
      }
    }
  };

  return (
    <div className="flex min-h-screen bg-[#faf8ff] font-sans text-[#191b23]">
      <Sidebar isMobileOpen={isSidebarOpen} setMobileOpen={setIsSidebarOpen} />
      <UploadModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      
      <main className="flex-1 p-4 md:p-8 ml-0 md:ml-64 transition-all duration-300">
        {/* Header Section */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden p-2 bg-white rounded-lg shadow-sm border border-slate-100 text-[#004ac6]"
            >
              <Menu size={24} />
            </button>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#004ac6]">Academic Resources</h1>
              <p className="text-slate-500 text-xs md:text-sm mt-1 hidden xs:block">Access peer-reviewed materials and research papers.</p>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-4 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64 md:w-80">
              <Search className="absolute left-3 top-3 text-slate-400" size={18} />
              <input 
                className="pl-10 pr-4 py-2.5 w-full bg-white border border-slate-200 rounded-full outline-none focus:ring-2 focus:ring-[#004ac6] transition shadow-sm text-sm"
                placeholder="Search resources..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleSearch}
              />
            </div>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="bg-[#004ac6] text-white px-5 py-2.5 rounded-full font-bold text-xs md:text-sm hover:bg-[#003ea8] transition shadow-lg"
            >
              Upload
            </button>
          </div>
        </header>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Filters Panel - Becomes a horizontal chip bar on small screens */}
          <aside className="w-full md:w-60 flex-shrink-0 space-y-4 md:space-y-8">
            <div className="flex justify-between items-center border-b border-slate-200 pb-2 md:pb-4">
              <h2 className="font-bold text-lg flex items-center gap-2">
                <Filter size={18} className="text-slate-400" />
                Filters
              </h2>
              <button 
                onClick={() => {setSearchTerm(''); setActiveSubject(''); fetchResources(1, '', '');}} 
                className="text-xs text-[#004ac6] font-bold hover:underline"
              >
                Reset All
              </button>
            </div>
            
            <div className="overflow-x-auto no-scrollbar pb-2 md:pb-0">
              <h3 className="hidden md:block font-bold text-[10px] text-slate-400 uppercase tracking-[0.2em] mb-4">Subject Area</h3>
              <div className="flex md:flex-col gap-2">
                {['Physics', 'Biology', 'Math', 'Computing', 'Economics'].map(sub => (
                  <button 
                    key={sub} 
                    onClick={() => handleFilterClick(sub)}
                    className={`whitespace-nowrap text-left px-4 py-2 md:py-2.5 rounded-xl text-xs md:text-sm font-semibold transition ${activeSubject === sub ? 'bg-[#004ac6] text-white shadow-md' : 'bg-white text-slate-600 border border-slate-100 md:border-slate-200 hover:border-[#004ac6]'}`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Grid Content */}
          <div className="flex-1">
            {loading && page === 1 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-64 bg-slate-200 rounded-2xl"></div>)}
              </div>
            ) : resources.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {resources.map((res) => (
                    <ResourceCard 
                      key={res._id}
                      resource={res}
                      isAdmin={userRole === 'admin'}
                      onDelete={() => handleDelete(res._id)}
                    />
                  ))}
                </div>
                {page < totalPages && (
                  <div className="flex justify-center mt-12 pb-10">
                    <button 
                      onClick={() => fetchResources(page + 1, searchTerm, activeSubject)}
                      className="px-10 py-3 bg-white border border-slate-200 rounded-full font-bold text-xs md:text-sm text-slate-600 hover:bg-slate-50 transition shadow-sm"
                    >
                      Load More Resources
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-24 md:py-32 bg-white rounded-[2rem] border-2 border-dashed border-slate-100 px-6">
                <p className="text-slate-400 font-semibold italic text-sm md:text-base">No results found in the vault.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

const ResourceCard = ({ resource, isAdmin, onDelete }) => {
    // We add navigation to the card for mobile UX consistency
    const navigate = React.useMemo(() => {
        // Since this is a sub-component, we use a custom hook-like approach or pass it
        // But better yet, we just handle the click on the container
    }, []);

  return (
    <div 
      className="bg-white p-5 rounded-[1.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 group relative flex flex-col h-full"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="w-12 h-12 bg-[#f0f4ff] rounded-xl flex items-center justify-center text-2xl">📄</div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-black bg-[#faf8ff] text-[#004ac6] border border-blue-100 px-2.5 py-1 rounded-lg uppercase">PDF</span>
          {isAdmin && (
            <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-2 text-white bg-red-500 rounded-lg hover:bg-red-600 transition shadow-lg shadow-red-100">
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>
      
      <h3 className="font-bold text-base md:text-lg mb-1 leading-tight group-hover:text-[#004ac6] transition line-clamp-2 h-12">
        {resource.title}
      </h3>
      <p className="text-[11px] text-slate-400 font-medium mb-4">
        by <span className="text-slate-700">{resource.uploadedBy?.name || 'Contributor'}</span>
      </p>
      
      <div className="flex items-center gap-2 mb-6 mt-auto">
        <span className="px-3 py-1 bg-slate-50 text-slate-500 text-[10px] font-black rounded-lg border border-slate-100 uppercase tracking-tighter">
          {resource.subject}
        </span>
      </div>

      <div className="flex justify-between items-center pt-4 border-t border-slate-50">
        <div className="flex items-center gap-1 text-amber-500 text-xs font-black">
          <Star size={14} fill="currentColor" /> 4.9
        </div>
        <div className="flex gap-2">
          <button className="p-2 text-slate-300 hover:text-blue-500 transition hidden xs:block">
            <Bookmark size={18} />
          </button>
          <a href={resource.fileUrl} target="_blank" rel="noreferrer" className="p-2 text-[#004ac6] bg-blue-50 rounded-xl hover:bg-[#004ac6] hover:text-white transition-colors">
            <ExternalLink size={18} />
          </a>
        </div>
      </div>
    </div>
  );
};

export default Resources;