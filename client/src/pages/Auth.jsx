import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, User, AlertCircle, ShieldCheck } from 'lucide-react';
import api from '../api';

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', adminSecret: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const validate = () => {
    let tempErrors = {};
    if (!isLogin && !formData.name.trim()) tempErrors.name = "Full name is required";
    if (!formData.email.trim()) {
      tempErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      tempErrors.email = "Please enter a valid email address";
    }
    if (!formData.password) {
      tempErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      tempErrors.password = "Password must be at least 6 characters long";
    }
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      
      // On login, we only send email/pass. On register, we send the whole formData (including adminSecret)
      const payload = isLogin 
        ? { email: formData.email, password: formData.password } 
        : formData;

      const res = await api.post(endpoint, payload);
      
      if (isLogin) {
        // STORE ALL REQUIRED DATA FOR THE DASHBOARD AND SIDEBAR
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('userName', res.data.user.name); 
        localStorage.setItem('userEmail', res.data.user.email); 
        localStorage.setItem('userRole', res.data.user.role); 
        
        window.location.href = "/";
      } else {
        alert(res.data.message || 'Registration successful!');
        setIsLogin(true);
        setFormData({ name: '', email: '', password: '', adminSecret: '' });
        setErrors({});
      }
    } catch (err) {
      setErrors({ server: err.response?.data?.message || 'Authentication failed' });
    }
  };

  return (
    <div className="min-h-screen bg-[#faf8ff] flex flex-col items-center justify-center p-4 font-sans text-[#191b23]">
      {/* Logo Section */}
      <div className="mb-8 text-center">
        <div className="w-14 h-14 bg-[#004ac6] text-white rounded-2xl shadow-xl flex items-center justify-center mx-auto mb-4 rotate-3">
          <span className="text-3xl font-bold -rotate-3 tracking-tighter italic underline decoration-blue-300">EV</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">EduVault</h1>
        <p className="text-[#434655] text-xs font-bold uppercase tracking-[0.2em] mt-2 opacity-60">Academic Excellence</p>
      </div>

      <div className="bg-white p-10 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,74,198,0.05)] border border-slate-100 w-full max-w-md transition-all duration-500">
        <h2 className="text-3xl font-bold mb-2 tracking-tight">
          {isLogin ? 'Welcome Back' : 'Get Started'}
        </h2>
        <p className="text-slate-400 mb-8 text-sm font-medium leading-relaxed">
          {isLogin ? 'Sign in to access your curated academic vault.' : 'Create an account to join the community.'}
        </p>

        {errors.server && (
          <div className="bg-red-50 p-4 rounded-2xl text-red-600 text-xs font-bold flex items-center gap-3 mb-6 border border-red-100">
            <AlertCircle size={16} /> 
            <span>{errors.server}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <div className="relative group">
                <User className="absolute left-4 top-4 text-slate-300 group-focus-within:text-[#004ac6] transition" size={20} />
                <input 
                  className={`w-full pl-12 pr-4 py-4 bg-slate-50 rounded-2xl outline-none focus:bg-white focus:ring-4 focus:ring-blue-50 border-2 transition font-medium ${errors.name ? 'border-red-200' : 'border-transparent focus:border-[#004ac6]'}`}
                  placeholder="Full Name" 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})} 
                />
              </div>

              {/* Admin Secret Key Field */}
              <div className="relative group">
                <ShieldCheck className="absolute left-4 top-4 text-slate-300 group-focus-within:text-amber-500 transition" size={20} />
                <input 
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 rounded-2xl outline-none focus:bg-white focus:ring-4 focus:ring-amber-50 border-2 border-transparent focus:border-amber-400 transition font-medium"
                  placeholder="Admin Secret (Optional)" 
                  value={formData.adminSecret}
                  onChange={(e) => setFormData({...formData, adminSecret: e.target.value})} 
                />
              </div>
            </>
          )}

          <div className="relative group">
            <Mail className="absolute left-4 top-4 text-slate-300 group-focus-within:text-[#004ac6] transition" size={20} />
            <input 
              className={`w-full pl-12 pr-4 py-4 bg-slate-50 rounded-2xl outline-none focus:bg-white focus:ring-4 focus:ring-blue-50 border-2 transition font-medium ${errors.email ? 'border-red-200' : 'border-transparent focus:border-[#004ac6]'}`}
              placeholder="name@university.edu" 
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})} 
            />
          </div>

          <div className="relative group">
            <Lock className="absolute left-4 top-4 text-slate-300 group-focus-within:text-[#004ac6] transition" size={20} />
            <input 
              className={`w-full pl-12 pr-12 py-4 bg-slate-50 rounded-2xl outline-none focus:bg-white focus:ring-4 focus:ring-blue-50 border-2 transition font-medium ${errors.password ? 'border-red-200' : 'border-transparent focus:border-[#004ac6]'}`}
              type={showPassword ? "text" : "password"} 
              placeholder="••••••••" 
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})} 
            />
            <div className="absolute right-4 top-4 cursor-pointer text-slate-300 hover:text-slate-600 transition" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </div>
          </div>

          <button className="w-full bg-[#004ac6] text-white py-4 rounded-2xl font-bold hover:bg-[#003ea8] hover:-translate-y-1 active:translate-y-0 transition shadow-lg shadow-blue-100 mt-2">
            {isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-10 pt-8 border-t border-slate-50 text-center">
          <p className="text-sm text-slate-400 font-medium">
            {isLogin ? "New to the platform? " : "Already have an account? "}
            <span 
              className="text-[#004ac6] font-bold cursor-pointer hover:underline" 
              onClick={() => { setIsLogin(!isLogin); setErrors({}); }}
            >
              {isLogin ? 'Sign up for free' : 'Log in here'}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-12 flex gap-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
        <span>© 2024 EduVault</span>
        <span>•</span>
        <a href="#" className="hover:text-[#004ac6]">Privacy</a>
        <span>•</span>
        <a href="#" className="hover:text-[#004ac6]">Terms</a>
      </div>
    </div>
  );
};

export default Auth;