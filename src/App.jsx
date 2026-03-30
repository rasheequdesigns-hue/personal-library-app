import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import GuestView from './pages/GuestView';
import AdminDashboard from './pages/AdminDashboard';
import StudentProfile from './pages/StudentProfile';
import Login from './pages/Login';
import { useLibraryStore } from './store/useLibraryStore';

function App() {
  const { isAdminAuthenticated, currentUser } = useLibraryStore();

  return (
    <BrowserRouter>
      <div className="relative min-h-screen overflow-x-hidden font-sans bg-[#0f1115] text-white">
        <Navbar />
        <main className="relative z-10 w-full">
          <Routes>
            {/* Public Route: always show login first unless logged in */}
            <Route path="/login" element={<Login />} />

            {/* Guest/Student book view */}
            <Route 
              path="/" 
              element={currentUser ? <GuestView /> : <Navigate to="/login" replace />} 
            />

            {/* Student profile page */}
            <Route 
              path="/profile" 
              element={currentUser && currentUser.role === 'student' ? <StudentProfile /> : <Navigate to="/login" replace />} 
            />

            {/* Admin dashboard */}
            <Route 
              path="/admin" 
              element={isAdminAuthenticated ? <AdminDashboard /> : <Navigate to="/login" replace />} 
            />

            {/* Default redirect */}
            <Route path="*" element={<Navigate to={currentUser ? '/' : '/login'} replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
