import React, { useState } from 'react';
import { formatCOP } from '../data/mockData';
import { Search, TrendingUp, TrendingDown, DollarSign, Calendar, Edit2, Check, AlertTriangle, ShieldCheck, Plus } from 'lucide-react';

interface DashboardBannerProps {
  totalBalance: number;
  totalIncome: number;
  totalExpenses: number;
  monthlyBudget: number;
  onUpdateBudget: (newBudget: number) => void;
  onOpenIncomeModal: () => void;
  onOpenExpenseModal: () => void;
}

export const DashboardBanner: React.FC<DashboardBannerProps> = ({
  totalBalance,
  totalIncome,
  totalExpenses,
  monthlyBudget,
  onUpdateBudget,
  onOpenIncomeModal,
  onOpenExpenseModal,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [budgetValue, setBudgetValue] = useState(monthlyBudget.toString());

  const availableBalance = monthlyBudget - totalExpenses;
  const isPositive = availableBalance >= 0;
  const spentPercentage = Math.min(Math.round((totalExpenses / (monthlyBudget || 1)) * 100), 100);

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(budgetValue);
    if (!isNaN(val) && val >= 0) {
      onUpdateBudget(val);
      setIsEditing(false);
    }
  };

  return (
    <div className="bg-slate-900 rounded-3xl p-6 lg:p-8 text-white shadow-2xl relative overflow-hidden border border-slate-800">
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#5B3DF5]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 relative z-10">
        <div>
          <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white">
            Dashboard Financiero
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Resumen general del mes en pesos colombianos (COP 🇨🇴)
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <div
            className={`flex items-center space-x-2 px-4 py-2 rounded-full text-xs font-bold border shadow-md transition-all ${
              isPositive
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                : 'bg-rose-500/20 text-rose-300 border-rose-500/30 animate-pulse'
            }`}
          >
            {isPositive ? <ShieldCheck className="w-4 h-4 text-emerald-400" /> : <AlertTriangle className="w-4 h-4 text-rose-400" />}
            <span>{isPositive ? 'Balance positivo' : 'Balance negativo'}</span>
          </div>
        </div>
      </div>

      {/* 3 Upper Summary Cards: Presupuesto Mensual, Total Gastado, Saldo Disponible */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 relative z-10 mb-8">
        {/* Card 1: Presupuesto Mensual (Editable) */}
        <div className="bg-slate-800/80 backdrop-blur-md border border-slate-700/80 p-5 rounded-2xl shadow-lg relative flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Presupuesto Mensual
            </span>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="text-[#5B3DF5] hover:underline flex items-center space-x-1 text-xs font-semibold bg-purple-500/10 px-2.5 py-1 rounded-lg border border-purple-500/20"
            >
              <Edit2 className="w-3 h-3" />
              <span>{isEditing ? 'Cancelar' : 'Editar'}</span>
            </button>
          </div>

          {isEditing ? (
            <form onSubmit={handleSaveBudget} className="flex items-center space-x-2 my-2">
              <input
                type="number"
                value={budgetValue}
                onChange={(e) => setBudgetValue(e.target.value)}
                className="w-full bg-slate-900 border border-[#5B3DF5] rounded-xl px-3 py-2 text-sm text-white font-bold focus:outline-none"
                placeholder="Nuevo presupuesto"
              />
              <button
                type="submit"
                className="bg-[#5B3DF5] hover:bg-[#4a2fe0] text-white p-2 rounded-xl font-bold shrink-0 shadow-md"
              >
                <Check className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <div className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {formatCOP(monthlyBudget)}
            </div>
          )}

          <div className="mt-3 text-xs text-slate-400 flex items-center justify-between pt-3 border-t border-slate-700/50">
            <span>Asignado para el mes</span>
            <span className="font-semibold text-emerald-400">100% activo</span>
          </div>
        </div>

        {/* Card 2: Total Gastado */}
        <div className="bg-slate-800/80 backdrop-blur-md border border-slate-700/80 p-5 rounded-2xl shadow-lg relative flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Total Gastado
            </span>
            <span className="p-2 bg-rose-500/10 text-rose-400 rounded-xl">
              <TrendingDown className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-rose-400 tracking-tight">
            {formatCOP(totalExpenses)}
          </div>
          <div className="mt-3 text-xs text-slate-400 flex items-center justify-between pt-3 border-t border-slate-700/50">
            <span>Porcentaje utilizado</span>
            <span className="font-bold text-rose-400">{spentPercentage}% del total</span>
          </div>
        </div>

        {/* Card 3: Saldo Disponible */}
        <div className={`backdrop-blur-md border p-5 rounded-2xl shadow-lg relative flex flex-col justify-between ${
          isPositive ? 'bg-slate-800/80 border-slate-700/80' : 'bg-rose-950/40 border-rose-800/80'
        }`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Saldo Disponible
            </span>
            <span className={`p-2 rounded-xl ${isPositive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
              <DollarSign className="w-4 h-4" />
            </span>
          </div>
          <div className={`text-2xl sm:text-3xl font-black tracking-tight ${isPositive ? 'text-white' : 'text-rose-400'}`}>
            {formatCOP(availableBalance)}
          </div>
          <div className="mt-3 text-xs text-slate-400 flex items-center justify-between pt-3 border-t border-slate-700/50">
            <span>Restante para gastar</span>
            <span className={`font-bold ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
              {100 - spentPercentage}% libre
            </span>
          </div>
        </div>
      </div>

      {/* 24-32px spacing (mt-8 = 32px) and Centered "Acciones rápidas" Container */}
      <div className="mt-8 pt-6 border-t border-slate-800/80 flex flex-col items-center relative z-10">
        <span className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">
          Acciones rápidas
        </span>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-xl">
          {/* Registrar ingreso button (Green / Emerald) */}
          <button
            onClick={onOpenIncomeModal}
            className="w-full sm:flex-1 h-12 bg-emerald-600 hover:bg-emerald-500 text-white px-6 rounded-2xl text-sm font-bold shadow-lg shadow-emerald-600/25 transition-all flex items-center justify-center space-x-2.5 hover:scale-[1.02] cursor-pointer"
          >
            <TrendingUp className="w-4 h-4" />
            <span>Registrar ingreso</span>
          </button>

          {/* Registrar gasto button (Purple #5B3DF5) */}
          <button
            onClick={onOpenExpenseModal}
            className="w-full sm:flex-1 h-12 bg-[#5B3DF5] hover:bg-[#4a2fe0] text-white px-6 rounded-2xl text-sm font-bold shadow-lg shadow-[#5B3DF5]/30 transition-all flex items-center justify-center space-x-2.5 hover:scale-[1.02] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Registrar gasto</span>
          </button>
        </div>
      </div>
    </div>
  );
};
