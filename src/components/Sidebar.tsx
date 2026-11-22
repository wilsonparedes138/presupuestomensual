import React from 'react';
import { LayoutDashboard, ArrowLeftRight, Wallet, PieChart, Users, LogOut, ChevronDown } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  return (
    <aside className="w-64 bg-slate-950 text-slate-300 flex flex-col justify-between border-r border-slate-800/80 min-h-screen select-none shrink-0 hidden lg:flex">
      <div>
        {/* Logo */}
        <div className="p-6 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-slate-950 font-black text-xl">
            $
          </div>
          <span className="text-xl font-bold tracking-tight text-white">Mi Presupuesto</span>
        </div>

        {/* User Profile Mini */}
        <div className="mx-4 mb-6 p-3 rounded-2xl bg-slate-900/80 border border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces"
              alt="Avatar"
              className="w-10 h-10 rounded-full object-cover border border-emerald-500/30"
            />
            <div className="overflow-hidden">
              <h4 className="text-sm font-bold text-white truncate">Wilson Paredes</h4>
              <p className="text-xs text-emerald-400 truncate">Disponible • Activo</p>
            </div>
          </div>
          <ChevronDown className="w-4 h-4 text-slate-400" />
        </div>

        {/* Navigation Menu */}
        <nav className="px-4 space-y-1.5">
          <button
            onClick={() => setActiveTab('Dashboard')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'Dashboard'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-600/20 font-semibold'
                : 'hover:bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab('Transaction')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'Transaction'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-600/20 font-semibold'
                : 'hover:bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <ArrowLeftRight className="w-5 h-5" />
            <span>Transacciones</span>
          </button>

          <button
            onClick={() => setActiveTab('Finances')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'Finances'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-600/20 font-semibold'
                : 'hover:bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <Wallet className="w-5 h-5" />
            <span>Finanzas</span>
          </button>

          <button
            onClick={() => setActiveTab('Forcast')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'Forcast'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-600/20 font-semibold'
                : 'hover:bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <PieChart className="w-5 h-5" />
            <span>Pronóstico</span>
          </button>
        </nav>
      </div>

      {/* Footer Sidebar Actions */}
      <div className="p-4 space-y-2 border-t border-slate-900">
        <button className="w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-900 text-slate-400 hover:text-white transition-colors">
          <Users className="w-5 h-5 text-emerald-400" />
          <span>Invitar a un amigo</span>
        </button>
        <button className="w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-rose-500/10 text-rose-400 transition-colors">
          <LogOut className="w-5 h-5" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </aside>
  );
};
