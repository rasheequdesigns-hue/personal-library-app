import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, ShieldUser, LibraryBig, LogOut, User } from 'lucide-react';
import { useLibraryStore } from '../store/useLibraryStore';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, isAdminAuthenticated, logout } = useLibraryStore();
  const isAdminPath = location.pathname.startsWith('/admin');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!currentUser) return null; // No navbar on login page

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4 transition-all duration-300">
      <div className="max-w-7xl mx-auto glass-intense rounded-[2rem] flex items-center justify-between px-6 py-3.5 border border-white/20 shadow-2xl backdrop-blur-[80px] hover-lift bg-white/10">
        <Link to="/" className="flex items-center gap-3 group button-press">
          <div className="bg-gradient-to-tr from-[#007D10] via-white to-[#007D10] p-2.5 rounded-2xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg group-hover:shadow-[#007D10]/50 relative overflow-hidden">
            <div className="absolute inset-0 shimmer opacity-30"></div>
            <LibraryBig className="text-[#02060E] relative z-10" size={24} />
          </div>
          <span className="text-xl font-black text-white tracking-wide group-hover:text-white transition-all duration-300">Orbit Library</span>
        </Link>
        
        <div className="flex items-center gap-2.5">
          {currentUser.role === 'student' && (
            <Link 
              to="/profile"
              className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 flex items-center gap-2 button-press
                ${location.pathname === '/profile' 
                  ? 'bg-gradient-to-r from-[#007D10] to-white text-[#02060E] border border-white/30 shadow-lg shadow-[#007D10]/40' 
                  : 'text-white/70 hover:bg-white/10 hover:text-white hover:-translate-y-0.5'}`}
            >
              <User size={16} /> My Profile
            </Link>
          )}

          <Link 
            to="/" 
            className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 flex items-center gap-2 button-press
              ${location.pathname === '/' 
                ? 'bg-gradient-to-r from-[#007D10] to-white text-[#02060E] border border-white/30 shadow-lg shadow-[#007D10]/40' 
                : 'text-white/70 hover:bg-white/10 hover:text-white hover:-translate-y-0.5'}`}
          >
            <BookOpen size={16} /> Library
          </Link>

          {isAdminAuthenticated && (
            <Link 
              to="/admin" 
              className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 flex items-center gap-2 button-press
                ${isAdminPath ? 'bg-gradient-to-r from-[#007D10] to-white text-[#02060E] border border-white/30 shadow-lg shadow-[#007D10]/40' : 'text-white/70 hover:bg-white/10 hover:text-white hover:-translate-y-0.5'}`}
            >
              <ShieldUser size={16} /> Admin
            </Link>
          )}

          {/* User Pill */}
          <div className="flex items-center gap-3 bg-gradient-to-br from-white/20 to-white/10 border border-white/20 px-4 py-2 rounded-2xl ml-2 hover-lift cursor-default shadow-md backdrop-blur-sm">
            <div className="w-8 h-8 bg-gradient-to-br from-[#007D10] to-white rounded-full flex items-center justify-center text-sm font-black shadow-lg">
              {(currentUser.name || 'A')[0].toUpperCase()}
            </div>
            <span className="text-sm font-bold text-white">{currentUser.name}</span>
          </div>

          <button 
            onClick={handleLogout}
            className="p-2.5 rounded-xl text-white/70 hover:text-red-400 hover:bg-red-500/20 transition-all duration-300 button-press hover:-translate-y-0.5 hover:shadow-lg hover:shadow-red-500/30 backdrop-blur-sm"
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </nav>
  );
}
