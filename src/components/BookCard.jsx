import React, { useState } from 'react';
import { User, Tag, CheckCircle, Clock, BookOpen, MessageSquare, X } from 'lucide-react';
import { useLibraryStore } from '../store/useLibraryStore';

export default function BookCard({ book }) {
  const isAvailable = book.status === 'Available';
  const { updateBookProgress, addQuote } = useLibraryStore();
  
  const [showQuotes, setShowQuotes] = useState(false);
  const [newQuote, setNewQuote] = useState('');
  const [currPage, setCurrPage] = useState(book.currentPage || 0);
  const [totPage, setTotPage] = useState(book.totalPages || 100);

  const handleProgressUpdate = () => {
    updateBookProgress(book.id, currPage, totPage);
  };

  const handleAddQuote = (e) => {
    e.preventDefault();
    if (!newQuote.trim()) return;
    addQuote(book.id, newQuote);
    setNewQuote('');
  };

  const progressPercent = Math.min(100, Math.max(0, ((book.currentPage || 0) / (book.totalPages || 1)) * 100));

  return (
    <>
      <div className="glass-intense rounded-3xl overflow-hidden flex flex-col h-full group hover:-translate-y-2 hover:shadow-2xl hover:shadow-[#272364]/30 transition-all duration-500 border border-white/10 backdrop-blur-[80px] hover-lift">
        <div className="relative h-64 overflow-hidden bg-slate-100">
          <img 
            src={book.coverUrl || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=400'} 
            alt={book.title} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 group-hover:rotate-1"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-90"></div>
          
          <div className="absolute top-4 right-4 transition-all duration-300 flex flex-col items-end gap-2 group-hover:scale-105">
            <span className={`px-3.5 py-1.5 text-[10px] font-bold tracking-wider uppercase rounded-2xl shadow-lg backdrop-blur-md border
              ${isAvailable ? 'bg-emerald-500/80 text-white border-emerald-400/30' : 'bg-amber-500/80 text-white border-amber-400/30'}`}>
              {isAvailable ? 'Available' : 'Lent Out'}
            </span>
          </div>

          <div className="absolute inset-0 bg-gradient-to-br from-[#272364]/95 to-black/95 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all duration-500 flex flex-col items-center justify-center gap-4 p-6 scale-in">
            <button onClick={() => setShowQuotes(true)} className="group/btn w-full py-3 rounded-2xl bg-white/90 hover:bg-white text-slate-900 font-bold flex items-center justify-center gap-2 shadow-xl button-press relative overflow-hidden">
              <div className="absolute inset-0 shimmer opacity-30"></div>
              <MessageSquare size={16} className="relative z-10" /> <span className="relative z-10">Notes / Quotes</span>
            </button>
          </div>
        </div>
        
        <div className="p-5 flex-1 flex flex-col relative z-10 bg-gradient-to-b from-white/5 to-transparent">
          <h3 className="text-lg font-bold text-white mb-1 leading-tight line-clamp-2 drop-shadow-lg">{book.title}</h3>
          
          <div className="flex items-center text-slate-300 text-sm mb-3 gap-2">
            <span className="font-medium">{book.author}</span>
          </div>
          
          <div className="flex items-center text-slate-300 text-sm mb-4 gap-2">
            <span className="px-3 py-1 rounded-xl bg-gradient-to-r from-[#272364]/30 to-black/30 text-xs font-semibold text-white tracking-wide uppercase border border-[#272364]/30">{book.category}</span>
          </div>

          <div className="mt-auto pt-4 border-t border-white/10">
            <div className="flex justify-between items-center text-xs font-bold text-slate-400 mb-2 uppercase tracking-wide">
              <span className="flex items-center gap-1"><BookOpen size={12} /> Progress</span>
              <span className="text-white">{Math.round(progressPercent)}%</span>
            </div>
            
            <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden mb-3 backdrop-blur-sm">
              <div 
                className="h-full bg-gradient-to-r from-[#272364] via-black to-[#272364] rounded-full transition-all duration-700 ease-out shadow-lg shadow-[#272364]/40"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium">
              <input 
                type="number" 
                value={currPage} 
                onChange={(e) => setCurrPage(e.target.value)}
                onBlur={handleProgressUpdate}
                className="w-16 glass-intense border border-white/10 rounded-xl px-2 py-1.5 text-white text-center focus:outline-none focus:border-[#272364]/50 focus:bg-white/10 transition-all button-press"
              />
              <span className="text-slate-500">/</span>
              <input 
                type="number" 
                value={totPage} 
                onChange={(e) => setTotPage(e.target.value)}
                onBlur={handleProgressUpdate}
                className="w-16 glass-intense border border-white/10 rounded-xl px-2 py-1.5 text-white text-center focus:outline-none focus:border-[#272364]/50 focus:bg-white/10 transition-all button-press"
              />
            </div>
            
            {!isAvailable && (
              <div className="mt-4 flex flex-col items-end gap-1 bg-gradient-to-br from-amber-500/10 to-orange-500/10 p-3 rounded-2xl border border-amber-500/20 backdrop-blur-sm">
                <span className="text-amber-300 text-xs font-bold flex items-center gap-1">
                  <User size={12} /> Lent to: {book.borrowerName}
                </span>
                {book.lendEndDate && (
                  <span className="text-[10px] text-amber-400 font-medium tracking-wide">Returns: {book.lendEndDate}</span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {showQuotes && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xl" onClick={() => setShowQuotes(false)}></div>
          <div className="glass-intense relative z-10 w-full max-w-lg p-8 rounded-[2.5rem] shadow-2xl scale-in border border-white/10 backdrop-blur-[80px]">
            <button onClick={() => setShowQuotes(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white hover:bg-white/10 p-2 rounded-full transition-all button-press">
              <X size={16} />
            </button>
            <h3 className="text-2xl font-black text-white mb-6 flex items-center gap-3">
              <MessageSquare className="text-[#272364]" /> Notes for "{book.title}"
            </h3>
            
            <div className="max-h-72 overflow-y-auto space-y-3 mb-6 pr-2 scrollbar-hide">
              {(book.quotes || []).length > 0 ? (
                book.quotes.map((q, i) => (
                  <div key={i} className="p-5 bg-gradient-to-br from-white/5 to-white/10 border border-white/10 rounded-2xl text-slate-200 text-sm font-medium leading-relaxed backdrop-blur-sm hover-lift cursor-default">
                    "{q}"
                  </div>
                ))
              ) : (
                <p className="text-slate-500 text-sm py-10 text-center bg-white/5 rounded-2xl border border-dashed border-white/10">No notes saved. Start tracking your favorite lines!</p>
              )}
            </div>

            <form onSubmit={handleAddQuote} className="flex gap-3">
              <input 
                type="text" 
                required
                value={newQuote}
                onChange={(e) => setNewQuote(e.target.value)}
                placeholder="Write a new thought or excerpt..."
                className="flex-1 p-4 rounded-2xl border border-white/10 bg-white/5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-white/10 transition-all input-glow placeholder:text-slate-600"
              />
              <button type="submit" className="px-6 py-4 rounded-2xl bg-gradient-to-r from-[#272364] via-black to-[#272364] hover:from-[#1f1b50] hover:to-black text-white font-bold text-sm shadow-xl button-press transition-all active:scale-95 relative overflow-hidden">
                <span className="absolute inset-0 shimmer opacity-30"></span>
                Save
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
