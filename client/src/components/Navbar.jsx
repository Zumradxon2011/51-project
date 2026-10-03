import React from 'react';
import { Film, Ticket, FileCode, LogOut, User as UserIcon, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ onOpenMyBookings }) {
  const { user, logout, openAuth, myBookings } = useAuth();

  return (
    <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-xl border-b border-white/10 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* Brand Logo */}
        <div 
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex items-center gap-3 cursor-pointer group select-none"
        >
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-red-600 via-rose-500 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-red-500/25 group-hover:scale-105 transition-transform">
            <Film className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-2xl font-extrabold tracking-tight text-white">
                Cine<span className="bg-gradient-to-r from-amber-400 to-red-500 bg-clip-text text-transparent">Book</span>
              </span>
              <span className="text-[10px] font-bold tracking-wider px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                CINEMA
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">Kinoteatr chiptalari</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-2">
          <a 
            href="#movies-section" 
            className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
          >
            Filmlar
          </a>
          
          <button 
            onClick={onOpenMyBookings}
            className="relative px-4 py-2 rounded-lg text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/5 flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Ticket className="w-4 h-4 text-amber-400" />
            <span>Mening chiptalarim</span>
            {user && myBookings.length > 0 && (
              <span className="ml-1 px-2 py-0.5 text-xs font-bold bg-amber-500 text-slate-950 rounded-full shadow-sm animate-pulse">
                {myBookings.length}
              </span>
            )}
          </button>

          <a 
            href="/api-docs" 
            target="_blank" 
            rel="noreferrer"
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 flex items-center gap-1.5 transition-colors"
          >
            <FileCode className="w-4 h-4" />
            <span>Swagger API</span>
          </a>
        </nav>

        {/* Auth Buttons / Profile */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-slate-900 border border-white/10 shadow-sm">
                <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-500 to-red-600 flex items-center justify-center text-xs font-bold text-white shadow-inner">
                  {user.name ? user.name.slice(0, 2).toUpperCase() : 'U'}
                </div>
                <span className="text-sm font-semibold text-slate-200 max-w-[130px] truncate">
                  {user.name}
                </span>
              </div>
              
              <button 
                onClick={() => logout(true)}
                title="Chiqish"
                className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button 
                onClick={() => openAuth('login')}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
              >
                Kirish
              </button>
              <button 
                onClick={() => openAuth('register')}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 shadow-md shadow-red-600/30 transition-all hover:scale-[1.02] cursor-pointer"
              >
                Ro'yxatdan o'tish
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
