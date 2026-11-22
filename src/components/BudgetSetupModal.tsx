import React, { useState } from 'react';
import { DollarSign, Sparkles, ArrowRight } from 'lucide-react';
import { formatCOP } from '../data/mockData';

interface BudgetSetupModalProps {
  userName: string;
  onComplete: (budget: number) => void;
}

export const BudgetSetupModal: React.FC<BudgetSetupModalProps> = ({ userName, onComplete }) => {
  const [amount, setAmount] = useState('3500000');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(amount);
    if (!isNaN(val) && val > 0) {
      onComplete(val);
    }
  };

  const numericVal = amount ? parseFloat(amount) : 0;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-8 shadow-2xl text-white relative animate-in fade-in zoom-in duration-300">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-purple-500/20 text-[#5B3DF5] flex items-center justify-center mx-auto mb-4 border border-purple-500/30">
            <Sparkles className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-black text-white">¡Bienvenido, {userName}!</h2>
          <p className="text-xs text-slate-400 mt-1.5">
            Como es tu primera vez aquí, necesitamos configurar tu presupuesto mensual para empezar a gestionar tus finanzas en pesos colombianos (COP).
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-2">
              ¿Cuál es tu presupuesto mensual? (COP)
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="number"
                placeholder="Ej. 3500000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-10 pr-4 py-3.5 text-base text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#5B3DF5] font-bold"
                required
              />
            </div>
            {numericVal > 0 && (
              <span className="text-xs text-emerald-400 mt-2 block font-medium">
                Presupuesto configurado: {formatCOP(numericVal)}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="w-full bg-[#5B3DF5] hover:bg-[#4a2fe0] text-white py-3.5 rounded-2xl text-sm font-bold shadow-lg shadow-[#5B3DF5]/30 transition-all flex items-center justify-center space-x-2 cursor-pointer"
          >
            <span>Continuar al Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
