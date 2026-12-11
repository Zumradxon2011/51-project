import React, { useState, useEffect } from 'react';
import { Star, Clock, Ticket, Film, ChevronRight } from 'lucide-react';
import { api } from '../services/api';

export default function MoviesSection({ onSelectMovie }) {
  const [movies, setMovies] = useState([]);
  const [genre, setGenre] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Ignore a slow old response if genre/page changed meanwhile
    let ignore = false;
    const fetchMovies = async () => {
      setLoading(true);
      try {
        const res = await api.getMovies(genre, page, 6);
        if (ignore) return;
        setMovies(res.data || []);
        setTotalPages(res.totalPages || 1);
      } catch (err) {
        console.error("Filmlarni yuklashda xato:", err);
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    fetchMovies();
    return () => {
      ignore = true;
    };
  }, [genre, page]);

  const handleGenreChange = (newGenre) => {
    setGenre(newGenre);
    setPage(1);
  };

  return (
    <section id="movies-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      
      {/* Section Header & Filters */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <div className="flex items-center gap-2 text-red-500 font-bold text-xs uppercase tracking-wider mb-2">
            <Film className="w-4 h-4" />
            <span>Kino Repertuari</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Kinolar va Seanslar
          </h2>
          <p className="text-sm sm:text-base text-slate-400 mt-1">
            Sevimli filmingizni tanlang va qulay seansga joy band qiling
          </p>
        </div>

        {/* Genre Filter Tabs */}
        <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-slate-900 border border-white/10 self-start md:self-auto shadow-inner">
          {[
            { id: '', label: 'Barchasi' },
            { id: 'action', label: 'Action' },
            { id: 'sci-fi', label: 'Sci-Fi' },
            { id: 'adventure', label: 'Sarguzasht' },
            { id: 'animation', label: 'Animatsiya' },
            { id: 'drama', label: 'Drama' },
            { id: 'comedy', label: 'Komediya' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleGenreChange(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                genre === tab.id
                  ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md shadow-red-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Movies Grid */}
      {loading ? (
        <div className="py-24 text-center">
          <div className="w-12 h-12 border-4 border-white/10 border-t-red-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-slate-400">Filmlar yuklanmoqda...</p>
        </div>
      ) : movies.length === 0 ? (
        <div className="py-20 text-center bg-slate-900/40 rounded-3xl border border-white/10">
          <Film className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white mb-1">Filmlar topilmadi</h3>
          <p className="text-sm text-slate-400">Ushbu janr bo'yicha hozircha film mavjud emas.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {movies.map((movie) => (
            <div
              key={movie.id}
              className="group flex flex-col rounded-3xl bg-slate-900/70 border border-white/10 overflow-hidden backdrop-blur-xl hover:border-white/25 hover:shadow-2xl hover:shadow-red-600/10 transition-all duration-300"
            >
              {/* Poster Wrap */}
              <div className="relative h-72 sm:h-80 w-full overflow-hidden bg-slate-800">
                <img
                  src={movie.poster || 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600'}
                  alt={movie.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  onError={(e) => {
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=600';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent" />

                {/* Badges on Top */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-slate-950/80 backdrop-blur-md border border-amber-500/30 text-amber-400 text-xs font-bold flex items-center gap-1 shadow-lg">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span>{movie.rating || '8.8'}</span>
                  </span>

                  <span className="px-3 py-1 rounded-full bg-red-600/90 backdrop-blur-md text-white text-[11px] font-bold uppercase tracking-wider shadow-lg">
                    {movie.genre}
                  </span>
                </div>
              </div>

              {/* Movie Content */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-2xl font-black text-white group-hover:text-amber-400 transition-colors mb-2">
                    {movie.title}
                  </h3>

                  <div className="flex items-center gap-4 text-xs font-semibold text-slate-400 mb-4">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      <span>{movie.duration} daqiqa</span>
                    </span>
                    <span className="w-1 h-1 rounded-full bg-slate-600" />
                    <span className="text-slate-300">2D / Dolby Atmos</span>
                  </div>

                  <p className="text-sm text-slate-400 line-clamp-3 leading-relaxed mb-6 font-normal">
                    {movie.description || "Qiziqarli voqealarga boy kino kartinasi. Eng yuqori sifatli ovoz va zalda tomosha qiling."}
                  </p>
                </div>

                {/* Booking Button */}
                <button
                  onClick={() => onSelectMovie(movie.id)}
                  className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-sm font-bold shadow-lg shadow-red-600/25 flex items-center justify-center gap-2 group-hover:shadow-red-600/40 transition-all cursor-pointer"
                >
                  <Ticket className="w-4 h-4" />
                  <span>Joy tanlash va band qilish</span>
                  <ChevronRight className="w-4 h-4 ml-1" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-12 flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => {
                setPage(p);
                document.getElementById('movies-section').scrollIntoView({ behavior: 'smooth' });
              }}
              className={`w-11 h-11 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                p === page
                  ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                  : 'bg-slate-900 border border-white/10 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}

    </section>
  );
}
