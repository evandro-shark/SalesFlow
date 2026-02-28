import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, ShoppingBag, Calendar, PieChart, Menu, X, ShoppingCart, LogOut, User, Store, Package, Box, Activity } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function Layout({ children }: { children: React.ReactNode }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const location = useLocation();

  // Mock user data - In a real app, this would come from an auth context
  const user = {
    name: 'Evandro',
    email: 'evandro.trab@gmail.com',
    avatar: 'ET'
  };

  const navItems = [
    { icon: LayoutDashboard, label: 'Painel', path: '/' },
    { icon: ShoppingCart, label: 'Nova Venda', path: '/sales' },
    { icon: Users, label: 'Clientes', path: '/customers' },
    { icon: Store, label: 'Pontos de Venda', path: '/pos-partners' },
    { icon: ShoppingBag, label: 'Produção', path: '/production' },
    { icon: Package, label: 'Compras', path: '/purchases' },
    { icon: Box, label: 'Estoque', path: '/inventory' },
    { icon: Calendar, label: 'Agenda', path: '/schedule' },
    { icon: PieChart, label: 'Financeiro', path: '/finance' },
  ];

  const UserStatus = ({ mobile = false }: { mobile?: boolean }) => (
    <div className={cn(
      "mt-auto border-t border-slate-200 p-4",
      mobile ? "mt-4" : ""
    )}>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold border border-blue-200">
          {user.avatar}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-slate-900 truncate">{user.name}</p>
          <p className="text-xs text-slate-500 truncate">{user.email}</p>
        </div>
        <button 
          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
          title="Sair"
        >
          <LogOut size={18} />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-64 fixed inset-y-0 bg-white border-r border-slate-200 z-50">
        <div className="p-6 border-b border-slate-200">
          <h1 className="text-2xl font-bold text-blue-600 flex items-center gap-2">
            <Activity className="text-blue-600" size={28} /> SalesFlow
          </h1>
        </div>
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                  isActive 
                    ? "bg-blue-50 text-blue-600 font-medium shadow-sm" 
                    : "text-slate-500 hover:bg-slate-50 hover:text-blue-600"
                )}
              >
                <Icon size={20} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <UserStatus />
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200 sticky top-0 z-40">
        <h1 className="text-xl font-bold text-blue-600 flex items-center gap-2">
          <Activity size={24} /> SalesFlow
        </h1>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-slate-600">
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden fixed inset-0 top-16 bg-white z-30 flex flex-col"
          >
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-4 rounded-xl text-lg",
                    location.pathname === item.path
                      ? "bg-blue-50 text-blue-600 font-medium"
                      : "text-slate-500"
                  )}
                >
                  <item.icon size={24} />
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="p-4 border-t border-slate-200">
              <UserStatus mobile />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="md:ml-64 p-4 md:p-8 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
