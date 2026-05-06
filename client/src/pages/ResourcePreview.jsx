import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Search, Bell, Download, Bookmark, Maximize, 
  Star, MessageSquare, ChevronLeft, Send, Trash2, 
  Flag, Menu, Loader2 
} from 'lucide-react';
import api from '../api';
import Sidebar from '../components/Sidebar';
import toast from 'react-hot-toast'; // 1. Added Toast

const ResourcePreview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [resource, setResource] = useState(null);
  const [commentText, setCommentText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false); // 2. Added Bookmark state
  
  const userRole = localStorage.getItem('userRole');

  useEffect(() => {
    fetchResource();
    checkBookmarkStatus();
  }, [id]);

  const fetchResource = async () => {
    try {
      const res = await api.get(`/resources/${id}`);
      setResource(res.data);
    } catch (err) {
      toast.error("Failed to load resource.");
      navigate('/');
    }
  };

  // Check if this resource is in user's bookmarks
  const checkBookmarkStatus = async () => {
    try {
      const res = await api.get('/auth/bookmarks');
      const isSaved = res.data.some(item => item._id === id);
      setIsBookmarked(isSaved);
    } catch (err) {
      console.error("Bookmark check failed");
    }
  };

  const handleBookmark = async () => {
    try {
      const res = await api.post(`/auth/bookmark/${id}`);
      setIsBookmarked(!isBookmarked);
      toast.success(res.data.message, {
        icon: isBookmarked ? '🗑️' : '🔖',
        style: { borderRadius: '10px', background: '#333', color: '#fff' }
      });
    } catch (err) {
      toast.error("Library update failed.");
    }
  };

  const handleReport = async () => {
    const reason = prompt("Why are you reporting this resource?");
    if (!reason) return;
    try {
      await api.post(`/resources/${id}/report`, { reason });
      toast.success("Report submitted to administrators", { icon: '🚩' });
    } catch (err) {
      toast.error("Failed to send report.");
    }
  };

  const handleDownload = async () => {
    const loadingToast = toast.loading("Preparing download...");
    try {
      await api.patch(`/resources/${id}/download`);
      setResource(prev => ({ ...prev, downloads: (prev.downloads || 0) + 1 }));
      window.open(resource.fileUrl, '_blank');
      toast.dismiss(loadingToast);
      toast.success("Download started!");
    } catch (err) {
      toast.dismiss(loadingToast);
      toast.error("Download failed.");
    }
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setIsSubmitting(true);
    try {
      const res = await api.post(`/resources/${id}/comments`, { text: commentText });
      setResource({ ...resource, comments: res.data });
      setCommentText(""); 
      toast.success("Comment posted!");
    } catch (err) {
      toast.error("Failed to post comment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRate = (val) => {
    setUserRating(val);
    toast.success(`You rated this ${val} stars!`, { icon: '⭐' });
  };

  if (!resource) return (
    <div className="h-screen flex flex-col items-center justify-center bg-[#faf8ff] gap-4">
      <Loader2 className="animate-spin text-[#004ac6]" size={40} />
      <p className="font-bold text-[#004ac6] animate-pulse uppercase tracking-widest text-[10px]">Vault Synchronizing...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#faf8ff] font-sans text-[#191b23]">
      <Sidebar isMobileOpen={isSidebarOpen} setMobileOpen={setIsSidebarOpen} />
      
      <main className="ml-0 md:ml-64 p-4 md:p-8 transition-all duration-300">
        <header className="flex justify-between items-center mb-6 md:mb-8 gap-4">
          <div className="flex items-center gap-2 md:gap-6">
            <button onClick={() => setIsSidebarOpen(true)} className="md:hidden p-2 bg-white rounded-xl shadow-sm text-[#004ac6] border border-slate-100"><Menu size={20} /></button>
            <button onClick={() => navigate(-1)} className="p-2 hover:bg-white rounded-full transition shadow-sm border border-transparent hover:border-slate-100"><ChevronLeft size={24} /></button>
            <div className="hidden sm:flex items-center gap-4 text-sm font-bold text-slate-400">
              <span className="cursor-pointer hover:text-[#004ac6]" onClick={() => navigate('/')}>Vault</span>
              <span className="text-slate-200">/</span>
              <span className="text-[#004ac6] bg-blue-50 px-3 py-1 rounded-lg">Preview</span>
            </div>
          </div>
          <button className="bg-[#004ac6] text-white px-5 md:px-6 py-2 rounded-full font-bold text-xs md:text-sm shadow-lg shadow-blue-100">Upload</button>
        </header>

        <div className="flex flex-col lg:flex-row gap-6 md:gap-8">
          {/* PDF Viewer Block */}
          <div className="flex-1 bg-white rounded-[2rem] md:rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[500px] md:h-[850px]">
            <div className="p-4 md:p-5 border-b border-slate-50 flex justify-between items-center bg-white">
              <div className="flex items-center gap-3 font-bold text-xs md:text-sm text-slate-600 truncate max-w-[120px] md:max-w-md">
                <div className="bg-[#004ac6] text-white px-2 py-1 rounded text-[9px] uppercase">PDF</div>
                {resource.title}.pdf
              </div>
              <Maximize size={18} className="cursor-pointer hover:text-[#004ac6] hidden xs:block text-slate-300" />
            </div>
            <div className="flex-1 bg-slate-50 p-2 md:p-10 flex justify-center overflow-y-auto">
                <iframe src={`${resource.fileUrl}#toolbar=0`} className="w-full max-w-4xl bg-white shadow-2xl rounded-sm border border-slate-200" title="PDF" style={{ height: '100%' }} />
            </div>
          </div>

          {/* Sidebar Metadata */}
          <div className="w-full lg:w-[420px] space-y-6">
            <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-200 shadow-sm">
              <h1 className="text-2xl md:text-3xl font-black mb-3 leading-tight tracking-tight">{resource.title}</h1>
              <div className="flex items-center gap-1 mb-6 text-amber-400">
                {[1,2,3,4,5].map(i => (
                  <Star key={i} size={16} fill={i <= (userRating || 4) ? "currentColor" : "none"} className="cursor-pointer" onClick={() => handleRate(i)} />
                ))}
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest ml-2">Verified Content</span>
              </div>

              <div className="flex items-center gap-4 mb-6 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="w-10 h-10 bg-[#004ac6] text-white rounded-xl flex items-center justify-center font-bold">{resource.uploadedBy?.name?.charAt(0)}</div>
                <div>
                  <p className="font-bold text-sm">{resource.uploadedBy?.name}</p>
                  <p className="text-[10px] text-slate-400 uppercase font-black">{resource.university || 'NUCES-FAST'}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="p-3 bg-slate-50 rounded-2xl text-center border border-slate-100">
                  <p className="text-[8px] font-black text-slate-400 uppercase mb-1 tracking-widest">Downloads</p>
                  <p className="text-xs font-bold">{resource.downloads || 0}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-2xl text-center border border-slate-100">
                  <p className="text-[8px] font-black text-slate-400 uppercase mb-1 tracking-widest">Subject</p>
                  <p className="text-xs font-bold text-[#004ac6]">{resource.subject}</p>
                </div>
              </div>

              <div className="space-y-3">
                <button onClick={handleDownload} className="w-full bg-[#004ac6] text-white py-3.5 md:py-4 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-lg shadow-blue-100 hover:bg-[#003ea8] transition">
                    <Download size={20} /> Download PDF
                </button>
                
                {/* 3. FUNCTIONAL BOOKMARK BUTTON */}
                <button 
                  onClick={handleBookmark} 
                  className={`w-full py-3.5 md:py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition border ${isBookmarked ? 'bg-amber-50 border-amber-200 text-amber-600' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                >
                    <Bookmark size={20} fill={isBookmarked ? "currentColor" : "none"} /> 
                    {isBookmarked ? 'Saved to Library' : 'Save to Collection'}
                </button>

                <button onClick={handleReport} className="w-full py-2 flex items-center justify-center gap-2 text-[10px] font-black text-red-400 uppercase tracking-widest hover:text-red-600 transition">
                    <Flag size={14} /> Flag for Violation
                </button>
              </div>
            </div>

            {/* Discussion Section */}
            <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-200 shadow-sm">
                <h3 className="font-black text-xs uppercase tracking-[0.15em] flex items-center gap-2 text-slate-400 mb-6">
                    <MessageSquare size={16} /> Discussions ({resource.comments?.length || 0})
                </h3>
                <form onSubmit={handlePostComment} className="relative mb-6">
                    <input className="w-full pl-5 pr-14 py-3.5 bg-slate-50 rounded-2xl outline-none focus:ring-4 focus:ring-blue-50 border-2 border-transparent focus:border-[#004ac6] text-sm transition-all" placeholder="Ask a question..." value={commentText} onChange={(e) => setCommentText(e.target.value)} />
                    <button disabled={isSubmitting} className="absolute right-2 top-2 p-2 bg-[#004ac6] text-white rounded-xl shadow-md transition disabled:opacity-50"><Send size={18} /></button>
                </form>

                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                    {resource.comments?.length > 0 ? [...resource.comments].reverse().map((c, i) => (
                        <div key={i} className="p-4 bg-slate-50 rounded-[1.5rem] border border-slate-100 hover:bg-white transition-all">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-7 h-7 bg-blue-100 text-[#004ac6] rounded-full flex items-center justify-center text-[10px] font-black">{c.userName?.charAt(0)}</div>
                                <div>
                                    <p className="text-xs font-bold text-[#191b23]">{c.userName}</p>
                                    <p className="text-[9px] text-slate-400 font-bold uppercase">{new Date(c.createdAt).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <p className="text-xs text-slate-500 leading-relaxed font-medium">{c.text}</p>
                        </div>
                    )) : <p className="text-center py-6 text-xs text-slate-400 italic">No community comments yet.</p>}
                </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ResourcePreview;