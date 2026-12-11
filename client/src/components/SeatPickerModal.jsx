import React, { useState, useEffect, useEffectEvent } from 'react';
import { X, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/useAuth';

export default function SeatPickerModal({ movieId, onClose }) {
  const { user, openAuth, showToast, fetchMyBookings } = useAuth();
  const [movie, setMovie] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [sessionSeats, setSessionSeats] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]); // [{ row, seat }]
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);

  // onClose is a new arrow function on every parent render; as an effect
  // event it is not a dependency, so the movie is not re-fetched each time.
  const handleMovieLoadError = useEffectEvent(() => {
    showToast("Film ma'lumotlarini yuklab bo'lmadi", 'error');
    onClose();
  });

  useEffect(() => {
    if (!movieId) return;
    const fetchMovieData = async () => {
      setLoading(true);
      try {
        const data = await api.getMovieById(movieId);
        setMovie(data);
        const sessList = data.sessions || [];
        setSessions(sessList);
        if (sessList.length > 0) {
          setActiveSessionId(sessList[0].id);
        }
      } catch {
        handleMovieLoadError();
      } finally {
        setLoading(false);
      }
    };
    fetchMovieData();
  }, [movieId]);

  // Load seats when active session changes
  useEffect(() => {
    if (!activeSessionId) return;
    const fetchSeats = async () => {
      setSelectedSeats([]);
      try {
        const data = await api.getSessionSeats(activeSessionId);
        setSessionSeats(data);
      } catch {
        showToast("Zal o'rindiqlarini yuklab bo'lmadi", 'error');
      }
    };
    fetchSeats();
  }, [activeSessionId, showToast]);

  const toggleSeat = (row, seat, isTaken) => {
    if (isTaken) {
      showToast("Bu joy allaqachon boshqa tomoshabin tomonidan band qilingan!", 'error');
      return;
    }

    const exists = selectedSeats.some((s) => s.row === row && s.seat === seat);

    if (exists) {
      setSelectedSeats((prev) => prev.filter((s) => !(s.row === row && s.seat === seat)));
    } else {
      if (selectedSeats.length >= 4) {
        showToast("Bitta seans uchun ko'pi bilan 4 ta joy band qila olasiz!", 'error');
        return;
      }
      setSelectedSeats((prev) => [...prev, { row, seat }]);
    }
  };

  const handleConfirmBooking = async () => {
    if (!user) {
      showToast("Chipta band qilish uchun avval hisobingizga kiring", 'info');
      openAuth('login');
      return;
    }

    if (selectedSeats.length === 0) return;

    setBookingLoading(true);
    let successCount = 0;
    let lastError = null;

    for (const seatObj of selectedSeats) {
      try {
        await api.createBooking(activeSessionId, seatObj.row, seatObj.seat);
        successCount++;
      } catch (err) {
        lastError = err.message || "Band qilishda xatolik";
      }
    }

    setBookingLoading(false);

    if (successCount > 0) {
      showToast(`Muvaffaqiyatli! ${successCount} ta joy band qilindi 🎉`, 'success');
      await fetchMyBookings();
      setSelectedSeats([]);
      // Reload session seats to reflect new bookings
      const updatedSeats = await api.getSessionSeats(activeSessionId);
      setSessionSeats(updatedSeats);
    }

    if (lastError && successCount === 0) {
      showToast(lastError, 'error');
    } else if (lastError && successCount > 0) {
      showToast(`Ba'zi joylar band qilinmadi: ${lastError}`, 'info');
    }
  };

  if (!movieId) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-xl animate-in fade-in duration-200">
      <div 
        className="w-full max-w-4xl max-h-[92vh] flex flex-col bg-slate-900 border border-white/10 rounded-3xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-red-600/20 border border-red-500/30 text-red-400 text-[11px] font-bold uppercase tracking-wider">
                {movie?.genre || 'Cinema'}
              </span>
              <span className="text-xs text-slate-400">⏱️ {movie?.duration} daqiqa</span>
            </div>
            <h2 className="text-2xl font-black text-white">{movie?.title}</h2>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 flex flex-col items-center">
          
          {/* Session Switcher Chips */}
          <div className="w-full mb-8 flex flex-col sm:flex-row items-center gap-3 p-3 rounded-2xl bg-slate-950/60 border border-white/5">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 shrink-0">
              Seansni tanlang:
            </span>
            <div className="flex flex-wrap gap-2 w-full">
              {sessions.map((sess) => {
                const timeStr = sess.time 
                  ? new Date(sess.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
                  : '18:00';
                const isActive = sess.id === activeSessionId;

                return (
                  <button
                    key={sess.id}
                    onClick={() => setActiveSessionId(sess.id)}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
                      isActive
                        ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                        : 'bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span>🕒 {timeStr}</span>
                    <span className="opacity-70">· Zal {sess.hall}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cinema Screen Projection */}
          <div className="w-full max-w-lg mb-8 flex flex-col items-center select-none">
            <div className="w-full h-2.5 rounded-t-full bg-gradient-to-r from-transparent via-amber-200 to-transparent shadow-[0_0_25px_rgba(251,191,36,0.6)]" />
            <div 
              className="w-[90%] h-8 bg-gradient-to-b from-amber-400/10 to-transparent" 
              style={{ clipPath: 'polygon(5% 0%, 95% 0%, 100% 100%, 0% 100%)' }}
            />
            <span className="text-[11px] font-black uppercase tracking-[0.25em] text-slate-500 mt-1">
              EKRAN MARKAZI
            </span>
          </div>

          {/* Seats Hall Grid */}
          {loading || !sessionSeats ? (
            <div className="py-16 text-center">
              <div className="w-10 h-10 border-3 border-white/10 border-t-amber-400 rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm text-slate-400">Zal yuklanmoqda...</p>
            </div>
          ) : (
            <div className="w-full overflow-x-auto flex justify-center py-4 mb-4">
              <div className="inline-flex flex-col gap-2.5 select-none">
                {Array.from({ length: sessionSeats.rows }, (_, rIdx) => {
                  const rowNum = rIdx + 1;
                  return (
                    <div key={rowNum} className="flex items-center gap-2 sm:gap-3">
                      <span className="w-5 text-right text-xs font-bold text-slate-500">
                        {rowNum}
                      </span>

                      <div className="flex gap-1.5 sm:gap-2">
                        {Array.from({ length: sessionSeats.seatsPerRow }, (_, sIdx) => {
                          const seatNum = sIdx + 1;
                          const seatObj = sessionSeats.seats?.find(
                            (s) => s.row === rowNum && s.seat === seatNum
                          );
                          const isTaken = seatObj ? seatObj.taken : false;
                          const isSelected = selectedSeats.some(
                            (s) => s.row === rowNum && s.seat === seatNum
                          );

                          return (
                            <button
                              key={seatNum}
                              disabled={isTaken}
                              onClick={() => toggleSeat(rowNum, seatNum, isTaken)}
                              title={`Qator: ${rowNum}, Joy: ${seatNum} (${isTaken ? 'Band' : 'Bo\'sh'})`}
                              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg text-xs font-bold flex items-center justify-center transition-all cursor-pointer ${
                                isTaken
                                  ? 'bg-red-500/10 border border-red-500/30 text-red-400/50 cursor-not-allowed'
                                  : isSelected
                                  ? 'bg-amber-400 text-slate-950 font-black border border-amber-300 shadow-lg shadow-amber-400/40 scale-105 seat-pop'
                                  : 'bg-slate-800/80 border border-slate-700/80 text-slate-300 hover:bg-slate-700 hover:border-slate-500 hover:text-white'
                              }`}
                            >
                              {isTaken ? '✕' : seatNum}
                            </button>
                          );
                        })}
                      </div>

                      <span className="w-5 text-left text-xs font-bold text-slate-500">
                        {rowNum}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Seat Status Legend */}
          <div className="flex flex-wrap items-center justify-center gap-6 py-3 px-5 rounded-2xl bg-slate-950/40 border border-white/5 my-4">
            <div className="flex items-center gap-2 text-xs text-slate-300 font-medium">
              <span className="w-4 h-4 rounded-md bg-slate-800 border border-slate-700" />
              <span>Bo'sh joy</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-300 font-medium">
              <span className="w-4 h-4 rounded-md bg-amber-400 border border-amber-300 shadow-sm" />
              <span>Siz tanlagan joy</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-300 font-medium">
              <span className="w-4 h-4 rounded-md bg-red-500/20 border border-red-500/40 text-red-400 text-[10px] flex items-center justify-center font-bold">
                ✕
              </span>
              <span>Band qilingan</span>
            </div>
          </div>

        </div>

        {/* Modal Footer / Action Summary */}
        <div className="px-6 py-4 border-t border-white/10 bg-slate-950/70 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <div className="text-xs text-slate-400 font-semibold mb-0.5">
              Tanlangan joylar:
            </div>
            {selectedSeats.length === 0 ? (
              <span className="text-sm text-slate-500 italic">Hech narsa tanlanmadi</span>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-amber-400">
                  {selectedSeats.length} ta joy ({selectedSeats.map((s) => `Q${s.row}:J${s.seat}`).join(', ')})
                </span>
                <span className="text-xs text-slate-400 font-normal">
                  (Maksimal 4 ta)
                </span>
              </div>
            )}
          </div>

          <button
            disabled={selectedSeats.length === 0 || bookingLoading}
            onClick={handleConfirmBooking}
            className="w-full sm:w-auto px-7 py-3 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-sm shadow-xl shadow-red-600/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            {bookingLoading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>Band qilishni tasdiqlash</span>
          </button>
        </div>

      </div>
    </div>
  );
}
