import React, { useState } from 'react';
import { formatCOP } from '../data/mockData';
import { BarChart3, Calendar, TrendingUp } from 'lucide-react';

interface DailyActivityItem {
  day: string;
  dateStr: string;
  amount: number;
}

interface DailyActivityChartProps {
  transactions: { date: string; amount: number; type: string }[];
}

export const DailyActivityChart: React.FC<DailyActivityChartProps> = ({ transactions }) => {
  // Generate daily activity data for November 2026 based on real transactions or mock daily distribution
  const dailyData: DailyActivityItem[] = [
    { day: '01', dateStr: '01 Nov 2026', amount: 45000 },
    { day: '02', dateStr: '02 Nov 2026', amount: 120000 },
    { day: '03', dateStr: '03 Nov 2026', amount: 35000 },
    { day: '04', dateStr: '04 Nov 2026', amount: 85000 },
    { day: '05', dateStr: '05 Nov 2026', amount: 95000 },
    { day: '06', dateStr: '06 Nov 2026', amount: 42000 },
    { day: '07', dateStr: '07 Nov 2026', amount: 150000 },
    { day: '08', dateStr: '08 Nov 2026', amount: 210000 },
    { day: '09', dateStr: '09 Nov 2026', amount: 88000 },
    { day: '10', dateStr: '10 Nov 2026', amount: 54000 },
    { day: '11', dateStr: '11 Nov 2026', amount: 65000 },
    { day: '12', dateStr: '12 Nov 2026', amount: 95000 },
    { day: '13', dateStr: '13 Nov 2026', amount: 112000 },
    { day: '14', dateStr: '14 Nov 2026', amount: 320000 },
    { day: '15', dateStr: '15 Nov 2026', amount: 190000 },
    { day: '16', dateStr: '16 Nov 2026', amount: 65000 },
    { day: '17', dateStr: '17 Nov 2026', amount: 48000 },
    { day: '18', dateStr: '18 Nov 2026', amount: 92000 },
    { day: '19', dateStr: '19 Nov 2026', amount: 145000 },
    { day: '20', dateStr: '20 Nov 2026', amount: 320000 },
    { day: '21', dateStr: '21 Nov 2026', amount: 82000 },
  ];

  const [activeBar, setActiveBar] = useState<DailyActivityItem | null>(dailyData[dailyData.length - 1]);
  const maxAmount = Math.max(...dailyData.map((d) => d.amount), 100000);
  const totalSum = dailyData.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="bg-slate-900 text-white rounded-3xl p-6 lg:p-8 shadow-xl border border-slate-800">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center space-x-2 text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <BarChart3 className="w-4 h-4 text-emerald-400" />
            <span>Actividad Diaria del Mes</span>
          </div>
          <h3 className="text-xl font-bold text-white mt-1">Comportamiento de Gastos Diarios</h3>
        </div>

        <div className="bg-slate-800/80 border border-slate-700/80 px-4 py-2 rounded-2xl text-right">
          <span className="text-xs text-slate-400 block">Total acumulado en el mes</span>
          <span className="text-sm font-black text-emerald-400">{formatCOP(totalSum)}</span>
        </div>
      </div>

      {/* Hover Info Banner */}
      {activeBar && (
        <div className="mb-6 bg-slate-800/90 border border-slate-700/80 p-4 rounded-2xl flex items-center justify-between shadow-md">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-sm border border-emerald-500/30">
              {activeBar.day}
            </div>
            <div>
              <span className="text-xs text-slate-400 flex items-center">
                <Calendar className="w-3.5 h-3.5 mr-1 text-emerald-400" />
                Fecha: <strong className="text-white ml-1">{activeBar.dateStr}</strong>
              </span>
              <span className="text-xs text-slate-300">Gasto registrado en la jornada</span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-xs text-emerald-400 uppercase tracking-wider block font-medium">Monto</span>
            <span className="text-lg font-black text-white">{formatCOP(activeBar.amount)}</span>
          </div>
        </div>
      )}

      {/* Bars Chart with visible X-axis labels */}
      <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 sm:p-6">
        <div className="h-60 sm:h-64 flex items-end justify-between gap-1.5 sm:gap-2.5 overflow-x-auto pb-2 pt-8">
          {dailyData.map((item) => {
            const heightPercent = Math.max((item.amount / maxAmount) * 100, 10);
            const isActive = activeBar?.day === item.day;

            return (
              <div
                key={item.day}
                onMouseEnter={() => setActiveBar(item)}
                onClick={() => setActiveBar(item)}
                className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer min-w-[28px]"
              >
                {/* Tooltip on hover */}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -translate-y-20 bg-slate-800 text-white text-[11px] py-1.5 px-3 rounded-xl pointer-events-none z-20 whitespace-nowrap shadow-xl border border-slate-700">
                  <div className="font-bold text-emerald-400">{item.dateStr}</div>
                  <div>Monto: {formatCOP(item.amount)}</div>
                </div>

                {/* Bar */}
                <div
                  className={`w-full rounded-t-lg transition-all duration-300 relative ${
                    isActive
                      ? 'bg-emerald-500 shadow-lg shadow-emerald-500/40 ring-2 ring-emerald-400 scale-y-105'
                      : 'bg-emerald-600/70 hover:bg-emerald-500 group-hover:scale-y-102'
                  }`}
                  style={{ height: `${heightPercent}%` }}
                />

                {/* Visible X-Axis Label */}
                <span
                  className={`text-[10px] sm:text-xs mt-3 font-bold transition-colors ${
                    isActive ? 'text-emerald-400 underline' : 'text-slate-400 group-hover:text-white'
                  }`}
                >
                  {item.day}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400 mt-4 pt-3 border-t border-slate-800/80 font-medium">
          <span>01 Nov (Inicio mes)</span>
          <span className="text-emerald-400">Pasa el cursor o haz clic sobre cada barra para ver fecha y monto</span>
          <span>21 Nov (Actual)</span>
        </div>
      </div>
    </div>
  );
};
