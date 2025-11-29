import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { 
  LayoutDashboard, 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  LogOut, 
  User as UserIcon, 
  Landmark, 
  Menu, 
  X,
  Sun,
  Moon,
  Palette
} from 'lucide-react';
import { ThemeColor } from '../../types';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const { mode, toggleMode, color, setColor } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { label: 'Accounts', path: '/accounts', icon: <Landmark size={20} /> },
    { label: 'Incomes', path: '/incomes', icon: <TrendingUp size={20} /> },
    { label: 'Expenses', path: '/expenses', icon: <TrendingDown size={20} /> },
  ];

  const colors: ThemeColor[] = ['blue', 'green', 'purple', 'orange'];

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {/* Sidebar - Desktop */}
      <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 hidden md:flex flex-col z-20 shadow-sm">
        <div className="p-6 border-b border-gray-100 dark:border-gray-700">
          <h1 className="text-2xl font-bold text-primary-600 dark:text-primary-400 flex items-center gap-2">
            <Wallet className="text-primary-600 dark:text-primary-400" /> FinTrack
          </h1>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                location.pathname === item.path
                  ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 font-medium translate-x-1'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:translate-x-1'
              }`}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Theme Controls */}
        <div className="p-4 border-t border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
             <button 
                onClick={toggleMode}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors"
                title="Toggle Dark Mode"
             >
                {mode === 'light' ? <Moon size={20} /> : <Sun size={20} />}
             </button>
             
             <div className="relative">
               <button 
                  onClick={() => setShowColorPicker(!showColorPicker)}
                  className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors flex items-center gap-2"
                  title="Change Theme Color"
               >
                 <Palette size={20} />
               </button>
               {showColorPicker && (
                 <div className="absolute bottom-10 right-0 bg-white dark:bg-gray-800 shadow-xl rounded-lg p-2 flex gap-2 border border-gray-200 dark:border-gray-700 animate-in fade-in zoom-in duration-200">
                    {colors.map(c => (
                      <button 
                        key={c}
                        onClick={() => { setColor(c); setShowColorPicker(false); }}
                        className={`w-6 h-6 rounded-full border-2 ${color === c ? 'border-gray-900 dark:border-white scale-110' : 'border-transparent'}`}
                        style={{ backgroundColor: `var(--color-primary-500)` }} 
                      >
                         <div className={`w-full h-full rounded-full ${c === 'blue' ? 'bg-blue-500' : c === 'green' ? 'bg-green-500' : c === 'purple' ? 'bg-purple-500' : 'bg-orange-500'}`}></div>
                      </button>
                    ))}
                 </div>
               )}
             </div>
          </div>

          <div className="flex items-center gap-3 px-4 py-3 mb-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center text-primary-600 dark:text-primary-300">
              <UserIcon size={16} />
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{user?.name}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors text-sm"
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 w-full bg-white dark:bg-gray-800 z-30 border-b border-gray-200 dark:border-gray-700 p-4 flex justify-between items-center transition-colors duration-300">
        <h1 className="text-xl font-bold text-primary-600 dark:text-primary-400 flex items-center gap-2">
          <Wallet size={24} /> FinTrack
        </h1>
        <div className="flex items-center gap-2">
            <button onClick={toggleMode} className="text-gray-600 dark:text-gray-300 p-2">
               {mode === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-gray-600 dark:text-gray-300 p-2">
            {mobileMenuOpen ? <X size={24}/> : <Menu size={24}/>}
            </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-gray-900/50 z-20 md:hidden" onClick={() => setMobileMenuOpen(false)}></div>
      )}
      
      {/* Mobile Sidebar */}
      <div className={`fixed top-0 left-0 h-full w-64 bg-white dark:bg-gray-800 z-30 transform transition-transform duration-300 md:hidden ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between">
           <span className="font-bold text-lg text-primary-600 dark:text-primary-400">Menu</span>
           <button onClick={() => setMobileMenuOpen(false)}><X className="text-gray-500"/></button>
        </div>
        <nav className="p-4 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg ${
                location.pathname === item.path
                  ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
          <div className="border-t border-gray-100 dark:border-gray-700 my-4 pt-4">
            <p className="px-4 text-sm text-gray-400 mb-2">Theme</p>
            <div className="flex gap-4 px-4">
                {colors.map(c => (
                  <button 
                    key={c}
                    onClick={() => setColor(c)}
                    className={`w-8 h-8 rounded-full border-2 ${color === c ? 'border-gray-900 dark:border-white' : 'border-transparent'}`}
                  >
                     <div className={`w-full h-full rounded-full bg-${c === 'blue' ? 'blue' : c === 'green' ? 'green' : c === 'purple' ? 'purple' : 'orange'}-500`}></div>
                  </button>
                ))}
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 text-red-600 dark:text-red-400 w-full mt-4">
             <LogOut size={20} /> Sign Out
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 mt-16 md:mt-0 overflow-y-auto">
        <div className="max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
          {children}
        </div>
      </main>

      {/* Bottom Nav Mobile */}
      <div className="md:hidden fixed bottom-0 w-full bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex justify-around p-3 z-10 safe-area-bottom">
         {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-1 ${
                location.pathname === item.path ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400 dark:text-gray-500'
              }`}
            >
              {item.icon}
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          ))}
      </div>
    </div>
  );
};