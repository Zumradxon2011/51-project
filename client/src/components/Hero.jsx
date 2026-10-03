import React from 'react';
import { Play, Sparkles, ShieldCheck, Zap, Armchair } from 'lucide-react';

export default function Hero({ onQuickBook }) {
  return (
    <section className="relative overflow-hidden pt-12 pb-16 md:pt-20 md:pb-24">
      {/* Background Lighting Meshes */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-red-600/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-[400px] h-[300px] bg-amber-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        
        {/* Premiere Badge */}
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-slate-900/90 border border-amber-500/30 text-amber-300 text-xs font-semibold mb-6 shadow-lg shadow-amber-500/10 backdrop-blur-md">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
          <span>Hozir kinoteatrlarda premyeralar</span>
        </div>

        {/* Heading */}
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-[1.15] mb-6">
          Eng sara filmlarga <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-amber-400 via-rose-500 to-red-500 bg-clip-text text-transparent">
            eng qulay joylarni
          </span>{' '}
          band qiling
        </h1>

        {/* Subtitle */}
        <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-300 font-normal leading-relaxed mb-10">
          Navbatda kutmasdan, interaktiv kinozal xaritasi orqali o'zingizga yoqqan qator va o'rindiqni onlayn tanlang va chiptangizni bir zumda oling.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <a
            href="#movies-section"
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-base shadow-xl shadow-red-600/30 flex items-center justify-center gap-2.5 transition-all hover:scale-[1.02] cursor-pointer"
          >
            <Play className="w-5 h-5 fill-white" />
            <span>Seanslarni ko'rish</span>
          </a>

          <button
            onClick={onQuickBook}
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-white/15 font-bold text-base shadow-lg backdrop-blur-md flex items-center justify-center gap-2.5 transition-all hover:scale-[1.02] cursor-pointer"
          >
            <Sparkles className="w-5 h-5 text-amber-400" />
            <span>Tezkor band qilish</span>
          </button>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-left">
          
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-white/10 backdrop-blur-xl shadow-xl hover:border-white/20 transition-all">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-3">
              <Armchair className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white mb-1">Jonli Zal Xaritasi</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Har bir seans uchun bo'sh va band o'rindiqlarni real vaqt rejimida qulay ko'ring.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/60 border border-white/10 backdrop-blur-xl shadow-xl hover:border-white/20 transition-all">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 mb-3">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white mb-1">Bir zumda band qilish</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              O'zingizga yoqqan joyni tanlang va birgina bosish orqali band qiling.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/60 border border-white/10 backdrop-blur-xl shadow-xl hover:border-white/20 transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-3">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white mb-1">Xavfsiz JWT Boshqaruv</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Shaxsiy chiptalar kabineti orqali o'z buyurtmalaringizni nazorat qiling va bekor qiling.
            </p>
          </div>

        </div>

      </div>
    </section>
  );
}
