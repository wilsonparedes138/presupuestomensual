import React, { useState } from 'react';
import { X, ArrowLeft, Edit3, Trash2, Calendar, Tag, CreditCard, FileText, CheckCircle2, Save, DollarSign } from 'lucide-react';
import { TransactionItem, formatCOP } from '../data/mockData';

interface TransactionDetailModalProps {
  transaction: TransactionItem | null;
  onClose: () => void;
  onUpdate: (updated: TransactionItem) => void;
  onDelete: (id: string) => void;
}

export const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({
  transaction,
  onClose,
  onUpdate,
  onDelete,
}) => {
  if (!transaction) return null;

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(transaction.name);
  const [amount, setAmount] = useState(transaction.amount.toString());
  const [category, setCategory] = useState(transaction.category);
  const [date, setDate] = useState(transaction.date);
  const [paymentMethod, setPaymentMethod] = useState(transaction.paymentMethod || 'Efectivo');
  const [notes, setNotes] = useState(transaction.notes || '');

  const isIncome = transaction.type === 'Income';

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      alert('Por favor ingresa un monto válido.');
      return;
    }

    const updated: TransactionItem = {
      ...transaction,
      name: name.trim(),
      amount: numericAmount,
      category,
      date,
      paymentMethod,
      notes: notes.trim(),
    };

    onUpdate(updated);
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este movimiento?')) {
      onDelete(transaction.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl text-white relative animate-in fade-in zoom-in duration-200">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
          <button
            onClick={() => {
              if (isEditing) setIsEditing(false);
              else onClose();
            }}
            className="flex items-center space-x-2 text-xs font-bold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver</span>
          </button>

          <span className="text-xs font-semibold px-3 py-1 bg-purple-500/15 text-purple-300 rounded-full border border-purple-500/30">
            {isEditing ? 'Editando Movimiento' : 'Detalle del Movimiento'}
          </span>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isEditing ? (
          /* EDIT FORM */
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Concepto</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#5B3DF5]"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Monto (COP)</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#5B3DF5]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Categoría</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#5B3DF5]"
                >
                  <option value="Alimentación">Alimentación</option>
                  <option value="Transporte">Transporte</option>
                  <option value="Supermercado">Supermercado</option>
                  <option value="Servicios">Servicios</option>
                  <option value="Ocio">Ocio</option>
                  <option value="Salud">Salud</option>
                  <option value="Ingresos">Ingresos</option>
                  <option value="Otros">Otros</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Fecha</label>
                <input
                  type="text"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#5B3DF5]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Medio de Pago</label>
                <input
                  type="text"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#5B3DF5]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Notas</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#5B3DF5]"
              />
            </div>

            <div className="pt-3 flex items-center space-x-3">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="flex-1 py-3 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800 text-sm font-bold transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Guardar Cambios</span>
              </button>
            </div>
          </form>
        ) : (
          /* VIEW DETAILS */
          <>
            <div className="text-center py-4">
              <div className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center text-2xl font-bold mb-3 border shadow-sm ${
                isIncome ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-slate-800 text-slate-200 border-slate-700'
              }`}>
                {isIncome ? '💰' : transaction.name.charAt(0)}
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white">{transaction.name}</h3>
              <div className={`text-2xl sm:text-3xl font-black mt-2 ${isIncome ? 'text-emerald-400' : 'text-rose-400'}`}>
                {isIncome ? `+${formatCOP(transaction.amount)}` : `-${formatCOP(transaction.amount)}`}
              </div>
              <span className="inline-flex items-center space-x-1 px-3 py-1 bg-slate-800 text-slate-300 rounded-full text-xs font-semibold mt-3">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Estado: {transaction.status}</span>
              </span>
            </div>

            <div className="bg-slate-800/60 rounded-2xl p-5 space-y-4 border border-slate-700/80 my-6">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="text-slate-400 flex items-center">
                  <Tag className="w-4 h-4 mr-2 text-slate-500" />
                  Categoría
                </span>
                <span className="font-bold text-white bg-slate-800 px-3 py-1 rounded-lg border border-slate-700">
                  {transaction.category}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="text-slate-400 flex items-center">
                  <Calendar className="w-4 h-4 mr-2 text-slate-500" />
                  Fecha de Registro
                </span>
                <span className="font-bold text-white">{transaction.date}</span>
              </div>

              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="text-slate-400 flex items-center">
                  <CreditCard className="w-4 h-4 mr-2 text-slate-500" />
                  Método de Pago
                </span>
                <span className="font-bold text-white">{transaction.paymentMethod || 'Efectivo / Transferencia'}</span>
              </div>

              <div className="pt-2 border-t border-slate-700/80">
                <span className="text-xs text-slate-400 flex items-center mb-1">
                  <FileText className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
                  Notas / Detalles
                </span>
                <p className="text-xs sm:text-sm text-slate-300 bg-slate-900 p-3 rounded-xl border border-slate-800">
                  {transaction.notes || 'Sin notas adicionales para este movimiento.'}
                </p>
              </div>
            </div>

            {/* Actions: Edit, Delete, Close */}
            <div className="flex items-center space-x-3">
              <button
                onClick={handleDelete}
                className="py-3 px-4 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 text-sm font-bold transition-colors flex items-center justify-center space-x-1.5 cursor-pointer"
                title="Eliminar movimiento"
              >
                <Trash2 className="w-4 h-4" />
                <span>Borrar</span>
              </button>

              <button
                onClick={() => setIsEditing(true)}
                className="flex-1 py-3 rounded-xl bg-[#5B3DF5] hover:bg-[#4a2fe0] text-white text-sm font-bold shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
                <span>Editar</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
