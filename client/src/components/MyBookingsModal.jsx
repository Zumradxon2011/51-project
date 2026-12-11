import React, { useState, useEffect } from 'react';
import { X, Ticket, Calendar, Trash2 } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { api } from '../services/api';

// Chrome ships no Uzbek month names (toLocaleString('uz-UZ') gives "M10"),
// so format "2026-10-04T15:00" as "4-okt, 15:00" by hand.
const UZ_MONTHS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];
function formatSessionTime(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${d.getDate()}-${UZ_MONTHS[d.getMonth()]}, ${hh}:${mm}`;
}

export default function MyBookingsModal({ isOpen, onClose }) {
  const { myBookings, fetchMyBookings, showToast } = useAuth();
  const [sessionsMap, setSessionsMap] = useState({});
  // Spinner only until the first load finishes; later opens refresh quietly
  // in the background instead of hiding the list (it used to flicker away).
  const [loaded, setLoaded] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    if (!isOpen) return;

    const loadData = async () => {
      try {
        await fetchMyBookings();
        const allSessions = await api.getAllSessions();
        const map = {};
        allSessions.forEach((s) => {
          map[s.id] = s;
        });
        setSessionsMap(map);
      } catch (err) {
        console.error("Chiptalar ma'lumotlarini yuklashda xatolik:", err);
      } finally {
        setLoaded(true);
      }
    };

    loadData();
  }, [isOpen, fetchMyBookings]);

  const handleCancel = async (bookingId) => {
    if (!window.confirm("Haqiqatan ham ushbu chiptani bekor qilmoqchimisiz?")) {
      return;
    }

    setCancellingId(bookingId);
    try {
      await api.cancelBooking(bookingId);
      showToast("Band qilish muvaffaqiyatli bekor qilindi", 'success');
      await fetchMyBookings();
    } catch (err) {
      showToast(err.message || "Bekor qilishda xatolik", 'error');
    } finally {
      setCancellingId(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-xl animate-in fade-in duration-200">
      <div 
        className="w-full max-w-2xl max-h-[85vh] flex flex-col bg-slate-900 border border-white/10 rounded-3xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Ticket className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white">Mening chiptalarim</h2>
              <p className="text-xs text-slate-400">Siz band qilgan barcha kinoteatr o'rindiqlari</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {!loaded ? (
            <div className="py-20 text-center">
              <div className="w-10 h-10 border-3 border-white/10 border-t-amber-400 rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm text-slate-400">Chiptalar yuklanmoqda...</p>
            </div>
          ) : myBookings.length === 0 ? (
            <div className="py-16 text-center bg-slate-950/40 rounded-2xl border border-white/5">
              <Ticket className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <h3 className="text-base font-bold text-white mb-1">Chiptalaringiz yo'q</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Siz hali biron seansga joy band qilmadingiz. Filmlar ro'yxatidan o'zingizga yoqqan kino seansini tanlang!
              </p>
            </div>
          ) : (
            myBookings.map((b) => {
              const session = sessionsMap[b.sessionId] || {};
              const movieTitle = session.movie ? session.movie.title : `Seans #${b.sessionId}`;
              const hall = session.hall ? `Zal ${session.hall}` : 'Asosiy zal';
              const time = session.time ? formatSessionTime(session.time) : 'Bugun';

              return (
                <div
                  key={b.id}
                  className="flex flex-col sm:flex-row items-stretch rounded-2xl bg-slate-950/60 border border-white/10 overflow-hidden hover:border-white/20 transition-all shadow-md group"
                >
                  {/* Left stub: Details */}
                  <div className="flex-1 p-5 flex flex-col justify-center">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[11px] font-bold">
                        {hall}
                      </span>
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        <span>{time}</span>
                      </span>
                    </div>

                    <h4 className="text-lg font-black text-white group-hover:text-amber-400 transition-colors mb-3">
                      {movieTitle}
                    </h4>

                    <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-white/5 border border-white/5 w-fit">
                      <span className="text-xs font-semibold text-slate-300">
                        Qator: <strong className="text-amber-400 text-sm">{b.row}</strong>
                      </span>
                      <span className="w-1 h-1 rounded-full bg-slate-600" />
                      <span className="text-xs font-semibold text-slate-300">
                        O'rindiq: <strong className="text-amber-400 text-sm">{b.seat}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Cut line divider */}
                  <div className="relative hidden sm:flex items-center justify-center w-8">
                    <div className="absolute -top-3 w-6 h-6 rounded-full bg-slate-900 border-b border-white/10" />
                    <div className="h-4/5 border-l border-dashed border-white/15" />
                    <div className="absolute -bottom-3 w-6 h-6 rounded-full bg-slate-900 border-t border-white/10" />
                  </div>

                  {/* Right stub: Code & Cancel */}
                  <div className="p-4 sm:w-44 bg-white/[0.02] border-t sm:border-t-0 sm:border-l border-white/5 flex sm:flex-col items-center justify-between sm:justify-center gap-3">
                    <span className="text-[11px] font-mono tracking-wider text-slate-500 font-semibold">
                      #TICK-{String(b.id).padStart(4, '0')}
                    </span>

                    <button
                      disabled={cancellingId === b.id}
                      onClick={() => handleCancel(b.id)}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {cancellingId === b.id ? (
                        <div className="w-3.5 h-3.5 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                      <span>Bekor qilish</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

      </div>
    </div>
  );
}
