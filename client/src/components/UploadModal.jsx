import React, { useState } from 'react';
import api from '../api';
import { X, UploadCloud } from 'lucide-react';

const UploadModal = ({ isOpen, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ 
    title: '', 
    subject: '', 
    semester: '', 
    university: 'NUCES-FAST', 
    file: null 
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.file) return alert("Please select a file first.");
    
    setLoading(true);
    const data = new FormData();
    data.append('title', formData.title);
    data.append('subject', formData.subject);
    data.append('semester', formData.semester);
    data.append('university', formData.university);
    data.append('file', formData.file);

    try {
      // CRITICAL: Explicitly set multipart headers
      await api.post('/resources', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert("Upload Successful!");
      onClose();
      window.location.reload();
    } catch (err) {
      // This will now show you what is ACTUALLY wrong
      const errorMessage = err.response?.data?.message || err.message || "Unknown Upload Error";
      alert("Error: " + errorMessage);
      console.error("Detailed Server Error:", err.response?.data);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] p-10 shadow-2xl relative">
        <button onClick={onClose} className="absolute right-8 top-8 text-slate-300 hover:text-slate-600 transition"><X size={24}/></button>
        <h2 className="text-3xl font-black text-[#191b23] mb-2 tracking-tight">Upload</h2>
        <p className="text-sm text-slate-400 font-medium mb-8">Share your knowledge with others.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input className="w-full p-4 bg-slate-50 rounded-2xl outline-none focus:ring-4 focus:ring-blue-50 border-2 border-transparent focus:border-[#004ac6] transition font-medium" placeholder="Title" required onChange={e => setFormData({...formData, title: e.target.value})} />
          <div className="grid grid-cols-2 gap-4">
            <input className="w-full p-4 bg-slate-50 rounded-2xl outline-none focus:ring-4 focus:ring-blue-50 border-2 border-transparent focus:border-[#004ac6] transition font-medium" placeholder="Subject" required onChange={e => setFormData({...formData, subject: e.target.value})} />
            <input type="number" className="w-full p-4 bg-slate-50 rounded-2xl outline-none focus:ring-4 focus:ring-blue-50 border-2 border-transparent focus:border-[#004ac6] transition font-medium" placeholder="Sem" required onChange={e => setFormData({...formData, semester: e.target.value})} />
          </div>
          <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-200 rounded-[1.5rem] cursor-pointer hover:bg-blue-50 transition group">
            <UploadCloud className="text-slate-300 group-hover:text-[#004ac6] mb-2" size={32} />
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{formData.file ? formData.file.name : "Select File (PDF/DOCX)"}</p>
            <input type="file" className="hidden" accept=".pdf,.doc,.docx" onChange={e => setFormData({...formData, file: e.target.files[0]})} />
          </label>
          <button type="submit" disabled={loading} className="w-full bg-[#004ac6] text-white py-4 rounded-2xl font-bold hover:bg-[#003ea8] shadow-xl transition disabled:opacity-50">
            {loading ? "Uploading..." : "Publish to Vault"}
          </button>
        </form>
      </div>
    </div>
  );
};
export default UploadModal;