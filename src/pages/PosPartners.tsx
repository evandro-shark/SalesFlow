import React, { useEffect, useState } from 'react';
import { Plus, Search, MapPin, Phone, Store, MessageCircle, X, FileText, ArrowUpRight, ArrowDownLeft, DollarSign, LayoutGrid, List, BarChart3 } from 'lucide-react';
import { formatCurrency, formatDate, cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useNavigate } from 'react-router-dom';

type Customer = {
  id: number;
  name: string;
  type: 'individual' | 'pos';
  phone: string;
  address: string;
  notes: string;
  balance: number;
};

type Transaction = {
  id: number;
  type: 'sale' | 'payment' | 'adjustment';
  amount: number;
  description: string;
  date: string;
};

export default function PosPartners() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeTab, setActiveTab] = useState<'list' | 'reports'>('list');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerTransactions, setCustomerTransactions] = useState<Transaction[]>([]);
  
  const [newCustomer, setNewCustomer] = useState({
    name: '',
    type: 'pos', // Hardcoded to POS
    phone: '',
    address: '',
    notes: ''
  });

  useEffect(() => {
    fetchCustomers();
  }, []);

  useEffect(() => {
    if (selectedCustomer) {
      fetch(`/api/customers/${selectedCustomer.id}/transactions`)
        .then(res => res.json())
        .then(setCustomerTransactions);
    }
  }, [selectedCustomer]);

  const fetchCustomers = () => {
    fetch('/api/customers')
      .then(res => res.json())
      .then(data => setCustomers(data.filter((c: Customer) => c.type === 'pos')));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newCustomer, type: 'pos' })
    });
    setIsModalOpen(false);
    setNewCustomer({ name: '', type: 'pos', phone: '', address: '', notes: '' });
    fetchCustomers();
  };

  const getWhatsAppLink = (phone: string, name: string, balance: number) => {
    const cleanPhone = phone.replace(/\D/g, '');
    if (!cleanPhone) return '#';
    
    const message = balance > 0 
      ? `Olá parceiro ${name}, tudo bem? Estou passando para lembrar do saldo pendente de ${formatCurrency(balance)}.`
      : `Olá parceiro ${name}, tudo bem? Passando para avisar das novidades para reabastecimento!`;
      
    return `https://wa.me/55${cleanPhone}?text=${encodeURIComponent(message)}`;
  };

  const filteredCustomers = customers.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) || 
                          c.address?.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  const topDebtors = customers
    .filter(c => c.balance > 0)
    .sort((a, b) => b.balance - a.balance)
    .slice(0, 5)
    .map(c => ({ name: c.name, balance: c.balance }));

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-serif font-bold text-[#8B4513]">Pontos de Venda</h2>
          <p className="text-slate-500">Gerencie seus parceiros e revendedores.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-white p-1 rounded-lg border border-slate-200 flex">
            <button
              onClick={() => setActiveTab('list')}
              className={cn(
                "px-3 py-2 rounded-md transition-colors text-sm font-medium",
                activeTab === 'list' ? "bg-slate-100 text-[#8B4513]" : "text-slate-500 hover:text-slate-700"
              )}
            >
              Lista
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={cn(
                "px-3 py-2 rounded-md transition-colors text-sm font-medium flex items-center gap-2",
                activeTab === 'reports' ? "bg-slate-100 text-[#8B4513]" : "text-slate-500 hover:text-slate-700"
              )}
            >
              <BarChart3 size={16} /> Relatórios
            </button>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-[#8B4513] text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-[#6d360f] transition-colors shadow-sm"
          >
            <Plus size={20} />
            Novo Parceiro
          </button>
        </div>
      </div>

      {activeTab === 'reports' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#EAD6D6]">
            <h3 className="text-lg font-bold text-slate-800 mb-6">Maiores Devedores (PDV)</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topDebtors} layout="vertical" margin={{ left: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tickFormatter={(val) => `R$${val}`} />
                  <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 12}} />
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  <Bar dataKey="balance" fill="#e11d48" radius={[0, 4, 4, 0]} name="Saldo Devedor" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="bg-white p-3 rounded-2xl shadow-sm border border-[#EAD6D6] flex items-center gap-3 flex-1">
              <Search className="text-slate-400" />
              <input 
                type="text" 
                placeholder="Buscar por nome ou endereço..." 
                className="flex-1 outline-none text-slate-700 placeholder:text-slate-400"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            
            <div className="flex items-center gap-2">
              <div className="bg-white p-1 rounded-xl border border-[#EAD6D6] shadow-sm flex h-full items-center">
                <button
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    "p-2 rounded-lg transition-colors",
                    viewMode === 'grid' ? "bg-slate-100 text-[#8B4513]" : "text-slate-400 hover:text-slate-600"
                  )}
                  title="Visualização em Grade"
                >
                  <LayoutGrid size={20} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={cn(
                    "p-2 rounded-lg transition-colors",
                    viewMode === 'list' ? "bg-slate-100 text-[#8B4513]" : "text-slate-400 hover:text-slate-600"
                  )}
                  title="Visualização em Lista"
                >
                  <List size={20} />
                </button>
              </div>
            </div>
          </div>

          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCustomers.map(customer => (
                <motion.div 
                  key={customer.id}
                  layoutId={`customer-${customer.id}`}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white p-5 rounded-2xl shadow-sm border border-[#EAD6D6] hover:shadow-md transition-all cursor-pointer group"
                  onClick={() => setSelectedCustomer(customer)}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-purple-100 text-purple-700">
                        <Store size={20} />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800 group-hover:text-[#8B4513] transition-colors">{customer.name}</h3>
                        <span className="text-xs uppercase tracking-wider text-slate-500 font-medium">
                          Ponto de Venda
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm text-slate-600 mb-4">
                    {customer.phone && (
                      <div className="flex items-center gap-2">
                        <Phone size={14} className="text-slate-400" />
                        {customer.phone}
                      </div>
                    )}
                    {customer.address && (
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-slate-400" />
                        {customer.address}
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-slate-500 text-sm">Saldo Devedor:</span>
                    <span className={cn(
                      "font-bold text-lg",
                      customer.balance > 0 ? "text-rose-600" : "text-emerald-600"
                    )}>
                      {formatCurrency(customer.balance)}
                    </span>
                  </div>
                  
                  <div className="mt-4 grid grid-cols-2 gap-2" onClick={e => e.stopPropagation()}>
                     <TransactionButton customer={customer} type="sale" onUpdate={fetchCustomers} />
                     <TransactionButton customer={customer} type="payment" onUpdate={fetchCustomers} />
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-[#EAD6D6] overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="p-4 font-bold text-slate-700">Nome</th>
                    <th className="p-4 font-bold text-slate-700">Contato</th>
                    <th className="p-4 font-bold text-slate-700">Saldo</th>
                    <th className="p-4 font-bold text-slate-700 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCustomers.length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-slate-400">
                        Nenhum parceiro encontrado.
                      </td>
                    </tr>
                  )}
                  {filteredCustomers.map(customer => (
                    <tr 
                      key={customer.id} 
                      className="hover:bg-slate-50 transition-colors cursor-pointer"
                      onClick={() => setSelectedCustomer(customer)}
                    >
                      <td className="p-4">
                        <div className="font-bold text-slate-800">{customer.name}</div>
                        <div className="text-xs text-slate-500">{customer.address}</div>
                      </td>
                      <td className="p-4 text-slate-600">
                        {customer.phone || '-'}
                      </td>
                      <td className="p-4">
                        <span className={cn(
                          "font-bold",
                          customer.balance > 0 ? "text-rose-600" : "text-emerald-600"
                        )}>
                          {formatCurrency(customer.balance)}
                        </span>
                      </td>
                      <td className="p-4 text-right" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-end gap-2">
                          <TransactionButton customer={customer} type="sale" onUpdate={fetchCustomers} compact />
                          <TransactionButton customer={customer} type="payment" onUpdate={fetchCustomers} compact />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* Customer Details Drawer */}
      <AnimatePresence>
        {selectedCustomer && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCustomer(null)}
              className="fixed inset-0 bg-black/20 z-40 backdrop-blur-sm"
            />
            <motion.div 
              layoutId={`customer-${selectedCustomer.id}`}
              className="fixed inset-y-0 right-0 w-full md:w-[480px] bg-white shadow-2xl z-50 p-6 overflow-y-auto border-l border-[#EAD6D6]"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-serif font-bold text-[#8B4513]">Detalhes do Parceiro</h2>
                <button 
                  onClick={() => setSelectedCustomer(null)}
                  className="p-2 hover:bg-slate-100 rounded-full text-slate-500"
                >
                  <X />
                </button>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl bg-purple-100 text-purple-700">
                    <Store />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-800">{selectedCustomer.name}</h3>
                    <p className="text-slate-500">Ponto de Venda</p>
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl space-y-3">
                  <div className="flex items-center gap-3 text-slate-700">
                    <Phone size={18} className="text-slate-400" />
                    <span>{selectedCustomer.phone || 'Sem telefone'}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-700">
                    <MapPin size={18} className="text-slate-400" />
                    <span>{selectedCustomer.address || 'Sem endereço'}</span>
                  </div>
                  {selectedCustomer.phone && (
                    <a 
                      href={getWhatsAppLink(selectedCustomer.phone, selectedCustomer.name, selectedCustomer.balance)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 w-full bg-[#25D366] text-white py-2 rounded-lg font-bold hover:bg-[#128C7E] transition-colors"
                    >
                      <MessageCircle size={20} />
                      Conversar no WhatsApp
                    </a>
                  )}
                </div>

                <div>
                  <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                    <FileText size={20} />
                    Extrato Financeiro
                  </h4>
                  <div className="space-y-4 relative before:absolute before:inset-y-0 before:left-2 before:w-0.5 before:bg-slate-100">
                    {customerTransactions.map((t, idx) => (
                      <div key={idx} className="relative pl-8">
                        <div className={cn(
                          "absolute left-0 top-1 w-4 h-4 rounded-full border-2 bg-white",
                          t.type === 'sale' ? "border-rose-500" : "border-emerald-500"
                        )} />
                        <div className="bg-white border border-slate-100 p-3 rounded-xl shadow-sm">
                          <div className="flex justify-between items-start mb-1">
                            <span className={cn(
                              "text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded",
                              t.type === 'sale' ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"
                            )}>
                              {t.type === 'sale' ? 'Compra' : 'Pagamento'}
                            </span>
                            <span className="text-xs text-slate-400">{formatDate(t.date)}</span>
                          </div>
                          <p className="text-slate-700 font-medium mb-1">{t.description}</p>
                          <div className="flex items-center gap-1">
                            {t.type === 'sale' ? <ArrowUpRight size={16} className="text-rose-500" /> : <ArrowDownLeft size={16} className="text-emerald-500" />}
                            <span className={cn(
                              "font-bold",
                              t.type === 'sale' ? "text-rose-600" : "text-emerald-600"
                            )}>
                              {formatCurrency(t.amount)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                    {customerTransactions.length === 0 && (
                      <p className="text-slate-400 text-sm pl-8">Nenhuma transação registrada.</p>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* New Partner Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl"
            >
              <h3 className="text-xl font-bold text-[#8B4513] mb-4">Novo Parceiro (PDV)</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nome do Estabelecimento</label>
                  <input 
                    required
                    className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#8B4513]/20 outline-none"
                    value={newCustomer.name}
                    onChange={e => setNewCustomer({...newCustomer, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Telefone</label>
                  <input 
                    className="w-full p-2 border border-slate-200 rounded-lg outline-none"
                    placeholder="(00) 00000-0000"
                    value={newCustomer.phone}
                    onChange={e => setNewCustomer({...newCustomer, phone: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Endereço</label>
                  <input 
                    className="w-full p-2 border border-slate-200 rounded-lg outline-none"
                    value={newCustomer.address}
                    onChange={e => setNewCustomer({...newCustomer, address: e.target.value})}
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button 
                    type="button" 
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit" 
                    className="flex-1 py-2 bg-[#8B4513] text-white rounded-lg hover:bg-[#6d360f]"
                  >
                    Salvar
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function TransactionButton({ customer, type, onUpdate, compact = false }: { customer: Customer, type: 'sale' | 'payment', onUpdate: () => void, compact?: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [amount, setAmount] = useState('');
  const [desc, setDesc] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer_id: customer.id,
        type,
        amount: parseFloat(amount),
        description: desc || (type === 'sale' ? 'Venda Avulsa' : 'Pagamento')
      })
    });
    setIsOpen(false);
    setAmount('');
    setDesc('');
    onUpdate();
  };

  const handleSaleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (type === 'sale') {
      setShowOptions(true);
    } else {
      setIsOpen(true);
    }
  };

  return (
    <>
      <button 
        onClick={handleSaleClick}
        className={cn(
          "rounded-lg font-medium transition-colors flex items-center justify-center gap-2",
          compact ? "p-2" : "py-2 px-3 text-sm",
          type === 'sale' 
            ? "bg-rose-50 text-rose-700 hover:bg-rose-100" 
            : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
        )}
        title={type === 'sale' ? "Nova Venda" : "Receber Pagamento"}
      >
        {type === 'sale' ? <Plus size={16} /> : <DollarSign size={16} />}
        {!compact && (type === 'sale' ? 'Venda' : 'Receber')}
      </button>

      {/* Sale Options Modal */}
      <AnimatePresence>
        {showOptions && type === 'sale' && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={(e) => { e.stopPropagation(); setShowOptions(false); }}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl"
              onClick={e => e.stopPropagation()}
            >
              <h3 className="text-lg font-bold mb-4 text-center text-[#8B4513]">Como deseja registrar a venda?</h3>
              <div className="grid grid-cols-1 gap-3">
                <button
                  onClick={() => navigate(`/sales?customerId=${customer.id}`)}
                  className="flex items-center gap-4 p-4 rounded-xl border border-rose-100 bg-rose-50 hover:bg-rose-100 transition-colors text-left group"
                >
                  <div className="bg-white p-3 rounded-full text-rose-600 shadow-sm group-hover:scale-110 transition-transform">
                    <Store size={24} />
                  </div>
                  <div>
                    <span className="block font-bold text-rose-900">Ir para o PDV</span>
                    <span className="text-xs text-rose-700">Selecionar produtos do catálogo</span>
                  </div>
                </button>

                <button
                  onClick={() => { setShowOptions(false); setIsOpen(true); }}
                  className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 bg-slate-50 hover:bg-slate-100 transition-colors text-left group"
                >
                  <div className="bg-white p-3 rounded-full text-slate-600 shadow-sm group-hover:scale-110 transition-transform">
                    <DollarSign size={24} />
                  </div>
                  <div>
                    <span className="block font-bold text-slate-800">Venda Rápida</span>
                    <span className="text-xs text-slate-500">Apenas valor (sem produtos)</span>
                  </div>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Manual Entry Modal */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={(e) => e.stopPropagation()}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl"
              onClick={e => e.stopPropagation()}
            >
              <h3 className="text-lg font-bold mb-4">
                {type === 'sale' ? `Venda Rápida para ${customer.name}` : `Receber de ${customer.name}`}
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Valor (R$)</label>
                  <input 
                    type="number"
                    step="0.01"
                    required
                    autoFocus
                    className="w-full p-2 border border-slate-200 rounded-lg text-lg font-bold outline-none focus:ring-2 focus:ring-blue-500/20"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Descrição (Opcional)</label>
                  <input 
                    className="w-full p-2 border border-slate-200 rounded-lg outline-none"
                    placeholder={type === 'sale' ? "Ex: Reposição de estoque" : "Ex: Pagamento da semana"}
                    value={desc}
                    onChange={e => setDesc(e.target.value)}
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button 
                    type="button" 
                    onClick={() => setIsOpen(false)}
                    className="flex-1 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit" 
                    className={cn(
                      "flex-1 py-2 text-white rounded-lg",
                      type === 'sale' ? "bg-rose-600 hover:bg-rose-700" : "bg-emerald-600 hover:bg-emerald-700"
                    )}
                  >
                    Confirmar
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
