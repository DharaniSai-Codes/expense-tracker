import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiGetTransactions, apiAddTransaction, apiDeleteTransaction, apiUpdateTransaction } from '../services/api';
import { Transaction, TransactionType } from '../types';
import { useToast } from '../context/ToastContext';
import { TransactionModal } from '../components/TransactionModal';
import { ConfirmModal } from '../components/ConfirmModal';
import { Plus, Search, Filter, Trash2, Edit2, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';

interface TransactionsPageProps {
  type: TransactionType;
}

export const TransactionsPage: React.FC<TransactionsPageProps> = ({ type }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filtered, setFiltered] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadTransactions();
  }, [type, user]);

  useEffect(() => {
    let result = transactions.filter(t => t.type === type);
    if (searchTerm) {
      result = result.filter(t => t.description.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    setFiltered(result);
  }, [searchTerm, transactions, type]);

  const loadTransactions = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await apiGetTransactions(user.id);
      setTransactions(data);
    } catch (err) {
      showToast("Could not load transactions", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (data: Partial<Transaction>) => {
    if (!user) return;
    try {
      if (editingTransaction) {
        // Edit mode
        const updated = { ...editingTransaction, ...data } as Transaction;
        await apiUpdateTransaction(updated);
        showToast("Transaction updated successfully", "success");
      } else {
        // Add mode
        await apiAddTransaction({ ...data, userId: user.id } as Transaction);
        showToast("Transaction added successfully", "success");
      }
      loadTransactions();
    } catch (err) {
      showToast("Operation failed", "error");
    }
  };

  const confirmDelete = async () => {
    if (deleteId) {
      try {
        await apiDeleteTransaction(deleteId);
        showToast("Deleted successfully", "success");
        loadTransactions();
      } catch (err) {
        showToast("Delete failed", "error");
      } finally {
        setDeleteId(null);
      }
    }
  };

  const openEdit = (t: Transaction) => {
    setEditingTransaction(t);
    setIsModalOpen(true);
  };

  const openAdd = () => {
    setEditingTransaction(null);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
            {type === 'income' ? <ArrowUpCircle className="text-green-500" /> : <ArrowDownCircle className="text-red-500" />}
            {type === 'income' ? 'My Incomes' : 'My Expenses'}
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Manage your {type} records</p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors shadow-sm"
        >
          <Plus size={18} /> Add {type === 'income' ? 'Income' : 'Expense'}
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex gap-4 transition-colors">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search transactions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:border-primary-500 bg-transparent dark:text-gray-100 placeholder-gray-400 transition-colors"
          />
        </div>
        <button className="p-2 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400 transition-colors">
          <Filter size={18} />
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors">
        {loading ? (
           <div className="p-8 text-center text-gray-500 dark:text-gray-400">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-gray-500 dark:text-gray-400 flex flex-col items-center">
             <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-full mb-3 transition-colors">
               {type === 'income' ? <ArrowUpCircle size={32} /> : <ArrowDownCircle size={32} />}
             </div>
             <p>No {type} records found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="px-6 py-4 font-semibold text-gray-600 dark:text-gray-400 text-sm">Description</th>
                  <th className="px-6 py-4 font-semibold text-gray-600 dark:text-gray-400 text-sm">Category</th>
                  <th className="px-6 py-4 font-semibold text-gray-600 dark:text-gray-400 text-sm">Date</th>
                  <th className="px-6 py-4 font-semibold text-gray-600 dark:text-gray-400 text-sm text-right">Amount</th>
                  <th className="px-6 py-4 font-semibold text-gray-600 dark:text-gray-400 text-sm text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {filtered.map((t) => (
                  <tr key={t.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-800 dark:text-gray-200">{t.description}</td>
                    <td className="px-6 py-4">
                      <span className="inline-block px-2 py-1 text-xs rounded-md bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                        {t.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400 text-sm">{new Date(t.date).toLocaleDateString()}</td>
                    <td className={`px-6 py-4 text-right font-bold ${type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                      ${t.amount.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 flex justify-center gap-2">
                      <button onClick={() => openEdit(t)} className="p-2 text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => setDeleteId(t.id)} className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal 
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={confirmDelete}
        title="Delete Transaction?"
        message="Are you sure you want to remove this record? This action cannot be undone."
      />

      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAdd}
        initialType={type}
        editingTransaction={editingTransaction}
      />
    </div>
  );
};