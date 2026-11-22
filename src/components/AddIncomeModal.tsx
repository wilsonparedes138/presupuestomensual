import React, { useState } from 'react';
import { X, CheckCircle2, AlertCircle, DollarSign, Tag, Calendar, FileText, CreditCard } from 'lucide-react';
import { TransactionItem, formatCOP } from '../data/mockData';

interface AddIncomeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (income: Omit<TransactionItem, 'id'>) => void;
}

export const AddIncomeModal: React.FC<AddIncomeModalProps> = ({ isOpen, onClose, onSave }) => {
  const [description, setDescription] = useState('');
  const [rawAmount, setRawAmount] = useState('');
  const [category, setCategory] = useState('Salario');
  const [date, setDate] = useState('21/11/26');
  const [paymentMethod, setPaymentMethod] = useState('Nequi');
  const [observations, setObservations] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState(false);

  if (!isOpen) return null;

  // Format currency as user types
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    setRawAmount(value);
  };

  const numericAmount = rawAmount ? parseFloat(rawAmount) : 0;
  const formattedPreview = numericAmount > 0 ? formatCOP(numericAmount) : '$0 COP';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!description.trim()) {
      setError('Por favor ingresa una descripción para el ingreso.');
      return;
    }
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setError('El valor del ingreso debe ser mayor a cero.');
      return;
    }

    const newIncome: Omit<TransactionItem, 'id'> = {
      name: description.trim(),
      amount: numericAmount,
      date: date || '21/11/26',
      type: 'Income',
      status: 'Paid',
      category,
      notes: observations.trim() || 'Ingreso registrado correctamente',
      paymentMethod,
    };

    setSuccessMsg(true);
    setTimeout(() => {
      onSave(newIncome);
      setSuccessMsg(false);
      setDescription('');
      setRawAmount('');
      setObservations('');
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl text-white relative animate-in fade-in zoom-in duration-200">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 flex items-center justify-center transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6">
          <span className="text-xs font-bold uppercase tracking-wider text-purple-400 bg-purple-500/15 px-3 py-1 rounded-full border border-purple-500/30">
            Nuevo Ingreso
          </span>
          <h3 className="text-2xl font-black text-white mt-2">Registrar Nuevo Ingreso</h3>
          <p className="text-xs text-slate-400 mt-1">
            Registra cualquier dinero recibido en el mes para actualizar automáticamente tu presupuesto.
          </p>
        </div>

        {successMsg ? (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
            <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center animate-bounce border border-emerald-500/30">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h4 className="text-xl font-bold text-white">✅ Ingreso registrado correctamente.</h4>
            <p className="text-xs text-slate-400">Actualizando tarjetas e indicadores del dashboard...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-rose-500/20 border border-rose-500/30 rounded-xl text-rose-300 text-xs flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">
                Valor del Ingreso <span className="text-purple-400">*</span>
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Ej. 850000"
                  value={rawAmount ? Number(rawAmount).toLocaleString('es-CO') : ''}
                  onChange={handleAmountChange}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#5B3DF5] font-bold"
                />
              </div>
              <span className="text-[11px] text-purple-400 mt-1 block font-medium">
                Formato automático: {formattedPreview}
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">
                Descripción <span className="text-purple-400">*</span>
              </label>
              <div className="relative">
                <FileText className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Ej. Salario, Freelance, Bonificación..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#5B3DF5] font-medium"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">
                  Categoría
                </label>
                <div className="relative">
                  <Tag className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#5B3DF5] font-medium appearance-none"
                  >
                    <option value="Salario">Salario</option>
                    <option value="Trabajo independiente">Trabajo independiente</option>
                    <option value="Negocio">Negocio</option>
                    <option value="Inversiones">Inversiones</option>
                    <option value="Regalo">Regalo</option>
                    <option value="Bonificación">Bonificación</option>
                    <option value="Reembolso">Reembolso</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">
                  Medio de Pago
                </label>
                <div className="relative">
                  <CreditCard className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#5B3DF5] font-medium appearance-none"
                  >
                    <option value="Efectivo">Efectivo</option>
                    <option value="Cuenta bancaria">Cuenta bancaria</option>
                    <option value="Nequi">Nequi</option>
                    <option value="Daviplata">Daviplata</option>
                    <option value="Tarjeta">Tarjeta</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">
                Fecha del Ingreso
              </label>
              <div className="relative">
                <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#5B3DF5] font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">
                Observaciones (Opcional)
              </label>
              <textarea
                placeholder="Observaciones o notas adicionales..."
                value={observations}
                onChange={(e) => setObservations(e.target.value)}
                rows={2}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#5B3DF5]"
              />
            </div>

            <div className="pt-4 flex items-center justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-[#5B3DF5] hover:bg-[#4a2fe0] text-white text-sm font-bold shadow-lg shadow-[#5B3DF5]/30 transition-all hover:scale-[1.02]"
              >
                Guardar ingreso
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
