export interface TransactionItem {
  id: string;
  name: string;
  amount: number;
  date: string;
  type: 'Income' | 'Expense' | 'Transfer';
  status: 'Paid' | 'Pending' | 'Cancelled';
  category: string;
  notes?: string;
  paymentMethod?: string;
}

export interface DashboardData {
  userName: string;
  totalBalance: number;
  totalIncome: number;
  totalExpenses: number;
  monthlyBudget: number;
  currency: string;
  transactions: TransactionItem[];
}

export const initialDashboardData: DashboardData = {
  userName: 'Wilson Paredes',
  totalBalance: 2950000,
  totalIncome: 5500000,
  totalExpenses: 2550000,
  monthlyBudget: 5000000,
  currency: 'COP',
  transactions: [
    {
      id: 't1',
      name: 'Almuerzo ejecutivo',
      amount: 32000,
      date: '21/11/26',
      type: 'Expense',
      status: 'Paid',
      category: 'Alimentación',
      notes: 'Restaurante El Arriero - Menú del día',
      paymentMethod: 'Efectivo / QR'
    },
    {
      id: 't2',
      name: 'Recarga TransMilenio',
      amount: 50000,
      date: '21/11/26',
      type: 'Expense',
      status: 'Paid',
      category: 'Transporte',
      notes: 'Estación Calle 100',
      paymentMethod: 'Tarjeta TuLlave'
    },
    {
      id: 't3',
      name: 'Supermercado Éxito',
      amount: 320000,
      date: '20/11/26',
      type: 'Expense',
      status: 'Paid',
      category: 'Supermercado',
      notes: 'Víveres y artículos de aseo para la semana',
      paymentMethod: 'Tarjeta Débito'
    },
    {
      id: 't4',
      name: 'Nómina Quincenal',
      amount: 2750000,
      date: '15/11/26',
      type: 'Income',
      status: 'Paid',
      category: 'Ingresos',
      notes: 'Pago quincena empresa SAS',
      paymentMethod: 'Transferencia Bancaria'
    },
    {
      id: 't5',
      name: 'Servicio de Energía (Codensa)',
      amount: 145000,
      date: '14/11/26',
      type: 'Expense',
      status: 'Paid',
      category: 'Servicios',
      notes: 'Factura correspondiente al mes anterior',
      paymentMethod: 'PSE / Pagos en línea'
    },
    {
      id: 't6',
      name: 'Cine & Entretenimiento',
      amount: 95000,
      date: '12/11/26',
      type: 'Expense',
      status: 'Paid',
      category: 'Ocio',
      notes: 'Entradas de cine y confitería',
      paymentMethod: 'Tarjeta Crédito'
    }
  ]
};

export const formatCOP = (val: number): string => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(val).replace('COP', '').trim() + ' COP';
};
