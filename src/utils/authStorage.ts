import { TransactionItem } from '../data/mockData';

export interface UserAccount {
  email: string;
  name: string;
  password?: string;
  isGoogle?: boolean;
}

export interface UserData {
  monthlyBudget: number;
  totalIncome: number;
  totalExpenses: number;
  transactions: TransactionItem[];
  isFirstTime: boolean;
}

const USERS_KEY = 'mipresupuesto_users_v1';
const CURRENT_USER_KEY = 'mipresupuesto_current_user_v1';

export const getRegisteredUsers = (): UserAccount[] => {
  try {
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const saveRegisteredUsers = (users: UserAccount[]) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const getCurrentUser = (): UserAccount | null => {
  try {
    const data = localStorage.getItem(CURRENT_USER_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

export const setCurrentUser = (user: UserAccount | null) => {
  if (user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
};

export const getUserDataKey = (email: string) => `mipresupuesto_data_${email.toLowerCase()}`;

export const getUserData = (email: string): UserData => {
  try {
    const key = getUserDataKey(email);
    const data = localStorage.getItem(key);
    if (data) {
      return JSON.parse(data);
    }
  } catch {}

  // Default for brand new account (starts from scratch)
  return {
    monthlyBudget: 0,
    totalIncome: 0,
    totalExpenses: 0,
    transactions: [],
    isFirstTime: true,
  };
};

export const saveUserData = (email: string, userData: UserData) => {
  try {
    const key = getUserDataKey(email);
    localStorage.setItem(key, JSON.stringify(userData));
  } catch {}
};
