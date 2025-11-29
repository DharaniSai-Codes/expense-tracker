export interface User {
  id: string;
  email: string;
  name: string;
}

export type TransactionType = 'income' | 'expense';

export interface Account {
  id: string;
  userId: string;
  name: string;
  type: 'Checking' | 'Savings' | 'Credit Card' | 'Cash' | 'Investment';
  balance: number;
  color: string;
}

export interface Transaction {
  id: string;
  userId: string;
  accountId: string; // Linked account
  description: string;
  amount: number;
  date: string; // ISO date string
  category: string;
  type: TransactionType;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

export interface SummaryStats {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  recentTransactions: Transaction[];
}

export type ThemeColor = 'blue' | 'green' | 'purple' | 'orange';
export type ThemeMode = 'light' | 'dark';

export const CATEGORIES = {
  income: ['Salary', 'Freelance', 'Investments', 'Gift', 'Rental', 'Other'],
  expense: ['Food', 'Rent', 'Bills', 'Transport', 'Entertainment', 'Health', 'Shopping', 'Travel', 'Education', 'Savings', 'Other']
};

export const ACCOUNT_TYPES = ['Checking', 'Savings', 'Credit Card', 'Cash', 'Investment'];
export const ACCOUNT_COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#6366f1'];