import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiGetAccounts, apiAddAccount, apiDeleteAccount, apiUpdateAccount } from '../services/api';
import { Account, ACCOUNT_TYPES, ACCOUNT_COLORS } from '../types';
import { useToast } from '../context/ToastContext';
import { ConfirmModal } from '../components/ConfirmModal';
import { Plus, Trash2, Landmark, CreditCard, X, Briefcase, Banknote, Edit2 } from 'lucide-react';

export const AccountsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  
  // Form State
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [name, setName] = useState('');
  const [type, setType] = useState(ACCOUNT_TYPES[0]);
  const [balance, setBalance] = useState('');

  useEffect(() => {
    loadAccounts();
  }, [user]);

  const loadAccounts = async () => {
    if (!user) return;
    try {
      const data = await apiGetAccounts(user.id);
      setAccounts(data);
    } catch (err) {
      showToast("Could not load accounts", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    try {
      if (editingAccount) {
         await apiUpdateAccount({
            ...editingAccount,
            name,
            type: type as any,
            balance: parseFloat(balance)
         });
         showToast("Account updated successfully", "success");
      } else {
         const randomColor = ACCOUNT_COLORS[Math.floor(Math.random() * ACCOUNT_COLORS.length)];
         await apiAddAccount({
            userId: user.id,
            name,
            type: type as any,
            balance: parseFloat(balance),
            color: randomColor
         });
         showToast("Account added successfully", "success");
      }
      
      setIsModalOpen(false);
      resetForm();
      loadAccounts();
    } catch (err) {
      showToast("Failed to save account", "error");
    }
  };

  const handleEdit = (e: React.MouseEvent, acc: Account) => {
      e.stopPropagation();
      setEditingAccount(acc);
      setName(acc.name);
      setType(acc.type);
      setBalance(acc.balance.toString());
      setIsModalOpen(true);
  };

  const handleAddClick = () => {
      resetForm();
      setIsModalOpen(true);
  };

  const confirmDelete = async () => {
    if (deleteId) {
      try {
        await apiDeleteAccount(deleteId);
        loadAccounts();
        showToast("Account deleted", "success");
      } catch (error) {
        showToast("Failed to delete account", "error");
      } finally {
        setDeleteId(null);
      }
    }
  };

  const resetForm = () => {
    setEditingAccount(null);
    setName('');
    setBalance('');
    setType(ACCOUNT_TYPES[0]);
  };

  const getAccountIcon = (type: string) => {
      switch(type) {
          case 'Credit Card': return <CreditCard size={24} className="text-white"/>;
          case 'Cash': return <Banknote size={24} className="text-white"/>;
          case 'Investment': return <Briefcase size={24} className="text-white"/>;
          default: return <Landmark size={24} className="text-white"/>;
      }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Bank Accounts</h2>
          <p className="text-gray-500 dark:text-gray-400">Manage your wallets and cards</p>
        </div>
        <button
          onClick={handleAddClick}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors shadow-sm"
        >
          <Plus size={18} /> Add Account
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {accounts.map((acc) => (
          <div key={acc.id} className="relative group bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border-l-4 border-gray-100 dark:border-gray-700 hover:border-primary-500 transition-all hover:-translate-y-1 hover:shadow-md">
            <div className="flex justify-between items-start mb-4">
               <div className={`p-3 rounded-xl shadow-lg`} style={{ backgroundColor: acc.color }}>
                  {getAccountIcon(acc.type)}
               </div>
               <div className="flex gap-1">
                 <button 
                    onClick={(e) => handleEdit(e, acc)} 
                    className="p-2 text-gray-400 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-all"
                    title="Edit"
                 >
                   <Edit2 size={18} />
                 </button>
                 <button 
                    onClick={(e) => { e.stopPropagation(); setDeleteId(acc.id); }} 
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                    title="Delete"
                 >
                   <Trash2 size={18} />
                 </button>
               </div>
            </div>
            <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100">{acc.name}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{acc.type}</p>
            <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
               <p className="text-xs text-gray-500 dark:text-gray-400">Current Balance</p>
               <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">${acc.balance.toLocaleString()}</p>
            </div>
          </div>
        ))}

        {/* Empty State Add Button */}
        <button 
          onClick={handleAddClick}
          className="flex flex-col items-center justify-center h-full min-h-[200px] border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl text-gray-400 hover:border-primary-400 hover:text-primary-500 transition-all"
        >
           <Plus size={32} className="mb-2"/>
           <span className="font-medium">Add New Account</span>
        </button>
      </div>

      <ConfirmModal 
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={confirmDelete}
        title="Delete Account?"
        message="This will remove the account from your dashboard. Transactions associated with this account will be unlinked but kept."
      />

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-gray-100 dark:border-gray-700">
            <div className="flex justify-between items-center p-4 border-b dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                {editingAccount ? 'Edit Account' : 'Add New Account'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-500 dark:text-gray-400">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Account Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all dark:bg-gray-700 dark:text-white"
                  placeholder="e.g. Chase Checking"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Account Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all dark:bg-gray-700 dark:text-white"
                >
                  {ACCOUNT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {editingAccount ? 'Current Balance' : 'Initial Balance'}
                </label>
                <input
                  type="number"
                  required
                  value={balance}
                  onChange={(e) => setBalance(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all dark:bg-gray-700 dark:text-white"
                  placeholder="0.00"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-primary-600 text-white py-2.5 rounded-lg font-medium hover:bg-primary-700 transition-colors shadow-md"
                >
                  {editingAccount ? 'Update Account' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};