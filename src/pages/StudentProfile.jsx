import React from 'react';
import { useLibraryStore } from '../store/useLibraryStore';
import { BookOpen, Clock, CheckCircle, Star, User, Hash } from 'lucide-react';

export default function StudentProfile() {
  const { currentUser, books } = useLibraryStore();

  if (!currentUser || currentUser.role !== 'student') return null;

  const currentlyReading = books.filter(
    (b) => b.status === 'Lent Out' && b.borrowerName === currentUser.name
  );
  const completedBooks = currentUser.readHistory || [];
  const completedCount = completedBooks.length;
  const currentCount = currentlyReading.length;

  return (
    <div className="min-h-screen pt-24 pb-12 px-6 bg-gradient-to-br from-[#0f1115] via-[#1a1d24] to-[#0f1115] page-transition">
      {/* Animated background blobs */}
      <div className="fixed top-0 left-0 w-[600px] h-[600px] blob bg-gradient-to-br from-[#272364]/20 to-black/20 blur-[150px] pointer-events-none liquid-float-slow"></div>
      <div className="fixed bottom-0 right-0 w-[700px] h-[700px] blob bg-gradient-to-tr from-[#272364]/20 to-white/10 blur-[150px] pointer-events-none liquid-float"></div>

      <div className="max-w-5xl mx-auto space-y-8 relative z-10">
        {/* Profile Header */}
        <div className="glass-intense rounded-[3rem] p-10 border border-white/10 flex flex-col md:flex-row items-center gap-10 backdrop-blur-[80px] scale-in shadow-2xl shadow-[#272364]/10">
          <div className="relative group hover-lift">
            <div className="w-32 h-32 bg-gradient-to-br from-[#272364] via-black to-[#272364] rounded-[2.5rem] flex items-center justify-center text-6xl font-black text-white shadow-2xl shadow-[#272364]/30 group-hover:scale-110 transition-transform duration-500 relative overflow-hidden">
              <div className="absolute inset-0 shimmer opacity-30"></div>
              {currentUser.name[0].toUpperCase()}
            </div>
            <div className="absolute -bottom-3 -right-3 w-10 h-10 bg-gradient-to-br from-emerald-400 to-cyan-400 rounded-full border-4 border-[#0f1115] flex items-center justify-center shadow-lg">
              <CheckCircle size={16} className="text-white" />
            </div>
          </div>
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-5xl font-black text-white mb-2 bg-gradient-to-r from-[#272364] via-black to-[#272364] bg-clip-text text-transparent">{currentUser.name}</h1>
            <div className="flex items-center justify-center md:justify-start gap-2 text-slate-400 mb-5">
              <Hash size={16} />
              <span className="font-bold text-slate-300">{currentUser.admissionNumber}</span>
              {currentUser.grade && (
                <>
                  <span className="text-slate-600">•</span>
                  <span className="font-medium text-slate-300">{currentUser.grade}</span>
                </>
              )}
            </div>
            <div className="flex flex-wrap justify-center md:justify-start gap-3">
              <span className="bg-gradient-to-r from-[#272364]/20 to-black/20 border border-[#272364]/30 text-white px-5 py-2 rounded-2xl text-sm font-bold backdrop-blur-sm hover-lift">Student</span>
              <span className="bg-gradient-to-r from-[#272364]/20 to-black/20 border border-[#272364]/30 text-white px-5 py-2 rounded-2xl text-sm font-bold backdrop-blur-sm hover-lift">Active Reader</span>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-4 flex-shrink-0">
            <div className="glass-intense rounded-3xl p-6 text-center border border-white/10 min-w-[120px] hover-lift transition-all hover:shadow-xl hover:shadow-[#272364]/20">
              <p className="text-4xl font-black text-white">{currentCount}</p>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-2">Reading</p>
            </div>
            <div className="glass-intense rounded-3xl p-6 text-center border border-white/10 min-w-[120px] hover-lift transition-all hover:shadow-xl hover:shadow-[#272364]/20">
              <p className="text-4xl font-black text-white">{completedCount}</p>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-2">Completed</p>
            </div>
          </div>
        </div>

        {/* Currently Reading */}
        <div className="glass-intense rounded-[3rem] p-10 border border-white/10 backdrop-blur-[80px] slide-up-fade shadow-xl">
          <h2 className="text-2xl font-black text-white mb-8 flex items-center gap-4">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500/20 to-red-500/20 rounded-2xl flex items-center justify-center border border-orange-500/20">
              <BookOpen size={18} className="text-orange-400" />
            </div>
            Currently Reading
          </h2>
          {currentlyReading.length > 0 ? (
            <div className="space-y-4">
              {currentlyReading.map((book) => {
                const progress = book.totalPages > 0 ? Math.round((book.currentPage / book.totalPages) * 100) : 0;
                return (
                  <div key={book.id} className="glass-intense border border-white/10 p-6 rounded-3xl flex gap-5 hover:bg-white/5 transition-all group hover-lift backdrop-blur-[80px]">
                    <img
                      src={book.coverUrl || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=200'}
                      alt={book.title}
                      className="w-20 h-28 object-cover rounded-2xl shadow-xl flex-shrink-0 group-hover:scale-105 group-hover:rotate-1 transition-transform duration-500"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-black text-white text-xl leading-tight truncate drop-shadow-lg">{book.title}</h3>
                      <p className="text-slate-400 text-sm font-medium mb-4">{book.author}</p>
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs font-bold text-slate-400">
                          <span>Page {book.currentPage} / {book.totalPages}</span>
                          <span className="text-blue-400">{progress}%</span>
                        </div>
                        <div className="h-2.5 bg-white/10 rounded-full overflow-hidden backdrop-blur-sm">
                          <div className="h-full bg-gradient-to-r from-[#272364] via-black to-[#272364] rounded-full transition-all duration-700 shadow-lg shadow-[#272364]/30" style={{ width: `${progress}%` }}></div>
                        </div>
                      </div>
                      {book.lendEndDate && (
                        <div className="flex items-center gap-2 mt-4 text-xs text-amber-400 font-bold bg-amber-500/10 px-3 py-1.5 rounded-xl w-max border border-amber-500/20">
                          <Clock size={12} /> Due: {book.lendEndDate}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-600 glass-intense rounded-3xl border border-white/5">
              <BookOpen size={48} className="mx-auto mb-4 opacity-40" />
              <p className="font-bold text-lg">No books currently checked out.</p>
            </div>
          )}
        </div>

        {/* Reading History */}
        <div className="glass-intense rounded-[3rem] p-10 border border-white/10 backdrop-blur-[80px] slide-up-fade shadow-xl">
          <h2 className="text-2xl font-black text-white mb-8 flex items-center gap-4">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 rounded-2xl flex items-center justify-center border border-emerald-500/20">
              <CheckCircle size={18} className="text-emerald-400" />
            </div>
            Reading History
            <span className="ml-auto text-sm font-bold text-slate-400 bg-white/5 px-4 py-2 rounded-2xl border border-white/10">{completedCount} books</span>
          </h2>
          {completedBooks.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 stagger-item">
              {completedBooks.map((title, i) => (
                <div key={i} className="glass-intense border border-white/10 p-5 rounded-2xl flex items-center gap-4 hover:bg-white/5 transition-all hover-lift backdrop-blur-[80px] stagger-item" style={{ animationDelay: `${i * 0.05}s` }}>
                  <div className="w-12 h-12 bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 rounded-xl flex items-center justify-center flex-shrink-0 border border-emerald-500/20">
                    <Star size={16} className="text-emerald-400 fill-emerald-400" />
                  </div>
                  <span className="font-bold text-white text-base leading-tight">{title}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-600 glass-intense rounded-3xl border border-white/5">
              <CheckCircle size={48} className="mx-auto mb-4 opacity-40" />
              <p className="font-bold text-lg">No completed books yet.</p>
              <p className="text-sm mt-2">Return a borrowed book to see your history here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
