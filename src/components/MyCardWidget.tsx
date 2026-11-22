import React from 'react';
import { MoreHorizontal } from 'lucide-react';

export const MyCardWidget: React.FC = () => {
  return (
    <div className="bg-white rounded-3xl p-6 lg:p-8 shadow-xl border border-slate-100 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-slate-900">Mis Tarjetas</h3>
        <button className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 transition-colors">
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-4">
        {/* Gold Premium Card */}
        <div className="bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-400 rounded-2xl p-5 text-slate-950 shadow-lg relative overflow-hidden group hover:scale-[1.01] transition-transform">
          <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white/20 rounded-full blur-xl pointer-events-none" />
          <div className="flex justify-between items-start mb-6">
            <div>
              <span className="text-xs font-black uppercase tracking-wider bg-slate-950/10 px-2 py-0.5 rounded">
                Premium
              </span>
            </div>
            <div className="font-mono text-xs font-bold tracking-widest text-slate-900">
              VISA
            </div>
          </div>

          <div className="font-mono text-sm sm:text-base font-semibold tracking-wider text-slate-900 mb-4">
            •••• •••• •••• 3737
          </div>

          <div className="flex justify-between items-end text-xs">
            <div>
              <span className="text-[10px] text-slate-800 uppercase block font-medium">Titular</span>
              <span className="font-bold text-slate-950 text-sm">Wilson Paredes</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-800 uppercase block font-medium">Expira</span>
              <span className="font-bold text-slate-950">07/25</span>
            </div>
          </div>
        </div>

        {/* Blue Mastercard Card */}
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden group hover:scale-[1.01] transition-transform">
          <div className="flex justify-between items-start mb-6">
            <div>
              <span className="text-xs font-bold tracking-wide">
                Mastercard
              </span>
            </div>
            <div className="flex -space-x-2">
              <div className="w-5 h-5 rounded-full bg-red-500/80" />
              <div className="w-5 h-5 rounded-full bg-amber-500/80" />
            </div>
          </div>

          <div className="font-mono text-sm sm:text-base font-semibold tracking-wider text-white mb-4">
            •••• •••• •••• 9644
          </div>

          <div className="flex justify-between items-end text-xs">
            <div>
              <span className="text-[10px] text-slate-300 uppercase block font-medium">Titular</span>
              <span className="font-bold text-white text-sm">Wilson Paredes</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-300 uppercase block font-medium">Expira</span>
              <span className="font-bold text-white">07/26</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
