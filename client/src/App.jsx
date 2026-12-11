import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import MoviesSection from './components/MoviesSection';
import SeatPickerModal from './components/SeatPickerModal';
import MyBookingsModal from './components/MyBookingsModal';
import AuthModal from './components/AuthModal';
import Toast from './components/Toast';
import Footer from './components/Footer';

function MainApp() {
  const { user, openAuth } = useAuth();
  const [selectedMovieId, setSelectedMovieId] = useState(null);
  const [isMyBookingsOpen, setIsMyBookingsOpen] = useState(false);

  const handleOpenMyBookings = () => {
    if (!user) {
      openAuth('login');
      return;
    }
    setIsMyBookingsOpen(true);
  };

  const handleQuickBook = () => {
    // Select first movie (ID 1)
    setSelectedMovieId(1);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-400 selection:text-slate-950">
      <Navbar onOpenMyBookings={handleOpenMyBookings} />

      <main className="flex-1">
        <Hero onQuickBook={handleQuickBook} />
        <MoviesSection onSelectMovie={(id) => setSelectedMovieId(id)} />
      </main>

      <Footer onOpenMyBookings={handleOpenMyBookings} />

      {/* Modals */}
      {selectedMovieId && (
        <SeatPickerModal
          movieId={selectedMovieId}
          onClose={() => setSelectedMovieId(null)}
        />
      )}

      <MyBookingsModal
        isOpen={isMyBookingsOpen}
        onClose={() => setIsMyBookingsOpen(false)}
      />

      <AuthModal />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
