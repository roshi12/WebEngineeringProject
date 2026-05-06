import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import api from '../api';
import { 
  Users, UploadCloud, AlertCircle, HardDrive, 
  Menu, Search, Bell, CheckCircle, Trash2, ShieldAlert,
  Activity, RefreshCw, FileText, ExternalLink
} from 'lucide-react';

const AdminPanel = () => {
  const [data, setData] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAdminDashboard();
  }, []);

  const fetchAdminDashboard = async () => {
    try {
      setLoading(true);
      // This endpoint returns { stats, reportedItems, recentResources }
      const res = await api.get('/resources/admin/dashboard');
      setData(res.data);
    } catch (err) {
      console.error("Admin Access Denied");
      // navigate('/'); // Optional: redirect if not admin
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (id, action) => {
    if (action === 'ban') {
      if (window.confirm("CRITICAL: Permanently delete this reported resource?")) {
        try {
          await api.delete(`/resources/${id}`);
          fetchAdminDashboard(); // Refresh all stats
        } catch (err) { alert("Action failed."); }
      }
    } else {
      // Review action: Navigate to the actual resource to check it
      navigate(`/resource/${id}`);
    }
  };

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-[#f3f4ff] gap-4">
        <RefreshCw className="animate-spin text-[#004ac6]" size={40} />
        <p className="text-xs font-black uppercase tracking-[0.2em] text-[#004ac6] opacity-50">Synchronizing Vault Data...</p>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f3f4ff] font-sans text-[#191b23]">
      <Sidebar isMobileOpen={isSidebarOpen} setMobileOpen={setIsSidebarOpen} />

      <main className="flex-1 ml-0 md:ml-64 p-4 md:p-8 transition-all duration-300">
        
        {/* Top Header */}
        <header className="flex justify-between items-center mb-8 gap-4">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="md:hidden p-2.5 bg-white rounded-xl shadow-sm border border-slate-100 text-[#004ac6]">
              <Menu size={20} />
            </button>
            <div>
                <h1 className="text-xl md:text-2xl font-black uppercase tracking-tighter">Vault Control</h1>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest hidden sm:block">System Administrator Session</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="hidden sm:flex p-2.5 bg-white rounded-xl border border-slate-200 text-slate-400 relative cursor-pointer hover:text-[#004ac6] transition-colors">
                <Bell size={20} />
                <div className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></div>
             </div>
             <div className="flex items-center gap-2 bg-[#004ac6] text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-lg shadow-blue-100">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                System Live
             </div>
          </div>
        </header>

        {/* Real Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-10">
          <StatCard title={data.stats.totalUsers} sub="Total Users" icon={<Users size={20}/>} trend="+12% this month" />
          <StatCard title={data.stats.newUploads} sub="New Uploads" icon={<UploadCloud size={20}/>} trend="+5% last 24h" />
          <StatCard title={data.stats.reportedCount} sub="Reported" icon={<AlertCircle size={20}/>} trend="Pending Review" warning={data.stats.reportedCount > 0} />
          <StorageCard value={data.stats.storageUsed} />
        </div>

        <div className="flex flex-col xl:flex-row gap-8">
          
          {/* Recent Uploads Table */}
          <div className="flex-1 bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center">
              <h2 className="font-black text-xl tracking-tight">Recent Uploads</h2>
              <button onClick={() => navigate('/resources')} className="text-[#004ac6] text-[10px] font-black uppercase tracking-[0.2em] hover:underline">Explore Repository</button>
            </div>
            <div className="overflow-x-auto no-scrollbar">
                <table className="w-full text-left min-w-[500px]">
                  <thead>
                    <tr className="text-[10px] font-black uppercase tracking-widest text-slate-300 border-b border-slate-50">
                        <th className="px-8 py-4">Resource</th>
                        <th className="px-8 py-4">Uploader</th>
                        <th className="px-8 py-4">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {data.recentResources.map((res) => (
                      <tr key={res._id} className="group hover:bg-slate-50 transition-colors">
                        <td className="px-8 py-6">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-blue-50 text-[#004ac6] rounded-xl flex items-center justify-center font-bold text-lg">📄</div>
                                <div>
                                    <p className="font-bold text-sm text-[#191b23] line-clamp-1">{res.title}</p>
                                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{res.subject}</span>
                                </div>
                            </div>
                        </td>
                        <td className="px-8 py-6">
                            <p className="text-sm font-semibold text-slate-600">{res.uploadedBy?.name || 'Anonymous'}</p>
                        </td>
                        <td className="px-8 py-6 text-xs font-black text-slate-300 uppercase">{new Date(res.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
            </div>
          </div>

          {/* Real Moderation Queue Sidebar */}
          <div className="w-full xl:w-[380px] space-y-8">
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
                <div className="flex justify-between items-center mb-8">
                    <h3 className="font-black text-[10px] uppercase tracking-[0.2em] text-slate-400">Moderation Queue</h3>
                    <span className="bg-red-50 text-red-600 px-3 py-1 rounded-lg text-[10px] font-black">{data.stats.reportedCount} Reports</span>
                </div>
                
                <div className="space-y-4">
                    {data.reportedItems.length > 0 ? data.reportedItems.map((item) => (
                        <ReportCard 
                            key={item._id}
                            title={item.title} 
                            reason={item.reports[item.reports.length - 1]?.reason}
                            onBan={() => handleResolve(item._id, 'ban')}
                            onReview={() => handleResolve(item._id, 'review')}
                        />
                    )) : (
                        <div className="text-center py-10 border-2 border-dashed border-slate-100 rounded-3xl">
                            <CheckCircle className="mx-auto text-emerald-400 mb-2" size={32} />
                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Vault Secure</p>
                        </div>
                    )}
                </div>

                <button onClick={() => navigate('/resources')} className="w-full mt-8 py-4 bg-slate-50 text-slate-400 font-black text-[10px] uppercase tracking-widest hover:bg-slate-100 rounded-2xl transition">Audit All Content</button>
            </div>

            {/* Health Status */}
            <div className="bg-[#004ac6] p-8 rounded-[2.5rem] text-white shadow-xl shadow-blue-100 relative overflow-hidden group">
                <Activity className="absolute -right-4 -bottom-4 w-32 h-32 opacity-10 group-hover:scale-110 transition-transform" />
                <p className="text-[10px] font-black uppercase tracking-widest text-blue-200 mb-2">Platform Health</p>
                <h2 className="text-4xl font-black mb-1 tracking-tighter">99.98%</h2>
                <p className="text-[11px] text-blue-100 mb-6 font-medium">Uptime during last 30 days</p>
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
                    <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_10px_#34d399]"></div>
                    Systems Operational
                </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

// Internal Components
const StatCard = ({ title, sub, icon, trend, warning }) => (
  <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm flex justify-between items-start transition-transform hover:scale-[1.02]">
    <div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{sub}</p>
      <h3 className="text-2xl font-black text-[#191b23]">{title}</h3>
      <p className={`text-[10px] font-bold mt-2 ${warning ? 'text-red-500' : 'text-[#004ac6]'}`}>{trend}</p>
    </div>
    <div className={`p-3 rounded-2xl ${warning ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-[#004ac6]'}`}>{icon}</div>
  </div>
);

const StorageCard = ({ value }) => (
  <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
    <div className="flex justify-between items-start mb-4">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vault Storage</p>
        <HardDrive size={18} className="text-[#004ac6]" />
    </div>
    <div className="flex justify-between items-baseline mb-2">
        <p className="text-lg font-black text-[#191b23] leading-none">{value} MB <span className="text-[10px] text-slate-300">/ 512 MB</span></p>
        <span className="text-[10px] font-black text-slate-400">{Math.round((value/512)*100)}%</span>
    </div>
    <div className="w-full h-1.5 bg-slate-50 rounded-full overflow-hidden">
        <div className="h-full bg-[#004ac6] transition-all duration-1000" style={{ width: `${(value/512)*100}%` }}></div>
    </div>
  </div>
);

const ReportCard = ({ title, reason, onBan, onReview }) => (
    <div className="p-5 bg-red-50/50 border-l-4 border-red-500 rounded-r-2xl group hover:bg-white hover:shadow-md transition-all">
        <div className="flex justify-between items-center mb-2">
            <h4 className="font-bold text-sm text-[#191b23] line-clamp-1">{title}</h4>
        </div>
        <p className="text-[11px] text-red-600 font-medium italic mb-4">"Flagged: {reason || "Suspected Spam"}"</p>
        <div className="flex gap-2 opacity-80 group-hover:opacity-100 transition-opacity">
            <button onClick={onReview} className="flex-1 py-2 bg-white text-slate-600 border border-slate-200 rounded-xl text-[10px] font-black uppercase hover:bg-slate-50">Review</button>
            <button onClick={onBan} className="flex-1 py-2 bg-red-600 text-white rounded-xl text-[10px] font-black uppercase hover:bg-red-700 shadow-lg shadow-red-100">Ban</button>
        </div>
    </div>
);

export default AdminPanel;