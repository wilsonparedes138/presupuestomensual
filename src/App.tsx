import React, { useState, useEffect } from 'react';
import { TransactionItem, formatCOP } from './data/mockData';
import { UserAccount, UserData, getCurrentUser, setCurrentUser, getUserData, saveUserData } from './utils/authStorage';
import { AuthScreen } from './components/AuthScreen';
import { BudgetSetupModal } from './components/BudgetSetupModal';
import { Sidebar } from './components/Sidebar';
import { HeaderTop } from './components/HeaderTop';
import { DashboardBanner } from './components/DashboardBanner';
import { DailyActivityChart } from './components/DailyActivityChart';
import { MyCardWidget } from './components/MyCardWidget';
import { AddExpenseModal } from './components/AddExpenseModal';
import { AddIncomeModal } from './components/AddIncomeModal';
import { TransactionDetailModal } from './components/TransactionDetailModal';
import { AssistantDrawer } from './components/AssistantDrawer';
import { Search, Clock, Plus, Receipt, Edit2, Trash2 } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUserState] = useState<UserAccount | null>(() => getCurrentUser());
  const [userData, setUserData] = useState<UserData | null>(() => {
    const user = getCurrentUser();
    return user ? getUserData(user.email) : null;
  });
  const [needsBudgetSetup, setNeedsBudgetSetup] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<string>('Dashboard');
  const [isAddExpenseModalOpen, setIsAddExpenseModalOpen] = useState<boolean>(false);
  const [isAddIncomeModalOpen, setIsAddIncomeModalOpen] = useState<boolean>(false);
  const [selectedTransaction, setSelectedTransaction] = useState<TransactionItem | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Sync userData to localStorage whenever it changes
  useEffect(() => {
    if (currentUser && userData) {
      saveUserData(currentUser.email, userData);
    }
  }, [userData, currentUser]);

  const handleLoginSuccess = (user: UserAccount) => {
    setCurrentUserState(user);
    const data = getUserData(user.email);
    setUserData(data);
    if (data.isFirstTime || data.monthlyBudget === 0) {
      setNeedsBudgetSetup(true);
    }
  };

  const handleNewAccountSetupNeeded = (user: UserAccount) => {
    setCurrentUserState(user);
    const data = getUserData(user.email);
    setUserData(data);
    setNeedsBudgetSetup(true);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentUserState(null);
    setUserData(null);
    setNeedsBudgetSetup(false);
  };

  const handleBudgetSetupComplete = (budget: number) => {
    if (!currentUser || !userData) return;
    const updated: UserData = {
      ...userData,
      monthlyBudget: budget,
      isFirstTime: false,
    };
    setUserData(updated);
    saveUserData(currentUser.email, updated);
    setNeedsBudgetSetup(false);
  };

  if (!currentUser || !userData) {
    return (
      <AuthScreen
        onLoginSuccess={handleLoginSuccess}
        onNewAccountSetupNeeded={handleNewAccountSetupNeeded}
      />
    );
  }

  if (needsBudgetSetup) {
    return (
      <BudgetSetupModal
        userName={currentUser.name}
        onComplete={handleBudgetSetupComplete}
      />
    );
  }

  const expenseTransactions = userData.transactions.filter((t) => t.type === 'Expense');
  const hasExpenses = expenseTransactions.length > 0;

  // Handle saving new expense
  const handleSaveExpense = (newExpenseData: Omit<TransactionItem, 'id'>) => {
    const newId = 't_' + Date.now();
    const createdExpense: TransactionItem = {
      id: newId,
      ...newExpenseData,
    };

    const updatedTransactions = [createdExpense, ...userData.transactions];
    const addedAmount = createdExpense.amount;
    const newTotalExpenses = userData.totalExpenses + addedAmount;

    setUserData({
      ...userData,
      totalExpenses: newTotalExpenses,
      transactions: updatedTransactions,
    });
  };

  // Handle saving new income
  const handleSaveIncome = (newIncomeData: Omit<TransactionItem, 'id'>) => {
    const newId = 'inc_' + Date.now();
    const createdIncome: TransactionItem = {
      id: newId,
      ...newIncomeData,
    };

    const updatedTransactions = [createdIncome, ...userData.transactions];
    const addedAmount = createdIncome.amount;
    const newTotalIncome = userData.totalIncome + addedAmount;
    const newMonthlyBudget = userData.monthlyBudget + addedAmount;

    setUserData({
      ...userData,
      totalIncome: newTotalIncome,
      monthlyBudget: newMonthlyBudget,
      transactions: updatedTransactions,
    });
  };

  // Handle updating transaction (Edit)
  const handleUpdateTransaction = (updatedItem: TransactionItem) => {
    const updatedTransactions = userData.transactions.map((t) => (t.id === updatedItem.id ? updatedItem : t));

    let totalExp = 0;
    let totalInc = 0;
    updatedTransactions.forEach((t) => {
      if (t.type === 'Expense') totalExp += t.amount;
      if (t.type === 'Income') totalInc += t.amount;
    });

    setUserData({
      ...userData,
      totalExpenses: totalExp,
      totalIncome: totalInc,
      transactions: updatedTransactions,
    });
  };

  // Handle deleting transaction (Delete)
  const handleDeleteTransaction = (id: string) => {
    const updatedTransactions = userData.transactions.filter((t) => t.id !== id);

    let totalExp = 0;
    let totalInc = 0;
    updatedTransactions.forEach((t) => {
      if (t.type === 'Expense') totalExp += t.amount;
      if (t.type === 'Income') totalInc += t.amount;
    });

    setUserData({
      ...userData,
      totalExpenses: totalExp,
      totalIncome: totalInc,
      transactions: updatedTransactions,
    });
  };

  // Handle updating monthly budget from Dashboard
  const handleUpdateBudget = (newBudget: number) => {
    setUserData({
      ...userData,
      monthlyBudget: newBudget,
    });
  };

  const filteredTransactions = userData.transactions.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-sans antialiased selection:bg-[#5B3DF5] selection:text-white">
      {/* Sidebar */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0">
        <HeaderTop currentUser={currentUser} onLogout={handleLogout} />

        <main className="flex-1 p-6 lg:p-8 space-y-8 overflow-y-auto">
          
          {/* TAB 1: DASHBOARD */}
          {activeTab === 'Dashboard' && (
            <>
              {/* Dashboard Banner with 3 Summary Cards and Centered "Acciones rápidas" Container */}
              <DashboardBanner
                totalBalance={userData.monthlyBudget - userData.totalExpenses}
                totalIncome={userData.totalIncome}
                totalExpenses={userData.totalExpenses}
                monthlyBudget={userData.monthlyBudget}
                onUpdateBudget={handleUpdateBudget}
                onOpenIncomeModal={() => setIsAddIncomeModalOpen(true)}
                onOpenExpenseModal={() => setIsAddExpenseModalOpen(true)}
              />

              {hasExpenses ? (
                <>
                  {/* Middle Section: Daily Activity Chart & My Card */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-8">
                      <DailyActivityChart transactions={userData.transactions} />
                    </div>
                    <div className="lg:col-span-4">
                      <MyCardWidget />
                    </div>
                  </div>

                  {/* Short list of recent movements on Dashboard with direct Edit / Delete buttons */}
                  <div className="bg-slate-900 rounded-3xl p-6 lg:p-8 shadow-xl border border-slate-800">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center space-x-2">
                        <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl">
                          <Clock className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-white">Últimos Movimientos</h3>
                          <p className="text-xs text-slate-400">Haz clic en Editar para modificar o Ver Detalle.</p>
                        </div>
                      </div>
                      <button
                        onClick={() => setActiveTab('Transaction')}
                        className="text-xs font-bold text-emerald-400 hover:underline"
                      >
                        Ver todos ({userData.transactions.length})
                      </button>
                    </div>

                    <div className="space-y-3">
                      {userData.transactions.slice(0, 4).map((item) => {
                        const isIncome = item.type === 'Income';
                        return (
                          <div
                            key={item.id}
                            className="flex items-center justify-between p-4 rounded-2xl bg-slate-800/60 border border-slate-700/80 hover:bg-slate-800 transition-all group"
                          >
                            <div
                              onClick={() => setSelectedTransaction(item)}
                              className="flex items-center space-x-3.5 flex-1 cursor-pointer"
                            >
                              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-lg shrink-0 shadow-sm ${
                                isIncome ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-700 text-slate-200'
                              }`}>
                                {isIncome ? '💰' : item.name.charAt(0)}
                              </div>
                              <div>
                                <h4 className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">
                                  {item.name}
                                </h4>
                                <div className="flex items-center space-x-2 mt-0.5">
                                  <span className="text-xs font-medium text-slate-300 bg-slate-700/80 px-2.5 py-0.5 rounded">
                                    {item.category}
                                  </span>
                                  <span className="text-xs text-slate-500">•</span>
                                  <span className="text-xs text-slate-400">{isIncome ? 'Hoy • Ingreso' : item.date}</span>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center space-x-3">
                              <span className={`text-sm sm:text-base font-black ${
                                isIncome ? 'text-emerald-400' : 'text-rose-400'
                              }`}>
                                {isIncome ? `+${formatCOP(item.amount)}` : `-${formatCOP(item.amount)}`}
                              </span>

                              {/* Direct Edit Button on Card */}
                              <button
                                onClick={() => setSelectedTransaction(item)}
                                className="p-2 rounded-xl bg-purple-500/20 text-purple-300 hover:bg-purple-500/30 transition-colors cursor-pointer"
                                title="Editar movimiento"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              ) : (
                /* EMPTY STATE: Dashboard vacío */
                <div className="bg-slate-900 rounded-3xl p-12 text-center shadow-xl border border-slate-800 flex flex-col items-center justify-center space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-purple-500/15 text-[#5B3DF5] flex items-center justify-center text-3xl border border-purple-500/30">
                    <Receipt className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-black text-white">Aún no hay gastos este mes</h3>
                  <p className="text-slate-400 text-sm max-w-md">
                    Registra el primero y empieza a ver en qué se va la plata
                  </p>
                  <button
                    onClick={() => setIsAddExpenseModalOpen(true)}
                    className="mt-2 bg-[#5B3DF5] hover:bg-[#4a2fe0] text-white px-6 py-3 rounded-2xl text-sm font-bold shadow-lg shadow-[#5B3DF5]/30 transition-all hover:scale-105"
                  >
                    Registrar tu primer gasto
                  </button>
                </div>
              )}
            </>
          )}

          {/* TAB 2: TRANSACTIONS / MOVIMIENTOS */}
          {activeTab === 'Transaction' && (
            <div className="bg-slate-900 rounded-3xl p-6 lg:p-8 shadow-xl border border-slate-800">
              {userData.transactions.length > 0 ? (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div>
                      <h3 className="text-xl font-bold text-white">Lista Cronológica de Movimientos</h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Historial completo. Haz clic en el botón Editar de cualquier tarjeta/fila para modificar sus datos.
                      </p>
                    </div>

                    <div className="relative w-full sm:w-72">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Buscar movimiento..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#5B3DF5]"
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                          <th className="pb-3 pl-2">Concepto</th>
                          <th className="pb-3">Categoría</th>
                          <th className="pb-3">Monto</th>
                          <th className="pb-3">Fecha</th>
                          <th className="pb-3">Tipo</th>
                          <th className="pb-3 pr-2 text-right">Acciones</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80 text-sm">
                        {filteredTransactions.map((item) => {
                          const isIncome = item.type === 'Income';
                          return (
                            <tr
                              key={item.id}
                              className="hover:bg-slate-800/50 transition-colors group"
                            >
                              <td
                                onClick={() => setSelectedTransaction(item)}
                                className="py-4 pl-2 font-bold text-white group-hover:text-emerald-400 transition-colors flex items-center space-x-2 cursor-pointer"
                              >
                                <span>{isIncome ? '💰' : '🏷️'}</span>
                                <span>{item.name}</span>
                              </td>
                              <td className="py-4">
                                <span className="text-xs font-medium text-slate-300 bg-slate-800 px-2.5 py-1 rounded-md">
                                  {item.category}
                                </span>
                              </td>
                              <td className={`py-4 font-black ${isIncome ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {isIncome ? `+${formatCOP(item.amount)}` : `-${formatCOP(item.amount)}`}
                              </td>
                              <td className="py-4 text-xs text-slate-400 font-medium">
                                {item.date}
                              </td>
                              <td className="py-4">
                                <span className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                  isIncome ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                                }`}>
                                  {isIncome ? 'Ingreso' : 'Gasto'}
                                </span>
                              </td>
                              <td className="py-4 pr-2 text-right space-x-2">
                                <button
                                  onClick={() => setSelectedTransaction(item)}
                                  className="px-3 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 text-xs font-bold transition-colors inline-flex items-center space-x-1 cursor-pointer"
                                  title="Editar movimiento"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                  <span>Editar</span>
                                </button>
                                <button
                                  onClick={() => {
                                    if (window.confirm('¿Deseas eliminar este movimiento?')) {
                                      handleDeleteTransaction(item.id);
                                    }
                                  }}
                                  className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-bold transition-colors inline-flex items-center space-x-1 cursor-pointer"
                                  title="Borrar movimiento"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Borrar</span>
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                /* EMPTY STATE: Movimientos vacío */
                <div className="py-16 text-center flex flex-col items-center justify-center space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-slate-800 text-slate-400 flex items-center justify-center text-2xl border border-slate-700">
                    <Receipt className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-black text-white">Tus gastos van a vivir aquí</h3>
                  <p className="text-slate-400 text-sm max-w-md">
                    cada vez que pagues algo, lo registras y aparece en esta lista
                  </p>
                  <button
                    onClick={() => setIsAddExpenseModalOpen(true)}
                    className="mt-2 bg-[#5B3DF5] hover:bg-[#4a2fe0] text-white px-6 py-3 rounded-2xl text-sm font-bold shadow-lg shadow-[#5B3DF5]/30 transition-all hover:scale-105"
                  >
                    Registrar gasto
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 3 & 4: FINANCES & FORCAST */}
          {(activeTab === 'Finances' || activeTab === 'Forcast') && (
            <div className="bg-slate-900 rounded-3xl p-8 shadow-xl border border-slate-800 text-center py-16">
              <h3 className="text-2xl font-bold text-white mb-2">Sección de {activeTab === 'Finances' ? 'Finanzas' : 'Pronóstico'}</h3>
              <p className="text-slate-400 text-sm max-w-md mx-auto mb-6">
                Esta sección complementa el panel principal con métricas avanzadas y proyecciones de ahorro en COP.
              </p>
              <button
                onClick={() => setActiveTab('Dashboard')}
                className="px-6 py-2.5 rounded-xl bg-[#5B3DF5] text-white text-sm font-bold shadow-md"
              >
                Volver al Dashboard
              </button>
            </div>
          )}

        </main>
      </div>

      {/* Intelligent AI Assistant Floating Drawer with Full CRUD */}
      <AssistantDrawer
        currentBudget={userData.monthlyBudget}
        totalExpenses={userData.totalExpenses}
        userName={currentUser.name}
        transactions={userData.transactions}
        onRegisterExpense={handleSaveExpense}
        onUpdateExpense={handleUpdateTransaction}
        onDeleteExpense={handleDeleteTransaction}
      />

      {/* Modal 1: Registrar nuevo gasto */}
      <AddExpenseModal
        isOpen={isAddExpenseModalOpen}
        onClose={() => setIsAddExpenseModalOpen(false)}
        onSave={handleSaveExpense}
      />

      {/* Modal 2: Registrar nuevo ingreso */}
      <AddIncomeModal
        isOpen={isAddIncomeModalOpen}
        onClose={() => setIsAddIncomeModalOpen(false)}
        onSave={handleSaveIncome}
      />

      {/* Modal 3: Detalle / Edición / Borrado del movimiento */}
      <TransactionDetailModal
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
        onUpdate={handleUpdateTransaction}
        onDelete={handleDeleteTransaction}
      />
    </div>
  );
}
