import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiGetTransactions, apiGetAccounts } from '../services/api';
import { getFinancialAdvice } from '../services/geminiService';
import { Transaction, Account } from '../types';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, 
  AreaChart, Area, XAxis, YAxis, CartesianGrid 
} from 'recharts';
import { 
  Wallet, TrendingUp, TrendingDown, Sparkles, Loader2, 
  ArrowRight, Landmark, ShoppingBag, Utensils, Home, 
  Car, Zap, Heart, Film, GraduationCap, RefreshCw
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { Link } from 'react-router-dom';

const getIcon = (category: string) => {
  switch(category) {
    case 'Food': return <Utensils size={18} />;
    case 'Rent': return <Home size={18} />;
    case 'Transport': return <Car size={18} />;
    case 'Bills': return <Zap size={18} />;
    case 'Health': return <Heart size={18} />;
    case 'Entertainment': return <Film size={18} />;
    case 'Education': return <GraduationCap size={18} />;
    case 'Shopping': return <ShoppingBag size={18} />;
    default: return <Wallet size={18} />;
  }
};

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  
  // View Filter
  const [frequency, setFrequency] = useState<'daily'|'weekly'|'monthly'|'yearly'>('monthly');

  // AI State
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    if (user) {
      try {
        const [txData, accData] = await Promise.all([
          apiGetTransactions(user.id),
          apiGetAccounts(user.id)
        ]);
        setTransactions(txData);
        setAccounts(accData);
      } catch (error) {
        showToast("Failed to load dashboard data", "error");
      } finally {
        setLoading(false);
      }
    }
  };

  const generateAdvice = () => {
    if (transactions.length > 0) {
        setLoadingAi(true);
        getFinancialAdvice(transactions).then(advice => {
            setAiAdvice(advice);
            setLoadingAi(false);
        });
    } else {
        showToast("Add transactions to generate advice", "info");
    }
  };

  // --- Calculations ---

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const today = new Date().getDate();
  const daysRemaining = daysInMonth - today + 1; // including today

  // Filter transactions for current month
  const monthlyTransactions = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  const income = monthlyTransactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
  const expense = monthlyTransactions.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
  
  const remainingBudget = Math.max(0, income - expense);
  const dailyLimit = remainingBudget / daysRemaining;
  const spentToday = monthlyTransactions
    .filter(t => t.type === 'expense' && new Date(t.date).getDate() === today)
    .reduce((acc, curr) => acc + curr.amount, 0);

  const netWorth = accounts.reduce((acc, curr) => acc + curr.balance, 0);

  // Prepare Chart Data (Yearly Trend)
  const chartData = Array.from({ length: 12 }, (_, i) => {
    const monthTx = transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === i && d.getFullYear() === currentYear;
    });
    return {
      name: new Date(0, i).toLocaleString('default', { month: 'short' }),
      income: monthTx.filter(t => t.type === 'income').reduce((a, c) => a + c.amount, 0),
      expense: monthTx.filter(t => t.type === 'expense').reduce((a, c) => a + c.amount, 0),
    };
  });

  const expenseByCategory = monthlyTransactions
    .filter(t => t.type === 'expense')
    .reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
      return acc;
    }, {} as Record<string, number>);

  const pieData = Object.entries(expenseByCategory).map(([name, value]) => ({ name, value }));
  const COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'];

  if (loading) return <div className="flex h-full items-center justify-center text-primary-600"><Loader2 className="animate-spin" size={32}/></div>;

  return (
    <div className="space-y-8 pb-10">
      
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Financial Overview</h2>
          <p className="text-gray-500 dark:text-gray-400">Hi {user?.name}, here's what's happening today.</p>
        </div>
        
        <div className="flex gap-2 bg-white dark:bg-gray-800 p-1 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
          {(['daily', 'weekly', 'monthly', 'yearly'] as const).map((f) => (
             <button 
               key={f}
               onClick={() => setFrequency(f)}
               className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                 frequency === f 
                 ? 'bg-primary-500 text-white shadow' 
                 : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
               }`}
             >
               {f.charAt(0).toUpperCase() + f.slice(1)}
             </button>
          ))}
        </div>
      </div>

      {/* Hero Cards: Daily Limit, Net Worth, Savings */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Daily Limit Card */}
        <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden group">
           <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Sparkles size={100} />
           </div>
           <div className="relative z-10">
             <p className="text-primary-100 font-medium mb-1">Daily Spending Limit</p>
             <h3 className="text-4xl font-bold mb-4">${dailyLimit.toFixed(0)}</h3>
             <div className="space-y-2">
                <div className="flex justify-between text-xs text-primary-200">
                  <span>Spent: ${spentToday.toFixed(0)}</span>
                  <span>Left: ${(dailyLimit - spentToday).toFixed(0)}</span>
                </div>
                <div className="w-full bg-black/20 rounded-full h-2 overflow-hidden">
                   <div 
                      className="bg-white h-full rounded-full transition-all duration-1000" 
                      style={{ width: `${Math.min(100, (spentToday / dailyLimit) * 100)}%` }}
                   />
                </div>
                <p className="text-xs text-primary-200 mt-2">
                   {spentToday > dailyLimit ? "Whoops! You're over limit today." : "You're doing great!"}
                </p>
             </div>
           </div>
        </div>

        {/* Net Worth Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border-t-4 border-primary-500 border-x border-b border-gray-100 dark:border-gray-700 flex flex-col justify-between hover:shadow-md transition-shadow">
           <div>
             <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
                <Landmark size={18} />
                <span className="font-medium">Total Net Worth</span>
             </div>
             <h3 className="text-3xl font-bold text-gray-900 dark:text-gray-100">${netWorth.toLocaleString()}</h3>
           </div>
           <div className="mt-4 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {accounts.map(acc => (
                <div key={acc.id} className="flex-shrink-0 px-3 py-1 bg-gray-50 dark:bg-gray-700 rounded-md text-xs font-medium text-gray-600 dark:text-gray-300 border border-gray-100 dark:border-gray-600">
                   {acc.name}: ${acc.balance}
                </div>
              ))}
           </div>
           <Link to="/accounts" className="text-primary-600 dark:text-primary-400 text-sm font-medium hover:underline flex items-center gap-1 mt-2">
              Manage Accounts <ArrowRight size={14}/>
           </Link>
        </div>

        {/* Monthly Summary */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border-t-4 border-primary-500 border-x border-b border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow">
           <div className="flex justify-between items-start mb-6">
              <div>
                 <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Monthly Savings</p>
                 <h3 className={`text-2xl font-bold ${income - expense >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                    ${(income - expense).toLocaleString()}
                 </h3>
              </div>
              <div className={`p-2 rounded-lg ${income - expense >= 0 ? 'bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400'}`}>
                 {income - expense >= 0 ? <TrendingUp size={24} /> : <TrendingDown size={24} />}
              </div>
           </div>
           <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                 <p className="text-xs text-gray-500 dark:text-gray-400">Income</p>
                 <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">${income.toLocaleString()}</p>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                 <p className="text-xs text-gray-500 dark:text-gray-400">Expense</p>
                 <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">${expense.toLocaleString()}</p>
              </div>
           </div>
        </div>
      </div>

      {/* Main Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Line Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-gray-800 dark:text-gray-100">Analytics</h3>
            <div className="flex items-center gap-2">
               <div className="flex items-center gap-1 text-xs text-gray-500"><div className="w-3 h-3 bg-primary-500 rounded-full"></div> Income</div>
               <div className="flex items-center gap-1 text-xs text-gray-500"><div className="w-3 h-3 bg-pink-500 rounded-full"></div> Expense</div>
            </div>
          </div>
          <div className="h-72">
             <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                   <defs>
                      <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                         <stop offset="5%" stopColor="var(--color-primary-500)" stopOpacity={0.1}/>
                         <stop offset="95%" stopColor="var(--color-primary-500)" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                         <stop offset="5%" stopColor="#ec4899" stopOpacity={0.1}/>
                         <stop offset="95%" stopColor="#ec4899" stopOpacity={0}/>
                      </linearGradient>
                   </defs>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" className="dark:opacity-10"/>
                   <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                   <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                   <Tooltip 
                      contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                      cursor={{stroke: '#e5e7eb', strokeWidth: 1}}
                   />
                   <Area type="monotone" dataKey="income" stroke="var(--color-primary-500)" strokeWidth={3} fillOpacity={1} fill="url(#colorIncome)" />
                   <Area type="monotone" dataKey="expense" stroke="#ec4899" strokeWidth={3} fillOpacity={1} fill="url(#colorExpense)" />
                </AreaChart>
             </ResponsiveContainer>
          </div>
        </div>

        {/* Category Pie */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-2">Spending Breakdown</h3>
          <div className="h-64 relative">
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                   <Pie
                      data={pieData}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                   >
                      {pieData.map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                      ))}
                   </Pie>
                   <Tooltip contentStyle={{borderRadius: '8px'}} />
                </PieChart>
             </ResponsiveContainer>
             {/* Center Text */}
             <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-center">
                   <p className="text-xs text-gray-400">Total Spent</p>
                   <p className="text-xl font-bold text-gray-800 dark:text-gray-100">${expense.toLocaleString()}</p>
                </div>
             </div>
          </div>
          <div className="space-y-2 mt-2 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
             {pieData.map((entry, index) => (
                <div key={entry.name} className="flex justify-between items-center text-sm">
                   <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{backgroundColor: COLORS[index % COLORS.length]}}></div>
                      <span className="text-gray-600 dark:text-gray-400">{entry.name}</span>
                   </div>
                   <span className="font-medium text-gray-800 dark:text-gray-200">${entry.value}</span>
                </div>
             ))}
          </div>
        </div>
      </div>

      {/* AI Advice Section - Compact */}
      <div className="bg-gradient-to-r from-primary-50 to-purple-50 dark:from-gray-800 dark:to-gray-800 border-l-4 border-primary-500 p-6 rounded-r-2xl shadow-sm transition-all">
         <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
            <h3 className="flex items-center gap-2 font-bold text-gray-900 dark:text-gray-100">
               <Sparkles className="text-primary-600" size={20} /> Smart Insights
            </h3>
            {!aiAdvice && !loadingAi && (
                <button 
                  onClick={generateAdvice}
                  className="px-4 py-2 bg-white dark:bg-gray-700 text-primary-600 dark:text-primary-400 rounded-lg text-sm font-medium shadow-sm hover:shadow transition-all flex items-center gap-2"
                >
                    <Sparkles size={16}/> Generate Analysis
                </button>
            )}
            {aiAdvice && (
                 <button 
                  onClick={generateAdvice}
                  className="p-2 text-gray-500 hover:text-primary-600 rounded-full hover:bg-white/50 transition-all"
                  title="Refresh Analysis"
                >
                    <RefreshCw size={18} className={loadingAi ? 'animate-spin' : ''}/>
                </button>
            )}
         </div>
         
         {loadingAi ? (
            <div className="flex items-center gap-2 text-primary-600 py-4">
                <Loader2 className="animate-spin" size={18} />
                <span className="text-sm">Analyzing your financial health...</span>
            </div>
         ) : aiAdvice ? (
            <div className="prose prose-sm prose-indigo dark:prose-invert max-w-none animate-in fade-in slide-in-from-bottom-2">
               <div className="whitespace-pre-wrap text-gray-700 dark:text-gray-300">{aiAdvice}</div>
            </div>
         ) : (
            <p className="text-gray-500 dark:text-gray-400 text-sm">
                Get personalized financial advice based on your recent spending habits. 
            </p>
         )}
      </div>

      {/* Recent Transactions */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
         <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
            <h3 className="font-bold text-gray-900 dark:text-gray-100">Recent Transactions</h3>
            <Link to="/expenses" className="text-sm text-primary-600 dark:text-primary-400 hover:underline">View All</Link>
         </div>
         <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {transactions.slice(0, 5).map((t) => (
               <div key={t.id} className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <div className="flex items-center gap-4">
                     <div className={`p-3 rounded-full ${t.type === 'income' ? 'bg-green-100 text-green-600 dark:bg-green-900/30' : 'bg-red-100 text-red-600 dark:bg-red-900/30'}`}>
                        {getIcon(t.category)}
                     </div>
                     <div>
                        <p className="font-medium text-gray-900 dark:text-gray-100">{t.description}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(t.date).toLocaleDateString()} • {t.category}</p>
                     </div>
                  </div>
                  <span className={`font-bold ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                     {t.type === 'income' ? '+' : '-'}${t.amount.toFixed(2)}
                  </span>
               </div>
            ))}
            {transactions.length === 0 && (
               <div className="p-8 text-center text-gray-500 dark:text-gray-400">No transactions yet.</div>
            )}
         </div>
      </div>
    </div>
  );
};