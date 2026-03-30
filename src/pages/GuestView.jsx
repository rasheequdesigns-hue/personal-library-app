import React, { useState } from 'react';
import { Search, Library, Compass, Bookmark, Settings, LogOut } from 'lucide-react';
import BookCard from '../components/BookCard';
import { useLibraryStore } from '../store/useLibraryStore';
import { useNavigate } from 'react-router-dom';

export default function GuestView() {
  const books = useLibraryStore((state) => state.books);
  const currentUser = useLibraryStore((state) => state.currentUser);
  const logout = useLibraryStore((state) => state.logout);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('myboard'); // 'myboard', 'discover', 'saved'
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const filteredBooks = books.filter((book) => {
    if (book.status === 'Unavailable') return false;
    const term = searchTerm.toLowerCase();
    return (
      book.title.toLowerCase().includes(term) ||
      book.author.toLowerCase().includes(term) ||
      book.category.toLowerCase().includes(term)
    );
  });

  const recentlyAdded = [...filteredBooks].reverse().slice(0, 5);
  // Simulating "Popular" by grabbing some books (e.g. ones that are lent out or first few)
  const popularBooks = [...filteredBooks].sort((a, b) => b.title.length - a.title.length).slice(0, 5);

  return (
    <div className="flex min-h-[calc(100vh-80px)] pt-20 bg-gradient-to-br from-[#0f1115] via-[#1a1d24] to-[#0f1115]">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-64 fixed h-[calc(100vh-80px)] px-6 py-6 border-r border-white/5 bg-gradient-to-b from-white/2 to-transparent backdrop-blur-sm">
        <div className="mb-10 text-center scale-in">
          <div className="w-20 h-20 mx-auto bg-gradient-to-br from-[#272364] via-black to-[#272364] rounded-3xl flex items-center justify-center text-white shadow-2xl shadow-[#272364]/30 mb-4 hover-lift cursor-pointer relative overflow-hidden group">
            <div className="absolute inset-0 shimmer opacity-30"></div>
            <span className="text-3xl font-black relative z-10">G</span>
          </div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Welcome Back</p>
          <h2 className="text-lg font-bold text-white">Guest User</h2>
        </div>

        <nav className="flex-1 space-y-2 stagger-item">
          <button 
            onClick={() => setActiveTab('myboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-medium transition-all button-press hover-lift ${activeTab === 'myboard' ? 'glass-intense text-white shadow-lg shadow-[#272364]/10 border border-white/10' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
          >
            <Library size={18} className={activeTab === 'myboard' ? 'text-[#272364]' : ''} /> My Board
          </button>
          <button 
            onClick={() => setActiveTab('discover')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-300 button-press ${activeTab === 'discover' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5 hover:-translate-y-0.5'}`}
          >
            <Compass size={18} /> Discover
          </button>
          <button 
            onClick={() => setActiveTab('saved')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-300 button-press ${activeTab === 'saved' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5 hover:-translate-y-0.5'}`}
          >
            <Bookmark size={18} /> Saved
          </button>
          <button 
            onClick={() => navigate('/profile')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-300 button-press ${activeTab === 'profile' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5 hover:-translate-y-0.5'}`}
          >
            <Settings size={18} /> Profile
          </button>
        </nav>

        <div className="mt-auto">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-red-400 hover:bg-gradient-to-r hover:from-red-500/10 hover:to-orange-500/10 rounded-xl transition-all duration-300 font-medium button-press hover:-translate-y-0.5"
          >
            <LogOut size={18} /> Return
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 md:ml-64 px-6 sm:px-12 py-8 overflow-y-auto scrollbar-hide" style={{ maxHeight: 'calc(100vh - 80px)' }}>
        <div className="max-w-7xl mx-auto">
          {/* Header & Search */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6 slide-up-fade">
            <h1 className="text-4xl font-extrabold text-white tracking-tight bg-gradient-to-r from-[#00072d] via-[#123499] to-[#5eaf73] bg-clip-text text-transparent">
              {activeTab === 'myboard' ? 'Library.' : activeTab === 'discover' ? 'Discover.' : activeTab === 'saved' ? 'Saved Books.' : 'Profile'}
            </h1>
            <div className="relative w-full md:w-96 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-[#00072d] transition-all duration-300" size={18} />
              <input
                type="text"
                placeholder="Search your books..."
                className="w-full glass-intense border border-white/10 rounded-full py-4 pl-12 pr-4 text-white placeholder:text-slate-500 shadow-xl focus:outline-none focus:ring-2 focus:ring-[#00072d]/30 focus:border-[#00072d]/50 transition-all input-glow"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === 'myboard' && (
            <>
              {!searchTerm && (
                <div className="space-y-12 mb-12">
                  {/* Latest Books Horizontal Scroll */}
                  <section className="slide-up-fade">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-2xl font-black text-white tracking-tight">Latest Books</h2>
                    </div>
                    <div className="flex gap-6 overflow-x-auto pb-6 snap-x scrollbar-hide">
                      {recentlyAdded.map((book, index) => (
                        <div 
                          key={book.id} 
                          className={`min-w-[380px] md:min-w-[440px] rounded-[2.5rem] p-7 flex gap-6 text-white shadow-2xl hover:shadow-blue-500/20 hover:-translate-y-2 transition-all duration-500 cursor-pointer relative overflow-hidden group hover-lift
                            ${index % 2 === 0 ? 'bg-gradient-to-br from-[#5d4a3f] to-[#3d2f2a]' : 'bg-gradient-to-br from-[#2c3d50] to-[#1a2533]'}`}
                        >
                          <img src={book.coverUrl || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'} alt={book.title} className="w-28 h-40 object-cover rounded-2xl shadow-2xl z-10 flex-shrink-0 group-hover:scale-105 group-hover:rotate-1 transition-transform duration-500" />
                          <div className="flex flex-col justify-center z-10 w-full">
                            <h3 className="font-extrabold text-2xl leading-tight mb-3 line-clamp-2 pr-4 drop-shadow-lg">{book.title}</h3>
                            <p className="text-white/80 text-sm font-medium mb-4">{book.author}</p>
                            <span className="text-[10px] uppercase tracking-wider text-white font-bold bg-white/20 px-4 py-2 rounded-xl backdrop-blur-sm w-max border border-white/10">{book.category}</span>
                          </div>
                          <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-white/10 to-transparent rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700"></div>
                        </div>
                      ))}
                      {recentlyAdded.length === 0 && <p className="text-slate-500">No recent books.</p>}
                    </div>
                  </section>

                  {/* Book Grid */}
                  <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12 slide-up-fade">
                    {filteredBooks.map((book) => (
                      <BookCard key={book.id} book={book} />
                    ))}
                  </section>
                </div>
              )}

              {/* Search Results */}
              {searchTerm && (
                <div className="mb-12 slide-up-fade">
                  <h2 className="text-2xl font-black text-white mb-6">Search Results</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredBooks.map((book) => (
                      <BookCard key={book.id} book={book} />
                    ))}
                  </div>
                  {filteredBooks.length === 0 && (
                    <div className="glass-intense border border-white/10 p-16 text-center rounded-3xl mt-8 scale-in backdrop-blur-[80px]">
                      <div className="text-slate-600 mb-6">
                        <Search size={64} className="mx-auto" />
                      </div>
                      <h2 className="text-2xl font-black text-white mb-2">No books found.</h2>
                      <p className="text-slate-400 mt-2">Try adjusting your search criteria.</p>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {activeTab === 'discover' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="mb-8">
                <p className="text-slate-400 text-lg">Explore new books and expand your horizons</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredBooks.map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>
              {filteredBooks.length === 0 && (
                <div className="text-center py-20">
                  <Compass size={64} className="text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-500 text-lg">No books available to discover</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'saved' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="mb-8">
                <p className="text-slate-400 text-lg">Your bookmarked collection</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredBooks.slice(0, Math.ceil(filteredBooks.length / 2)).map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>
              {filteredBooks.length === 0 && (
                <div className="text-center py-20">
                  <Bookmark size={64} className="text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-500 text-lg">No saved books yet</p>
                  <p className="text-slate-600 text-sm mt-2">Start exploring and save books you like!</p>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
