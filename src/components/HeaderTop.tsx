import React from 'react';
import { ShieldCheck, Bell, LogOut, User } from 'lucide-react';
import { UserAccount } from '../utils/authStorage';

interface HeaderTopProps {
  currentUser: UserAccount | null;
  onLogout: () => void;
}

export const HeaderTop: React.FC<HeaderTopProps> = ({ currentUser, onLogout }) => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm text-white">
      <div className="flex items-center space-x-3 w-full sm:w-auto">
        <div className="flex sm:hidden items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-[#5B3DF5] text-white font-bold flex items-center justify-center">
            $
          </div>
          <span className="font-bold text-white">Mi Presupuesto</span>
        </div>
        <div className="hidden sm:block">
          <span className="text-xs text-slate-400 font-medium">Panel de control financiero</span>
          <h2 className="text-lg font-bold text-white">Pesos Colombianos (COP 🇨🇴)</h2>
        </div>
      </div>

      <div className="flex items-center space-x-4 w-full sm:w-auto justify-end">
        {currentUser && (
          <div className="flex items-center space-x-3 pr-4 border-r border-slate-800">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-[#5B3DF5] flex items-center justify-center font-bold text-white text-sm shadow-md">
              {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">{currentUser.name}</h4>
              <p className="text-xs text-slate-400 truncate max-w-[140px]">{currentUser.email}</p>
            </div>
          </div>
        )}

        <button className="w-10 h-10 rounded-full border border-slate-800 flex items-center justify-center text-slate-400 hover:bg-slate-800 transition-colors">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
        </button>

        <button className="w-10 h-10 rounded-full border border-slate-800 flex items-center justify-center text-slate-400 hover:bg-slate-800 transition-colors relative">
          <Bell className="w-5 h-5 text-slate-300" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald-500"></span>
        </button>

        <button
          onClick={onLogout}
          className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer"
          title="Cerrar sesión"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Salir</span>
        </button>
      </div>
    </header>
  );
};
