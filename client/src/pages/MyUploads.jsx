import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../api';
import { Menu, FileText, Trash2, ExternalLink } from 'lucide-react'; // Added icons

const MyUploads = () => {
  const [uploads, setUploads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Mobile Sidebar State

  useEffect(() => {
    fetchMyUploads();
  }, []);

  const fetchMyUploads = async () => {
    try {
      setLoading(true);
      const res = await api.get('/resources/my-uploads');
      setUploads(res.data);
    } catch (err) {
      console.error("Error fetching uploads:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this resource?")) {
      try {
        await api.delete(`/resources/${id}`);
        setUploads(uploads.filter(item => item._id !== id));
      } catch (err) {
        alert("Failed to delete resource");
      }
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
            className="md:hidden p-2 bg-white rounded-lg shadow-sm border border-slate-100 text-[#004ac6]"
          >
            <Menu size={24} />
          </button>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-[#191b23]">My Uploads</h1>
            <p className="text-slate-400 text-xs md:text-sm font-medium">Manage your shared academic documents.</p>
          </div>
        </header>

        {loading ? (
          <div className="flex items-center gap-3 text-slate-400 py-10">
            <div className="w-5 h-5 border-2 border-[#004ac6] border-t-transparent rounded-full animate-spin"></div>
            <p className="font-medium text-sm">Retrieving your vault items...</p>
          </div>
        ) : uploads.length === 0 ? (
          <div className="bg-white p-10 md:p-16 rounded-[2rem] border border-slate-100 text-center shadow-sm">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                <FileText size={32} />
            </div>
            <h2 className="text-lg font-bold text-[#191b23] mb-2">No Uploads Found</h2>
            <p className="text-slate-500 text-sm max-w-xs mx-auto italic">You haven't uploaded any resources yet. Contribute to the community to see them here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {uploads.map(item => (
              <div key={item._id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group">
                <div className="flex justify-between items-start mb-4">
                    <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-[#004ac6]">
                        <FileText size={20} />
                    </div>
                    <span className="text-[10px] font-black bg-slate-100 px-2 py-1 rounded text-slate-500 uppercase tracking-widest">
                        {item.subject}
                    </span>
                </div>

                <h3 className="font-bold text-lg text-[#191b23] mb-1 line-clamp-1 group-hover:text-[#004ac6] transition-colors">{item.title}</h3>
                <p className="text-xs text-slate-400 font-medium mb-6 uppercase tracking-tighter">Uploaded on {new Date(item.createdAt).toLocaleDateString()}</p>
                
                <div className="flex justify-between items-center pt-4 border-t border-slate-50">
                  <a 
                    href={item.fileUrl} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="text-[#004ac6] text-xs font-bold flex items-center gap-1.5 hover:underline"
                  >
                    <ExternalLink size={14} /> View File
                  </a>
                  <button 
                    onClick={() => handleDelete(item._id)}
                    className="text-red-500 p-2 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete Resource"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default MyUploads;