import React from 'react';
import { TrendingUp, Info } from 'lucide-react';

export const OverviewChartSection: React.FC = () => {
  return (
    <div className="bg-slate-900 text-white rounded-3xl p-6 lg:p-8 shadow-xl border border-slate-800 flex flex-col justify-between">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center space-x-2 text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span>Visión General</span>
            <Info className="w-3.5 h-3.5 text-slate-500" />
          </div>
          <div className="flex items-baseline space-x-3 mt-1">
            <span className="text-2xl sm:text-3xl font-black text-white">$37,432.77</span>
            <span className="text-xs font-bold text-emerald-400 bg-emerald-500/15 px-2.5 py-1 rounded-full flex items-center">
              <TrendingUp className="w-3 h-3 mr-1" /> +11.5%
            </span>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center space-x-6 text-xs font-medium">
          <div className="flex items-center space-x-2">
            <span className="w-3 h-3 rounded-full bg-emerald-400 inline-block shadow-sm shadow-emerald-400/50"></span>
            <span className="text-slate-300">Ingresos</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-3 h-3 rounded-full bg-amber-400 inline-block shadow-sm shadow-amber-400/50"></span>
            <span className="text-slate-300">Gastos</span>
          </div>
        </div>
      </div>

      {/* SVG Wave / Line Chart Container */}
      <div className="relative pt-6 pb-2">
        {/* Floating tooltip mockup */}
        <div className="absolute left-[56%] top-2 bg-slate-800 text-white text-xs px-3 py-1.5 rounded-xl shadow-xl border border-slate-700 flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          <span className="font-bold text-emerald-400">$1,780</span>
        </div>

        <div className="h-48 sm:h-56 w-full relative flex items-end">
          {/* Background grid lines */}
          <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
            <div className="border-b border-slate-700 w-full text-[10px] text-slate-400">$2000</div>
            <div className="border-b border-slate-700 w-full text-[10px] text-slate-400">$1000</div>
            <div className="border-b border-slate-700 w-full text-[10px] text-slate-400">$0</div>
          </div>

          {/* SVG Wave Lines */}
          <svg className="w-full h-full overflow-visible" viewBox="0 0 700 200" preserveAspectRatio="none">
            {/* Income Wave */}
            <path
              d="M 0 130 Q 100 110, 200 150 T 400 90 T 600 110 T 700 160"
              fill="none"
              stroke="#10b981"
              strokeWidth="3.5"
              strokeLinecap="round"
            />

            {/* Expenses Wave */}
            <path
              d="M 0 150 Q 100 140, 200 170 T 400 110 T 600 130 T 700 170"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="3.5"
              strokeLinecap="round"
            />

            {/* Active point circle */}
            <circle cx="400" cy="90" r="6" fill="#10b981" stroke="#ffffff" strokeWidth="3" />
          </svg>
        </div>

        {/* X Axis labels */}
        <div className="flex justify-between text-xs text-slate-400 font-medium pt-3 border-t border-slate-800">
          <span>Lun</span>
          <span>Mar</span>
          <span>Mié</span>
          <span>Jue</span>
          <span>Vie</span>
          <span>Sáb</span>
          <span>Dom</span>
        </div>
      </div>
    </div>
  );
};
