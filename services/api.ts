import { STORAGE_KEYS } from "../constants";
import { Transaction, User, Account } from "../types";

/**
 * NOTE FOR USER:
 * This file mimics a .NET Web API Client.
 * Replace with real axios calls to your .NET 8 API.
 */

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// --- Auth Services ---

export const apiRegister = async (name: string, email: string, password: string): Promise<{ user: User, token: string }> => {
  await delay(500);
  const usersStr = localStorage.getItem(STORAGE_KEYS.USERS);
  const users: any[] = usersStr ? JSON.parse(usersStr) : [];

  if (users.find((u: any) => u.email === email)) {
    throw new Error("User already exists");
  }

  const newUser = { id: crypto.randomUUID(), name, email, password }; 
  users.push(newUser);
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

  const userDTO: User = { id: newUser.id, name: newUser.name, email: newUser.email };
  const token = "mock-jwt-token-" + newUser.id;
  
  // Create a default Cash account for new user
  const accountsStr = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
  const accounts: Account[] = accountsStr ? JSON.parse(accountsStr) : [];
  accounts.push({
    id: crypto.randomUUID(),
    userId: newUser.id,
    name: 'Cash / Wallet',
    type: 'Cash',
    balance: 0,
    color: '#10b981'
  });
  localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
  
  return { user: userDTO, token };
};

export const apiLogin = async (email: string, password: string): Promise<{ user: User, token: string }> => {
  await delay(500);
  const usersStr = localStorage.getItem(STORAGE_KEYS.USERS);
  const users: any[] = usersStr ? JSON.parse(usersStr) : [];

  const foundUser = users.find((u: any) => u.email === email && u.password === password);
  
  if (!foundUser) {
    throw new Error("Invalid email or password");
  }

  const userDTO: User = { id: foundUser.id, name: foundUser.name, email: foundUser.email };
  const token = "mock-jwt-token-" + foundUser.id;

  return { user: userDTO, token };
};

// --- Account Services ---

export const apiGetAccounts = async (userId: string): Promise<Account[]> => {
  await delay(300);
  const str = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
  const all: Account[] = str ? JSON.parse(str) : [];
  return all.filter(a => a.userId === userId);
};

export const apiAddAccount = async (account: Omit<Account, 'id'>): Promise<Account> => {
  await delay(300);
  const str = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
  const all: Account[] = str ? JSON.parse(str) : [];
  
  const newAccount: Account = { ...account, id: crypto.randomUUID() };
  all.push(newAccount);
  localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(all));
  
  return newAccount;
};

export const apiUpdateAccount = async (account: Account): Promise<Account> => {
  await delay(200);
  const str = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
  let all: Account[] = str ? JSON.parse(str) : [];
  
  const index = all.findIndex(a => a.id === account.id);
  if (index !== -1) {
    all[index] = account;
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(all));
  }
  return account;
};

export const apiDeleteAccount = async (id: string): Promise<void> => {
  await delay(200);
  const str = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
  let all: Account[] = str ? JSON.parse(str) : [];
  
  // Check if transactions exist for this account? 
  // For now, just delete. Real app should handle cascade or prevent delete.
  all = all.filter(a => a.id !== id);
  localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(all));
};

// --- Transaction Services ---

export const apiGetTransactions = async (userId: string): Promise<Transaction[]> => {
  await delay(300);
  const str = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
  const all: Transaction[] = str ? JSON.parse(str) : [];
  return all.filter(t => t.userId === userId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

const updateAccountBalance = (accountId: string, amount: number, type: 'income' | 'expense', reverse = false) => {
  const str = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
  if (!str) return;
  const accounts: Account[] = JSON.parse(str);
  const accIndex = accounts.findIndex(a => a.id === accountId);
  
  if (accIndex >= 0) {
    const factor = type === 'income' ? 1 : -1;
    const modifier = reverse ? -1 : 1;
    accounts[accIndex].balance += (amount * factor * modifier);
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
  }
}

export const apiAddTransaction = async (transaction: Omit<Transaction, 'id'>): Promise<Transaction> => {
  await delay(300);
  const str = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
  const all: Transaction[] = str ? JSON.parse(str) : [];
  
  const newTransaction: Transaction = { ...transaction, id: crypto.randomUUID() };
  all.push(newTransaction);
  localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(all));
  
  // Update linked account balance
  updateAccountBalance(newTransaction.accountId, newTransaction.amount, newTransaction.type);
  
  return newTransaction;
};

export const apiDeleteTransaction = async (id: string): Promise<void> => {
  await delay(200);
  const str = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
  let all: Transaction[] = str ? JSON.parse(str) : [];
  
  const tx = all.find(t => t.id === id);
  if (tx) {
    // Reverse balance effect
    updateAccountBalance(tx.accountId, tx.amount, tx.type, true);
    
    all = all.filter(t => t.id !== id);
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(all));
  }
};

export const apiUpdateTransaction = async (transaction: Transaction): Promise<Transaction> => {
  await delay(200);
  const str = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
  let all: Transaction[] = str ? JSON.parse(str) : [];
  
  const index = all.findIndex(t => t.id === transaction.id);
  if (index !== -1) {
    const oldTx = all[index];
    
    // Reverse old balance
    updateAccountBalance(oldTx.accountId, oldTx.amount, oldTx.type, true);
    
    // Apply new balance
    updateAccountBalance(transaction.accountId, transaction.amount, transaction.type, false);

    all[index] = transaction;
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(all));
  }
  return transaction;
};