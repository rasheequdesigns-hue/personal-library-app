import React, { useState } from 'react';
import { useLibraryStore } from '../store/useLibraryStore';
import { BookPlus, ListOrdered, Settings, Trash2, Edit, Save, X, LogOut, CheckCircle, Clock, BookmarkPlus, Users, Ban, QrCode, ScanLine, Image } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Scanner } from '@yudiel/react-qr-scanner';

export default function AdminDashboard() {
  const { 
    books, orders, wishlist, students, isAdminAuthenticated, 
    addBook, editBook, deleteBook, lendBook, returnBook, toggleAvailability,
    addOrder, removeOrder, 
    addWishlist, removeWishlist, moveToLibrary, logout,
    addStudent, removeStudent
  } = useLibraryStore();
  
  const [activeTab, setActiveTab] = useState('books');
  const [isEditing, setIsEditing] = useState(null);
  const [showScanner, setShowScanner] = useState(false);
  const [formData, setFormData] = useState({ title: '', author: '', isbn: '', category: '', coverUrl: '' });
  const [orderForm, setOrderForm] = useState({ title: '', author: '', reason: '' });
  const [wishlistForm, setWishlistForm] = useState({ title: '', author: '' });
  const [lendingModalFor, setLendingModalFor] = useState(null);
  const [lendForm, setLendForm] = useState({ borrowerName: '', lendStartDate: '', lendEndDate: '', lendNotes: '' });
  const [studentForm, setStudentForm] = useState({ name: '', grade: '' });
  
  // New features: Custom QR generation and Enlarge QR
  const [customQrText, setCustomQrText] = useState('');
  const [viewQrModal, setViewQrModal] = useState(null);

  if (!isAdminAuthenticated) return <Navigate to="/login" replace />;

  const handleBookSubmit = (e) => {
    e.preventDefault();
    if (isEditing) {
      editBook(isEditing, formData);
      setIsEditing(null);
    } else {
      addBook({ ...formData, status: 'Available', borrowerName: '' });
    }
    setFormData({ title: '', author: '', isbn: '', category: '', coverUrl: '' });
  };

  const handleOrderSubmit = (e) => {
    e.preventDefault();
    addOrder(orderForm);
    setOrderForm({ title: '', author: '', reason: '' });
  };

  const handleWishlistSubmit = (e) => {
    e.preventDefault();
    addWishlist(wishlistForm);
    setWishlistForm({ title: '', author: '' });
  };

  const totalBooks = books.length;
  const lentBooks = books.filter(b => b.status === 'Lent Out').length;
  const completionPercent = totalBooks === 0 ? 0 : Math.round(
    books.reduce((acc, book) => acc + Math.min(100, Math.max(0, ((book.currentPage || 0) / (book.totalPages || 1)) * 100)), 0) / totalBooks
  );

  return (
    <div className="min-h-screen pt-20 flex flex-col md:flex-row bg-[#0f1115] relative">
      <div className="fixed top-0 left-0 w-[40%] h-[40%] rounded-full bg-blue-600/5 blur-[150px] pointer-events-none"></div>
      <div className="fixed bottom-0 right-0 w-[40%] h-[40%] rounded-full bg-purple-600/5 blur-[120px] pointer-events-none"></div>
      {/* Sidebar - Dark Liquid */}
      <aside className="w-full md:w-64 liquid-glass-intense border-r border-white/5 p-6 flex flex-col z-10 sticky top-20 h-[calc(100vh-5rem)]">
        <h2 className="text-xl font-black text-white mb-8 flex items-center gap-2">
          <Settings size={20} className="text-blue-400" /> Control Panel
        </h2>
        
        <nav className="flex-1 space-y-2">
          {[
            { id: 'books', icon: BookPlus, label: 'Manage Books', color: 'blue' },
            { id: 'students', icon: Users, label: 'Student Registry', color: 'cyan' },
            { id: 'ledger', icon: Users, label: 'Lending Ledger', color: 'orange' },
            { id: 'wishlist', icon: BookmarkPlus, label: 'Wishlist', color: 'purple' },
            { id: 'qrcodes', icon: QrCode, label: 'QR Directory', color: 'fuchsia' },
            { id: 'orders', icon: ListOrdered, label: 'Order List', color: 'emerald' },
          ].map(({ id, icon: Icon, label }) => (
            <button key={id} onClick={() => setActiveTab(id)}
              className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-300 flex items-center gap-3 font-bold text-sm
                ${activeTab === id ? 'bg-white/15 text-white border border-white/20' : 'text-slate-500 hover:bg-white/5 hover:text-white'}`}
            >
              <Icon size={17} /> {label}
            </button>
          ))}
        </nav>

        <button onClick={logout} className="mt-auto flex items-center gap-2 text-slate-500 hover:text-red-400 font-bold transition-colors p-4 rounded-xl hover:bg-red-500/10">
          <LogOut size={18} /> Sign Out
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto relative z-10 scrollbar-hide" style={{ maxHeight: 'calc(100vh - 5rem)' }}>
        {/* Stats Ribbon */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 max-w-5xl mx-auto">
          {[
            { label: 'Total Books', value: totalBooks, icon: BookPlus, color: 'text-blue-400', bg: 'bg-blue-500/10' },
            { label: 'Books Lent', value: lentBooks, icon: Clock, color: 'text-orange-400', bg: 'bg-orange-500/10' },
            { label: 'Completion', value: `${completionPercent}%`, icon: CheckCircle, color: 'text-purple-400', bg: 'bg-purple-500/10' },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="liquid-glass p-6 rounded-2xl flex items-center justify-between border border-white/5 hover:-translate-y-1 transition-transform">
              <div>
                <p className="text-slate-500 text-xs font-bold mb-1 uppercase tracking-widest">{label}</p>
                <h4 className="text-3xl font-black text-white">{value}</h4>
              </div>
              <div className={`w-12 h-12 rounded-2xl ${bg} flex items-center justify-center ${color}`}>
                <Icon size={24} />
              </div>
            </div>
          ))}
        </div>

        {activeTab === 'books' && (
          <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Add / Edit Form */}
            <div className="liquid-glass border border-white/5 p-8 rounded-3xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-blue-500 to-purple-500"></div>
              
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-black text-white flex items-center gap-3">
                  {isEditing ? <><Edit className="text-purple-400" /> Edit Record</> : <><BookPlus className="text-blue-400" /> Add New Volume</>}
                </h3>
                {!isEditing && (
                  <button type="button" onClick={() => setShowScanner(!showScanner)} className="px-4 py-2 flex items-center gap-2 bg-fuchsia-500/10 hover:bg-fuchsia-500/20 border border-fuchsia-500/20 text-fuchsia-300 rounded-xl text-sm font-bold transition-all">
                    <ScanLine size={16} /> {showScanner ? 'Close Scanner' : 'Scan QR'}
                  </button>
                )}
              </div>

              {showScanner && (
                <div className="mb-6 mx-auto max-w-sm rounded-2xl overflow-hidden border-4 border-fuchsia-100 shadow-xl animate-in slide-in-from-top-4 duration-300">
                  <Scanner 
                    onScan={(result) => {
                      if (result && result.length > 0) {
                        try {
                          const parsed = JSON.parse(result[0].rawValue);
                          if (parsed.title && parsed.author) {
                            setFormData({ title: parsed.title, author: parsed.author, isbn: parsed.isbn || '', category: parsed.category || '', coverUrl: parsed.coverUrl || '' });
                            setShowScanner(false);
                            alert("Book details populated successfully!");
                          } else {
                            alert("QR Code does not contain valid book structures.");
                          }
                        } catch (err) {
                          alert("Invalid QR format. It must be valid JSON encoding the book.");
                        }
                      }
                    }} 
                  />
                </div>
              )}

              <form onSubmit={handleBookSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input required placeholder="Title" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="liquid-input p-3.5 rounded-xl w-full" />
                <input required placeholder="Author" value={formData.author} onChange={(e) => setFormData({...formData, author: e.target.value})} className="liquid-input p-3.5 rounded-xl w-full" />
                <input placeholder="ISBN" value={formData.isbn} onChange={(e) => setFormData({...formData, isbn: e.target.value})} className="liquid-input p-3.5 rounded-xl w-full" />
                <input placeholder="Category" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="liquid-input p-3.5 rounded-xl w-full" />
                <input placeholder="Cover URL (Image Link)" value={formData.coverUrl} onChange={(e) => setFormData({...formData, coverUrl: e.target.value})} className="liquid-input p-3.5 rounded-xl w-full md:col-span-2" />
                
                <div className="md:col-span-2 flex justify-end gap-3 mt-2">
                  {isEditing && (
                    <button type="button" onClick={() => { setIsEditing(null); setFormData({ title: '', author: '', isbn: '', category: '', coverUrl: '' }); }} className="px-6 py-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 font-bold transition-all">
                       Cancel
                    </button>
                  )}
                  <button type="submit" className="px-6 py-2.5 rounded-xl bg-white text-black hover:bg-slate-100 font-black shadow-lg flex items-center gap-2 transition-all hover:scale-105 active:scale-95">
                    <Save size={18} /> {isEditing ? 'Update Record' : 'Save to Library'}
                  </button>
                </div>
              </form>
            </div>

            {/* Book List Table */}
            <div className="liquid-glass rounded-3xl overflow-hidden border border-white/5">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white/5 border-b border-white/5 text-slate-500 text-xs tracking-wider uppercase">
                      <th className="p-4 font-bold">Title</th>
                      <th className="p-4 font-bold">Author</th>
                      <th className="p-4 font-bold">Status</th>
                      <th className="p-4 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {books.map(book => (
                      <tr key={book.id} className="hover:bg-white/3 transition-colors group">
                        <td className="p-4 font-bold text-white">{book.title}</td>
                        <td className="p-4 text-slate-400 font-medium">{book.author}</td>
                        <td className="p-4">
                           <div className="flex flex-col gap-2 relative">
                             <button
                               onClick={() => {
                                 if (book.status === 'Unavailable') {
                                    alert('Book is currently Unavailable. Please make it available first.');
                                    return;
                                 }
                                 if (book.status === 'Lent Out') {
                                    returnBook(book.id);
                                 } else {
                                    setLendingModalFor({ id: book.id, title: book.title });
                                    setLendForm({ borrowerName: '', lendStartDate: new Date().toISOString().split('T')[0], lendEndDate: '', lendNotes: '' });
                                 }
                               }}
                               className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all w-max shadow-sm
                                 ${book.status === 'Available' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200 hover:bg-emerald-100' : book.status === 'Unavailable' ? 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100' : 'bg-amber-50 text-amber-600 border border-amber-200 hover:bg-amber-100'}`}
                             >
                               {book.status === 'Available' ? <CheckCircle size={14} /> : book.status === 'Unavailable' ? <Ban size={14} /> : <Clock size={14} />}
                               {book.status === 'Available' ? 'Available' : book.status === 'Unavailable' ? 'Unavailable' : `Lent: ${book.borrowerName}`}
                             </button>
                           </div>
                        </td>
                        <td className="p-4 flex items-center justify-end gap-2 text-slate-500">
                          <button onClick={() => toggleAvailability(book.id)} className="hover:text-amber-400 transition-colors p-2 rounded-lg hover:bg-amber-500/10" title={book.status === 'Unavailable' ? 'Make Available' : 'Make Unavailable'}>
                            {book.status === 'Unavailable' ? <CheckCircle size={18} /> : <Ban size={18} />}
                          </button>
                          <button onClick={() => { setIsEditing(book.id); setFormData(book); }} className="hover:text-blue-400 transition-colors p-2 rounded-lg hover:bg-blue-500/10"><Edit size={18} /></button>
                          <button onClick={() => deleteBook(book.id)} className="hover:text-red-400 transition-colors p-2 rounded-lg hover:bg-red-500/10"><Trash2 size={18} /></button>
                        </td>
                      </tr>
                    ))}
                    {books.length === 0 && (
                      <tr><td colSpan="4" className="p-8 text-center text-slate-600 font-medium">No records found. Add a volume above.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'ledger' && (
          <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm">
              <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Clock className="text-orange-500" /> Lending Ledger
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200 text-slate-500 text-xs tracking-wider uppercase">
                      <th className="p-4 font-bold">Title</th>
                      <th className="p-4 font-bold">Borrower Details</th>
                      <th className="p-4 font-bold">Lending Period</th>
                      <th className="p-4 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {books.filter(b => b.status === 'Lent Out').map(book => (
                      <tr key={book.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="p-4 font-bold text-slate-900">{book.title}</td>
                        <td className="p-4">
                          <div className="text-amber-600 font-semibold flex items-center gap-2 border border-amber-200 bg-amber-50 w-max px-2 py-1 rounded-md text-sm">👤 {book.borrowerName}</div>
                          {book.lendNotes && <div className="text-xs text-slate-500 mt-2 italic">"{book.lendNotes}"</div>}
                        </td>
                        <td className="p-4 text-slate-600 text-sm">
                          <div><span className="text-slate-400 font-semibold">From:</span> {book.lendStartDate || 'N/A'}</div>
                          <div><span className="text-slate-400 font-semibold">To:</span> {book.lendEndDate || 'N/A'}</div>
                        </td>
                        <td className="p-4 flex items-center justify-end">
                          <button 
                            onClick={() => returnBook(book.id)}
                            className="antigravity-btn px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-sm font-bold transition-all"
                          >
                            Return Book
                          </button>
                        </td>
                      </tr>
                    ))}
                    {lentBooks === 0 && (
                      <tr><td colSpan="4" className="p-8 text-center text-slate-500">No books are currently lent out.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'qrcodes' && (
          <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* QR Generator - Structured Form Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* LEFT COLUMN (2/3 width): Structured Input Form */}
              <div className="lg:col-span-2 space-y-4">
                <div className="glass-intense border border-white/10 p-6 rounded-[2rem] backdrop-blur-[80px] shadow-xl">
                  <div className="mb-6">
                    <h3 className="text-2xl font-black text-white mb-1 flex items-center gap-2">
                      <div className="w-9 h-9 bg-gradient-to-br from-[#272364]/20 to-black/20 rounded-xl flex items-center justify-center border border-[#272364]/20">
                        <QrCode size={18} className="text-white" />
                      </div>
                      Generate Book QR Code
                    </h3>
                    <p className="text-slate-400 text-sm">Fill in the book details below to create a structured QR code</p>
                  </div>

                  {/* Row 1: Book Title & Author */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                        Book Title *
                      </label>
                      <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => setFormData({...formData, title: e.target.value})}
                        placeholder="Enter book title"
                        className="w-full glass-intense border border-white/10 rounded-xl p-3 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-[#272364]/30 focus:border-[#272364]/50 transition-all input-glow"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                        Author *
                      </label>
                      <input
                        type="text"
                        value={formData.author}
                        onChange={(e) => setFormData({...formData, author: e.target.value})}
                        placeholder="Enter author name"
                        className="w-full glass-intense border border-white/10 rounded-xl p-3 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-[#272364]/30 focus:border-[#272364]/50 transition-all input-glow"
                      />
                    </div>
                  </div>

                  {/* Row 2: ISBN & Category */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                        ISBN / ID
                      </label>
                      <input
                        type="text"
                        value={formData.isbn}
                        onChange={(e) => setFormData({...formData, isbn: e.target.value})}
                        placeholder="ISBN or unique identifier"
                        className="w-full glass-intense border border-white/10 rounded-xl p-3 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-[#272364]/30 focus:border-[#272364]/50 transition-all input-glow"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                        Category
                      </label>
                      <input
                        type="text"
                        value={formData.category}
                        onChange={(e) => setFormData({...formData, category: e.target.value})}
                        placeholder="Fiction, Science, etc."
                        className="w-full glass-intense border border-white/10 rounded-xl p-3 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-[#272364]/30 focus:border-[#272364]/50 transition-all input-glow"
                      />
                    </div>
                  </div>

                  {/* Row 3: Cover Image with Preview */}
                  <div className="mb-4">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                      Cover Image
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* URL Input */}
                      <div>
                        <input
                          type="text"
                          value={formData.coverUrl}
                          onChange={(e) => setFormData({...formData, coverUrl: e.target.value})}
                          placeholder="Paste image URL here..."
                          className="w-full glass-intense border border-white/10 rounded-xl p-3 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-[#272364]/30 focus:border-[#272364]/50 transition-all input-glow"
                        />
                      </div>
                      
                      {/* Image Preview */}
                      {formData.coverUrl ? (
                        <div className="relative group">
                          <img 
                            src={formData.coverUrl} 
                            alt="Book cover preview" 
                            className="w-full h-32 object-cover rounded-xl border-2 border-white/20 shadow-lg group-hover:scale-105 transition-transform duration-300"
                            onError={(e) => {
                              e.target.src = '';
                              e.target.alt = 'Invalid image URL';
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => setFormData({...formData, coverUrl: ''})}
                            className="absolute top-2 right-2 w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg button-press"
                          >
                            ×
                          </button>
                        </div>
                      ) : (
                        <div className="w-full h-32 bg-white/5 border-2 border-dashed border-white/10 rounded-xl flex items-center justify-center">
                          <div className="text-center">
                            <Image size={32} className="text-slate-600 mx-auto mb-2" />
                            <p className="text-slate-500 text-xs font-medium">Image preview</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
              
                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4 border-t border-white/10">
                    <button 
                      type="button" 
                      onClick={() => {
                        setFormData({ title: '', author: '', isbn: '', category: '', coverUrl: '' });
                        setCustomQrText('');
                      }} 
                      className="flex-1 px-5 py-3 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 text-sm font-bold transition-all button-press"
                    >
                      Clear Form
                    </button>
                    <button 
                      type="button" 
                      onClick={() => {
                        const bookData = {
                          title: formData.title || 'Sample Book',
                          author: formData.author || 'Unknown Author',
                          isbn: formData.isbn || 'N/A',
                          category: formData.category || 'General',
                          coverUrl: formData.coverUrl || ''
                        };
                        const jsonString = JSON.stringify(bookData, null, 2);
                        setCustomQrText(jsonString);
                      }}
                      className="flex-1 px-5 py-3 rounded-xl bg-gradient-to-r from-[#00072d] via-[#123499] to-[#5eaf73] hover:from-[#000520] hover:via-[#0f2d8a] hover:to-[#4d9a62] text-white text-sm font-bold shadow-lg shadow-[#123499]/20 transition-all button-press relative overflow-hidden group"
                    >
                      <span className="absolute inset-0 shimmer opacity-30"></span>
                      Generate QR Code
                    </button>
                  </div>
              
                  {/* Quick Tips */}
                  <div className="mt-4 bg-white/5 border border-white/10 rounded-xl p-4">
                    <h4 className="text-xs font-bold text-white mb-2 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-[#272364] rounded-full"></span>
                      Field Guide:
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-400">
                      <div className="flex items-start gap-1.5">
                        <span className="text-[#272364] font-bold">•</span>
                        <span><strong>Title & Author</strong> are required for valid book QR</span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <span className="text-[#272364] font-bold">•</span>
                        <span><strong>ISBN</strong> helps with catalog lookup</span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <span className="text-[#272364] font-bold">•</span>
                        <span><strong>Category</strong> aids in organization</span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <span className="text-[#272364] font-bold">•</span>
                        <span><strong>Cover URL</strong> displays book cover image</span>
                      </div>
                    </div>
                  </div>
                </div>
              
                {/* Scanner Section */}
                <div className="glass-intense border border-white/10 p-4 rounded-2xl backdrop-blur-[80px] shadow-lg">
                  <button 
                    onClick={() => setShowScanner(!showScanner)} 
                    className={`w-full px-4 py-3 flex items-center justify-center gap-2 rounded-xl text-sm font-bold transition-all button-press ${showScanner ? 'bg-[#272364] text-white shadow-lg shadow-[#272364]/30' : 'bg-white/5 border border-white/10 text-white hover:bg-white/10'}`}
                  >
                    <ScanLine size={16} /> {showScanner ? 'Close Scanner' : 'Scan Existing QR'}
                  </button>
                                
                  {showScanner && (
                    <div className="mt-3 mx-auto max-w-xs rounded-xl overflow-hidden border-2 border-[#272364]/30 animate-in slide-in-from-top-3 duration-300 bg-black">
                      <Scanner 
                        onScan={(result) => {
                          if (result && result.length > 0) {
                            try {
                              const parsed = JSON.parse(result[0].rawValue);
                              if (parsed.title && parsed.author) {
                                setFormData({ 
                                  title: parsed.title, 
                                  author: parsed.author, 
                                  isbn: parsed.isbn || '', 
                                  category: parsed.category || '', 
                                  coverUrl: parsed.coverUrl || '' 
                                });
                                setShowScanner(false);
                                const jsonString = JSON.stringify(parsed, null, 2);
                                setCustomQrText(jsonString);
                                alert("✅ Book QR scanned successfully!");
                              } else {
                                setCustomQrText(result[0].rawValue);
                                setShowScanner(false);
                                alert("✅ QR content loaded as text!");
                              }
                            } catch (err) {
                              setCustomQrText(result[0].rawValue);
                              setShowScanner(false);
                              alert("✅ Content loaded as plain text!");
                            }
                          }
                        }} 
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT COLUMN (1/3 width): Live Preview & Actions */}
              <div className="space-y-4">
                {/* Preview Card */}
                <div className="glass-intense border border-white/10 p-6 rounded-[2rem] backdrop-blur-[80px] shadow-xl flex flex-col items-center justify-center min-h-[500px] sticky top-24">
                  <div className="mb-4 text-center">
                    <h3 className="text-xl font-black text-white mb-1">QR Preview</h3>
                    <p className="text-slate-400 text-xs">Generated from form data</p>
                  </div>

                  {customQrText ? (
                    <div className="relative group w-full flex justify-center mb-4">
                      <div 
                        className="bg-white p-6 rounded-2xl border-2 border-white/20 shadow-xl cursor-pointer transition-all duration-300 group-hover:scale-105 group-hover:shadow-[#272364]/30"
                        onClick={() => setViewQrModal({ value: customQrText, title: 'Book QR Preview' })}
                      >
                        <QRCodeSVG 
                          value={customQrText} 
                          size={200} 
                          level={"H"} 
                          includeMargin={true}
                        />
                      </div>
                      <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#272364] to-black text-white px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                        👆 Click to enlarge
                      </div>
                    </div>
                  ) : (
                    <div className="w-[220px] h-[220px] bg-white/5 border-2 border-dashed border-white/10 rounded-2xl flex items-center justify-center mb-4">
                      <div className="text-center">
                        <QrCode size={48} className="text-slate-600 mx-auto mb-2" />
                        <p className="text-slate-500 text-xs font-medium">Fill form & click generate</p>
                      </div>
                    </div>
                  )}

                  {/* Generated Data Preview */}
                  {customQrText && (
                    <div className="w-full mb-4 p-3 bg-white/5 border border-white/10 rounded-xl">
                      <p className="text-xs font-bold text-slate-400 mb-2">Encoded Data:</p>
                      <pre className="text-xs text-white whitespace-pre-wrap break-all max-h-32 overflow-y-auto scrollbar-hide">
                        {customQrText}
                      </pre>
                    </div>
                  )}

                  {/* Action Buttons */}
                  {customQrText && (
                    <div className="w-full space-y-2 mt-auto">
                      <button
                        onClick={() => window.print()}
                        className="w-full px-5 py-3 rounded-xl bg-gradient-to-r from-[#00072d] via-[#123499] to-[#5eaf73] hover:from-[#000520] hover:via-[#0f2d8a] hover:to-[#4d9a62] text-white text-sm font-bold shadow-lg shadow-[#123499]/20 transition-all button-press flex items-center justify-center gap-2 relative overflow-hidden group"
                      >
                        <span className="absolute inset-0 shimmer opacity-30"></span>
                        <QrCode size={16} /> Print / Save PDF
                      </button>
                      <button
                        onClick={() => {
                          const canvas = document.createElement('canvas');
                          const ctx = canvas.getContext('2d');
                          canvas.width = 600;
                          canvas.height = 600;
                          ctx.fillStyle = '#ffffff';
                          ctx.fillRect(0, 0, canvas.width, canvas.height);
                          const dataUrl = `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg"><rect width="600" height="600" fill="white"/><text x="300" y="300" text-anchor="middle">${customQrText.substring(0, 100)}</text></svg>`)}`;
                          window.open(dataUrl, '_blank');
                        }}
                        className="w-full px-5 py-3 rounded-xl bg-white/10 border border-white/20 hover:bg-white/15 text-white text-sm font-bold transition-all button-press flex items-center justify-center gap-2"
                      >
                        <QrCode size={16} /> Download PNG
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Library Directory */}
            <div className="glass-intense border border-white/10 p-10 rounded-[2.5rem] backdrop-blur-[80px] shadow-2xl slide-up-fade">
              <div className="flex justify-between items-center mb-8 pb-6 border-b border-white/10">
                <div>
                  <h3 className="text-2xl font-black text-white flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-[#272364]/20 to-black/20 rounded-xl flex items-center justify-center border border-[#272364]/20">
                      <BookPlus size={20} className="text-white" />
                    </div>
                    Library Volume Directory
                  </h3>
                  <p className="text-slate-400 text-sm mt-2">Click any QR code to view, enlarge, or print. Scan with any device to access book details instantly.</p>
                </div>
                <div className="flex gap-3">
                  <button 
                    onClick={() => window.print()} 
                    className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#272364] via-black to-[#272364] hover:from-[#1f1b50] hover:to-black text-white font-bold shadow-xl shadow-[#272364]/20 transition-all button-press flex items-center gap-2"
                  >
                    <QrCode size={18} /> Print Directory
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6 stagger-item">
                {books.map((book, index) => (
                  <div 
                    key={book.id} 
                    className="glass-intense border border-white/10 p-5 rounded-2xl flex flex-col items-center justify-between text-center gap-3 min-h-[220px] hover:-translate-y-2 hover:shadow-xl hover:shadow-blue-500/20 transition-all duration-500 cursor-pointer group hover-lift backdrop-blur-[80px] stagger-item"
                    style={{ animationDelay: `${index * 0.03}s` }}
                    onClick={() => setViewQrModal({ value: JSON.stringify({ title: book.title, author: book.author, isbn: book.isbn, category: book.category, coverUrl: book.coverUrl }), title: book.title })}
                  >
                    <div className="p-3 bg-white rounded-xl shadow-lg shadow-blue-500/10 relative overflow-hidden">
                       <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                       <QRCodeSVG 
                         value={JSON.stringify({ title: book.title, author: book.author, isbn: book.isbn, category: book.category, coverUrl: book.coverUrl })} 
                         size={110} 
                         level={"M"}
                       />
                    </div>
                    <div className="w-full">
                      <h4 className="text-sm font-bold text-white line-clamp-2 leading-tight mb-1" title={book.title}>{book.title}</h4>
                      <p className="text-xs text-slate-400 line-clamp-1 font-medium">{book.author}</p>
                    </div>
                  </div>
                ))}
                {books.length === 0 && (
                  <div className="col-span-full text-center py-16 glass-intense rounded-3xl border border-white/10">
                    <BookPlus size={64} className="mx-auto mb-4 text-slate-600" />
                    <p className="text-slate-500 font-bold text-lg">No books in directory yet</p>
                    <p className="text-slate-600 text-sm mt-2">Add books to generate their QR codes</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Wishlist & Order logic mapped similarly with light theme... */}
        {activeTab === 'wishlist' && (
          <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="bg-white border border-slate-200 p-8 rounded-3xl shadow-sm">
              <h3 className="text-2xl font-bold mb-6 text-slate-900 flex items-center gap-3"><BookmarkPlus className="text-purple-500"/> Add to Wishlist</h3>
              <form onSubmit={handleWishlistSubmit} className="flex flex-col md:flex-row gap-4">
                <input required placeholder="Target Title" value={wishlistForm.title} onChange={(e) => setWishlistForm({...wishlistForm, title: e.target.value})} className="glass-input p-3.5 rounded-xl flex-1" />
                <input required placeholder="Author" value={wishlistForm.author} onChange={(e) => setWishlistForm({...wishlistForm, author: e.target.value})} className="glass-input p-3.5 rounded-xl flex-1" />
                <button type="submit" className="antigravity-btn px-6 py-3.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold flex-shrink-0 shadow-md">Add Item</button>
              </form>
            </div>
            <div className="grid gap-4">
              {wishlist.map(item => (
                <div key={item.id} className="bg-white border border-slate-200 p-6 rounded-2xl flex items-center justify-between group hover:border-slate-300 transition-all shadow-sm">
                  <div>
                    <h4 className="text-lg font-bold text-slate-900">{item.title}</h4>
                    <p className="text-sm font-medium text-slate-500">{item.author}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => moveToLibrary(item.id)}
                      className="antigravity-btn px-4 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-sm flex items-center gap-2 border border-blue-200 transition-all"
                    >
                      <BookPlus size={16} /> Move to Library
                    </button>
                    <button onClick={() => removeWishlist(item.id)} className="text-slate-400 hover:text-red-500 transition-all p-2 rounded-xl hover:bg-red-50 bg-slate-50 border border-slate-100 flex-shrink-0">
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              ))}
              {wishlist.length === 0 && <div className="text-center p-8 text-slate-500 bg-slate-50 font-medium rounded-2xl border border-dashed border-slate-200">Wishlist is empty.</div>}
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="bg-white border border-slate-200 p-8 rounded-3xl shadow-sm">
              <h3 className="text-2xl font-bold mb-6 text-slate-900 flex items-center gap-3"><ListOrdered className="text-emerald-500"/> Request New Material</h3>
              <form onSubmit={handleOrderSubmit} className="flex flex-col md:flex-row gap-4">
                <input required placeholder="Target Title" value={orderForm.title} onChange={(e) => setOrderForm({...orderForm, title: e.target.value})} className="glass-input p-3.5 rounded-xl flex-1" />
                <input required placeholder="Author" value={orderForm.author} onChange={(e) => setOrderForm({...orderForm, author: e.target.value})} className="glass-input p-3.5 rounded-xl flex-1" />
                <button type="submit" className="antigravity-btn px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex-shrink-0 shadow-md">Queue Request</button>
              </form>
            </div>
            <div className="grid gap-4">
              {orders.map(order => (
                <div key={order.id} className="bg-white border border-slate-200 p-6 rounded-2xl flex items-center justify-between shadow-sm hover:border-slate-300 transition-all">
                  <div>
                    <h4 className="text-lg font-bold text-slate-900">{order.title}</h4>
                    <p className="text-sm font-medium text-slate-500">{order.author}</p>
                  </div>
                  <button onClick={() => removeOrder(order.id)} className="text-slate-400 hover:text-red-500 transition-all p-2 rounded-xl hover:bg-red-50 bg-slate-50 border border-slate-100">
                    <Trash2 size={20} />
                  </button>
                </div>
              ))}
              {orders.length === 0 && <div className="text-center p-8 text-slate-500 bg-slate-50 font-medium rounded-2xl border border-dashed border-slate-200">No active purchase requests.</div>}
            </div>
          </div>
        )}

        {/* Student Tab Logic */}
        {activeTab === 'students' && (
          <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="liquid-glass border border-white/5 p-8 rounded-3xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-cyan-500 to-blue-500"></div>
              <h3 className="text-2xl font-black mb-6 text-white flex items-center gap-3"><Users className="text-cyan-400"/> Register New Student</h3>
              <form onSubmit={(e) => { e.preventDefault(); addStudent(studentForm); setStudentForm({name:'', grade:'', admissionNumber:''}); }} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <input required placeholder="Full Name *" value={studentForm.name} onChange={(e) => setStudentForm({...studentForm, name: e.target.value})} className="liquid-input p-3.5 rounded-xl" />
                <input required placeholder="Admission No. *" value={studentForm.admissionNumber || ''} onChange={(e) => setStudentForm({...studentForm, admissionNumber: e.target.value})} className="liquid-input p-3.5 rounded-xl" />
                <input placeholder="Grade / Batch" value={studentForm.grade} onChange={(e) => setStudentForm({...studentForm, grade: e.target.value})} className="liquid-input p-3.5 rounded-xl" />
                <button type="submit" className="md:col-span-3 py-3.5 rounded-xl bg-white text-black font-black hover:scale-[1.01] active:scale-[0.99] transition-all shadow-lg">+ Register Student</button>
              </form>
            </div>
            
            <div className="grid gap-4">
              {students.map(student => {
                const currentlyReading = books.filter(b => b.status === 'Lent Out' && b.borrowerName === student.name);
                const readCount = (student.readHistory || []).length;
                return (
                  <div key={student.id} className="liquid-glass border border-white/5 p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-white/5 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-2xl flex items-center justify-center text-xl font-black text-white flex-shrink-0">
                        {student.name[0].toUpperCase()}
                      </div>
                      <div>
                        <h4 className="text-lg font-black text-white">{student.name}</h4>
                        <p className="text-xs font-bold text-slate-500">#{student.admissionNumber || 'N/A'} · {student.grade || 'No Grade'}</p>
                      </div>
                    </div>
                    <div className="flex-1 max-w-sm">
                      <div className="text-xs space-y-1">
                        <p><span className="font-bold text-slate-400">Completed:</span> <span className="text-cyan-400 font-black">{readCount} books</span></p>
                        <p><span className="font-bold text-slate-400">Reading now:</span> <span className="text-white font-medium">{currentlyReading.length > 0 ? currentlyReading.map(b => b.title).join(', ') : '—'}</span></p>
                      </div>
                    </div>
                    <button onClick={() => removeStudent(student.id)} className="text-slate-600 hover:text-red-400 transition-all p-2 rounded-xl hover:bg-red-500/10 flex-shrink-0">
                      <Trash2 size={20} />
                    </button>
                  </div>
                );
              })}
              {students.length === 0 && <div className="text-center p-10 text-slate-600 liquid-glass font-bold rounded-2xl border border-white/5 border-dashed">No students registered yet. Add one above.</div>}
            </div>
          </div>
        )}
      </main>

      {/* Lending Modal */}
      {lendingModalFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setLendingModalFor(null)}></div>
          <div className="bg-white relative z-10 w-full max-w-lg p-8 rounded-3xl shadow-2xl animate-in zoom-in-95 duration-200 border border-slate-100">
            <button onClick={() => setLendingModalFor(null)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 bg-slate-100 p-2 rounded-full transition-colors">
              <X size={16} />
            </button>
            <h3 className="text-xl font-bold text-slate-900 mb-2 flex items-center gap-2">
              <BookPlus className="text-blue-500" /> Lend Out Book
            </h3>
            <p className="text-slate-500 text-sm mb-6 pb-4 border-b border-slate-100">Target volume: <span className="text-slate-900 font-bold">{lendingModalFor.title}</span></p>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              lendBook(lendingModalFor.id, lendForm);
              setLendingModalFor(null);
            }} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2 ml-1">Borrower Name *</label>
                <input list="student-list" required value={lendForm.borrowerName} onChange={(e) => setLendForm({...lendForm, borrowerName: e.target.value})} className="glass-input p-3.5 rounded-xl w-full" placeholder="Type or select name" />
                <datalist id="student-list">
                  {students.map(s => <option key={s.id} value={s.name} />)}
                </datalist>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2 ml-1">Start Date *</label>
                  <input type="date" required value={lendForm.lendStartDate} onChange={(e) => setLendForm({...lendForm, lendStartDate: e.target.value})} className="glass-input p-3.5 rounded-xl w-full" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2 ml-1">Return Date</label>
                  <input type="date" value={lendForm.lendEndDate} onChange={(e) => setLendForm({...lendForm, lendEndDate: e.target.value})} className="glass-input p-3.5 rounded-xl w-full" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2 ml-1">Additional Notes</label>
                <textarea rows="3" value={lendForm.lendNotes} onChange={(e) => setLendForm({...lendForm, lendNotes: e.target.value})} className="glass-input p-3.5 rounded-xl w-full resize-none" placeholder="Reason, condition, contact info, etc."></textarea>
              </div>
              
              <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setLendingModalFor(null)} className="px-6 py-2.5 rounded-xl text-slate-600 hover:text-slate-900 font-bold hover:bg-slate-100 transition-colors">Cancel</button>
                <button type="submit" className="antigravity-btn px-6 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white shadow-md font-bold text-sm">Confirm Lend</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Enlarge QR Modal */}
      {viewQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xl" onClick={() => setViewQrModal(null)}></div>
          <div className="glass-intense relative z-10 p-10 rounded-[3rem] shadow-2xl scale-in border border-white/10 backdrop-blur-[80px] max-w-md w-full text-center">
            <button onClick={() => setViewQrModal(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white hover:bg-white/10 p-2.5 rounded-full transition-all button-press">
              <X size={18} />
            </button>
            <h3 className="text-2xl font-black text-white mb-2 line-clamp-2">{viewQrModal.title}</h3>
            <p className="text-slate-400 text-sm mb-6">Scan to access book details instantly</p>
            <div className="bg-white p-8 rounded-3xl flex flex-col items-center justify-center border-4 border-white/20 mb-6 shadow-2xl relative overflow-hidden group mx-auto max-w-[280px]">
              <QRCodeSVG value={viewQrModal.value} size={260} level="H" includeMargin={true} />
              <div className="absolute inset-0 bg-gradient-to-br from-fuchsia-500/0 to-purple-500/0 group-hover:from-fuchsia-500/5 group-hover:to-purple-500/5 rounded-3xl transition-opacity"></div>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => {
                  const svg = document.querySelector(`.modal-qr-${viewQrModal.title?.replace(/\s+/g, '-')}`);
                  if (svg) {
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    canvas.width = 600;
                    canvas.height = 600;
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                    // Simple download by opening in new tab
                    const dataUrl = `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg"><rect width="600" height="600" fill="white"/><text x="300" y="300" text-anchor="middle">${viewQrModal.value.substring(0, 100)}</text></svg>`)}`;
                    window.open(dataUrl, '_blank');
                  }
                }}
                className="flex-1 px-6 py-4 rounded-2xl bg-gradient-to-r from-[#272364] via-black to-[#272364] hover:from-[#1f1b50] hover:to-black text-white font-bold shadow-xl shadow-[#272364]/20 transition-all button-press flex items-center justify-center gap-2"
              >
                <QrCode size={18} /> Download PNG
              </button>
              <button 
                onClick={() => window.print()} 
                className="flex-1 px-6 py-4 rounded-2xl bg-gradient-to-r from-[#272364] via-black to-[#272364] hover:from-[#1f1b50] hover:to-black text-white font-bold shadow-xl shadow-[#272364]/20 transition-all button-press flex items-center justify-center gap-2"
              >
                <QrCode size={18} /> Print
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
