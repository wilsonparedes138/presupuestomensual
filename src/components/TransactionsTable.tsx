import React, { useState } from 'react';
import { TransactionItem, formatCOP } from '../data/mockData';
import { ArrowUpRight, ArrowDownRight, RefreshCw, ChevronDown, Search } from 'lucide-react';

interface TransactionsTableProps {
  transactions: TransactionItem[];
}

export const TransactionsTable: React.FC<TransactionsTableProps> = ({ transactions }) => {
  const [filterType, setFilterType] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const filteredTransactions = transactions.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || item.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="bg-white rounded-3xl p-6 lg:p-8 shadow-xl border border-slate-100">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-xl font-bold text-slate-900">Transactions</h3>
          <p className="text-xs text-slate-500 mt-0.5">Movimientos y transacciones financieras recientes en COP</p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Filter transaction..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center space-x-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 cursor-pointer hover:bg-slate-100 transition-colors">
            <span>This week</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 text-xs font-semibold text-slate-400 uppercase tracking-wider">
              <th className="pb-3 pl-2">Name</th>
              <th className="pb-3">Amount</th>
              <th className="pb-3">Date</th>
              <th className="pb-3">Type</th>
              <th className="pb-3 pr-2 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredTransactions.map((item) => {
              // Type badge styling
              let typeBadgeBg = 'bg-emerald-50 text-emerald-700';
              let TypeIcon = ArrowUpRight;
              let typeText = 'Income';
              if (item.type === 'Expense') {
                typeBadgeBg = 'bg-rose-50 text-rose-700';
                TypeIcon = ArrowDownRight;
                typeText = 'Expense';
              } else if (item.type === 'Transfer') {
                typeBadgeBg = 'bg-blue-50 text-blue-700';
                TypeIcon = RefreshCw;
                typeText = 'Transfer';
              }

              // Status styling
              let statusDot = 'bg-emerald-500';
              let statusText = 'Paid';
              if (item.status === 'Pending') {
                statusDot = 'bg-amber-400';
                statusText = 'Pending';
              } else if (item.status === 'Cancelled') {
                statusDot = 'bg-slate-400';
                statusText = 'Cancelled';
              }

              return (
                <tr key={item.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="py-4 pl-2">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200/80 flex items-center justify-center font-bold text-slate-700 shrink-0">
                        {item.name.charAt(0)}
                      </div>
                      <div>
                        <span className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors block">
                          {item.name}
                        </span>
                        <span className="text-xs text-slate-400 font-medium">{item.category}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 font-black text-slate-900">
                    {formatCOP(item.amount)}
                  </td>
                  <td className="py-4 text-xs font-medium text-slate-500">
                    {item.date}
                  </td>
                  <td className="py-4">
                    <span className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold ${typeBadgeBg}`}>
                      <TypeIcon className="w-3 h-3" />
                      <span>{typeText}</span>
                    </span>
                  </td>
                  <td className="py-4 pr-2 text-right">
                    <span className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-700">
                      <span className={`w-2 h-2 rounded-full ${statusDot}`} />
                      <span>{statusText}</span>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
