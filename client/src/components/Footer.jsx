import React from 'react';
import { Film, FileCode } from 'lucide-react';

export default function Footer({ onOpenMyBookings }) {
  return (
    <footer className="bg-slate-950 border-t border-white/10 mt-20 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-white/5">
          
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-600 to-amber-500 flex items-center justify-center text-white shadow-md">
              <Film className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <span className="text-xl font-extrabold text-white">
                Cine<span className="bg-gradient-to-r from-amber-400 to-red-500 bg-clip-text text-transparent">Book</span>
              </span>
              <p className="text-xs text-slate-500">Zamonaviy kinoteatr chipta xarid tizimi</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm font-semibold text-slate-400">
            <a href="#movies-section" className="hover:text-white transition-colors">
              Filmlar
            </a>
            <button onClick={onOpenMyBookings} className="hover:text-white transition-colors cursor-pointer">
              Mening chiptalarim
            </button>
            <a 
              href="/api-docs" 
              target="_blank" 
              rel="noreferrer" 
              className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5 transition-colors"
            >
              <FileCode className="w-4 h-4" />
              <span>Swagger Hujjatlari</span>
            </a>
          </div>

        </div>

        <div className="pt-6 text-center text-xs text-slate-500">
          <p>© 2026 CineBook API. Node.js + Express + React + Tailwind CSS asosida qurilgan.</p>
        </div>
      </div>
    </footer>
  );
}
