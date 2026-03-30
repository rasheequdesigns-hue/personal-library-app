import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useLibraryStore = create(
  persist(
    (set, get) => ({
      books: [
        { id: '1', title: 'The Design of Everyday Things', author: 'Don Norman', isbn: '978-0465050659', category: 'Design', coverUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=400', status: 'Available', borrowerName: '', currentPage: 0, totalPages: 100, quotes: [] },
        { id: '2', title: 'Clean Code', author: 'Robert C. Martin', isbn: '978-0132350884', category: 'Programming', coverUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=400', status: 'Lent Out', borrowerName: 'Alice Smith', currentPage: 50, totalPages: 300, quotes: [] },
        { id: '3', title: 'Dune', author: 'Frank Herbert', isbn: '978-0441172719', category: 'Sci-Fi', coverUrl: 'https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&q=80&w=400', status: 'Available', borrowerName: '', currentPage: 0, totalPages: 400, quotes: [] },
        { id: '4', title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', isbn: '978-0374533557', category: 'Psychology', coverUrl: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=400', status: 'Available', borrowerName: '', currentPage: 0, totalPages: 250, quotes: [] },
      ],
      orders: [],
      wishlist: [],
      students: [],
      isAdminAuthenticated: false,
      currentUser: null, // Can be { role: 'admin' } or { role: 'student', ...studentDetails }

      // Book Actions
      addBook: (book) => set((state) => ({ books: [...state.books, { ...book, id: Date.now().toString(), currentPage: 0, totalPages: 100, quotes: [] }] })),
      editBook: (id, updatedData) => set((state) => ({
        books: state.books.map((book) => book.id === id ? { ...book, ...updatedData } : book)
      })),
      deleteBook: (id) => set((state) => ({ books: state.books.filter((book) => book.id !== id) })),
      lendBook: (id, details) => set((state) => ({
        books: state.books.map((book) => 
          book.id === id 
            ? { ...book, status: 'Lent Out', ...details } 
            : book
        )
      })),
      returnBook: (id) => set((state) => {
        const book = state.books.find((b) => b.id === id);
        const name = book?.borrowerName;
        return {
          books: state.books.map((b) => 
            b.id === id 
              ? { ...b, status: 'Available', borrowerName: '', lendStartDate: '', lendEndDate: '', lendNotes: '' } 
              : b
          ),
          students: name ? state.students.map((s) => s.name === name ? { ...s, readHistory: [...new Set([...(s.readHistory || []), book.title])] } : s) : state.students
        };
      }),
      toggleAvailability: (id) => set((state) => ({
        books: state.books.map((book) =>
          book.id === id
            ? { ...book, status: book.status === 'Unavailable' ? 'Available' : 'Unavailable', borrowerName: '' }
            : book
        )
      })),
      
      updateBookProgress: (id, currentPage, totalPages) => set((state) => ({
        books: state.books.map((book) => book.id === id ? { ...book, currentPage: Number(currentPage), totalPages: Number(totalPages) } : book)
      })),
      addQuote: (id, quote) => set((state) => ({
        books: state.books.map((book) => 
          book.id === id 
            ? { ...book, quotes: [...(book.quotes || []), quote] }
            : book
        )
      })),

      // Order List Actions
      addOrder: (order) => set((state) => ({ orders: [...state.orders, { ...order, id: Date.now().toString() }] })),
      removeOrder: (id) => set((state) => ({ orders: state.orders.filter((order) => order.id !== id) })),

      // Student Actions
      addStudent: (student) => set((state) => ({ students: [...state.students, { ...student, id: Date.now().toString(), readHistory: [] }] })),
      removeStudent: (id) => set((state) => ({ students: state.students.filter((s) => s.id !== id) })),

      // Wishlist Actions
      addWishlist: (item) => set((state) => ({ wishlist: [...state.wishlist, { ...item, id: Date.now().toString() }] })),
      removeWishlist: (id) => set((state) => ({ wishlist: state.wishlist.filter((w) => w.id !== id) })),
      moveToLibrary: (id) => set((state) => {
        const item = state.wishlist.find((w) => w.id === id);
        if (!item) return state;
        return {
          wishlist: state.wishlist.filter((w) => w.id !== id),
          books: [...state.books, { ...item, id: Date.now().toString(), status: 'Available', borrowerName: '', currentPage: 0, totalPages: 200, quotes: [] }]
        };
      }),

      // Auth Actions
      unifiedLogin: (name, credential) => {
        // Admin Check
        if (name === 'admin' && credential === 'admin123') {
          set({ isAdminAuthenticated: true, currentUser: { name: 'Admin', role: 'admin' } });
          return { success: true, role: 'admin' };
        }
        
        // Student Check
        const student = get().students.find(s => s.name === name && s.admissionNumber === credential);
        if (student) {
          set({ isAdminAuthenticated: false, currentUser: { ...student, role: 'student' } });
          return { success: true, role: 'student' };
        }
        
        return { success: false, message: 'Invalid credentials' };
      },
      logout: () => set({ isAdminAuthenticated: false, currentUser: null }),
    }),
    {
      name: 'library-store',
    }
  )
);

