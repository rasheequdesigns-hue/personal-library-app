import React, { useState } from 'react';
import { useLibraryStore } from '../store/useLibraryStore';
import { Navigate, useNavigate } from 'react-router-dom';
import { Lock, User, KeyRound, ArrowRight } from 'lucide-react';

export default function Login() {
  const { unifiedLogin, currentUser } = useLibraryStore();
  const [name, setName] = useState('');
  const [credential, setCredential] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  if (currentUser) {
    return <Navigate to={currentUser.role === 'admin' ? '/admin' : '/'} replace />;
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Simulate network delay for "liquid" feel
    setTimeout(() => {
      const result = unifiedLogin(name, credential);
      if (result.success) {
        navigate(result.role === 'admin' ? '/admin' : '/');
      } else {
        setError(result.message);
        setIsLoading(false);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#02060E] via-[#050f1a] to-[#007D10]/20 p-6 relative overflow-hidden">
      {/* Animated background blobs for liquid effect */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] blob bg-gradient-to-br from-[#007D10]/25 to-[#02060E]/30 blur-[120px] pointer-events-none liquid-float-slow"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[700px] h-[700px] blob bg-gradient-to-tr from-[#007D10]/30 to-white/10 blur-[150px] pointer-events-none liquid-float"></div>
      <div className="absolute top-[40%] left-[50%] transform -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] blob bg-gradient-to-r from-[#02060E]/40 to-[#007D10]/20 blur-[100px] pointer-events-none liquid-pulse"></div>

      <div className="glass-intense max-w-md w-full p-10 rounded-[3rem] relative z-10 scale-in border border-white/20 shadow-2xl backdrop-blur-[80px] bg-white/10">
        <div className="text-center mb-10 slide-up-fade">
          <div className="mx-auto w-24 h-24 bg-gradient-to-br from-[#007D10]/30 to-[#02060E]/40 rounded-[2rem] flex items-center justify-center mb-6 border border-white/20 shadow-inner group hover:scale-110 transition-transform duration-500">
            <Lock size={40} className="text-white" />
          </div>
          <h2 className="text-5xl font-black text-white mb-3 tracking-tight bg-gradient-to-r from-[#007D10] via-white to-[#007D10] bg-clip-text text-transparent">Access Hub</h2>
          <p className="text-white/80 font-medium text-lg">Elevate your learning journey</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6 stagger-item">
          <div className="space-y-2">
            <label className="text-xs font-bold text-white/70 uppercase tracking-widest ml-1">Identity</label>
            <div className="relative group">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-white/60 group-focus-within:text-[#007D10] transition-all duration-300 group-focus-within:scale-110" size={20} />
              <input
                type="text"
                placeholder="Name or Administrator"
                required
                className="w-full liquid-input py-4 pl-12 pr-4 rounded-2xl font-bold input-glow placeholder:text-white/40 bg-white/5 border border-white/20 focus:border-[#007D10] focus:ring-[#007D10]/30 text-white"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-white/70 uppercase tracking-widest ml-1">Credential</label>
            <div className="relative group">
              <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-white/60 group-focus-within:text-[#007D10] transition-all duration-300 group-focus-within:scale-110" size={20} />
              <input
                type="password"
                placeholder="Passcode or Admission No."
                required
                className="w-full liquid-input py-4 pl-12 pr-4 rounded-2xl font-bold tracking-widest placeholder:tracking-normal input-glow placeholder:text-white/40 bg-white/5 border border-white/20 focus:border-[#007D10] focus:ring-[#007D10]/30 text-white"
                value={credential}
                onChange={(e) => setCredential(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-500/20 border border-red-500/30 p-4 rounded-2xl animate-in slide-in-from-top-2 duration-300 backdrop-blur-sm">
              <p className="text-red-300 text-sm text-center font-bold">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-5 rounded-2xl bg-gradient-to-r from-[#007D10] via-white to-[#007D10] hover:from-[#006a0d] hover:via-white/90 hover:to-[#006a0d] text-[#02060E] font-black text-lg flex items-center justify-center gap-2 shadow-xl hover:shadow-[#007D10]/50 hover:scale-[1.03] active:scale-[0.97] transition-all disabled:opacity-50 disabled:cursor-not-allowed button-press relative overflow-hidden group"
          >
            <span className="absolute inset-0 shimmer opacity-50"></span>
            {isLoading ? 'Decrypting...' : 'Enter System'}
            {!isLoading && <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />}
          </button>
        </form>

        <p className="mt-8 text-center text-white/50 text-xs font-bold uppercase tracking-widest slide-up-fade" style={{ animationDelay: '0.3s' }}>
          Secure Academic Network v4.0.2
        </p>
      </div>
    </div>
  );
}
