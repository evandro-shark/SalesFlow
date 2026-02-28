import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Calendar, 
  DollarSign, 
  Package, 
  Check, 
  Trash2, 
  ShoppingBag, 
  TrendingUp, 
  Clock, 
  AlertCircle,
  X,
  ChevronDown,
  ChevronUp,
  Edit2,
  Filter
} from 'lucide-react';
import { formatCurrency, formatDate, cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

type PurchaseItem = {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  total: number;
};

type Purchase = {
  id: number;
  supplier: string;
  date: string;
  status: 'pending' | 'received' | 'cancelled';
  items: PurchaseItem[];
  totalAmount: number;
  notes?: string;
};

// Mock data for purchases
const MOCK_PURCHASES: Purchase[] = [
  { 
    id: 1, 
    supplier: 'Atacadão dos Doces', 
    date: '2024-03-10', 
    status: 'received',
    totalAmount: 450.00,
    items: [
      { id: '1', name: 'Leite Condensado', quantity: 50, unit: 'un', unitPrice: 6.50, total: 325.00 },
      { id: '2', name: 'Creme de Leite', quantity: 25, unit: 'un', unitPrice: 5.00, total: 125.00 }
    ]
  },
  { 
    id: 2, 
    supplier: 'Embalagens & Cia', 
    date: '2024-03-12', 
    status: 'pending',
    totalAmount: 120.50,
    items: [
      { id: '3', name: 'Caixas para Brigadeiro', quantity: 100, unit: 'un', unitPrice: 1.205, total: 120.50 }
    ]
  },
  { 
    id: 3, 
    supplier: 'Mercado Central', 
    date: '2024-03-14', 
    status: 'pending',
    totalAmount: 85.90,
    items: [
      { id: '4', name: 'Morangos Frescos', quantity: 5, unit: 'kg', unitPrice: 17.18, total: 85.90 }
    ]
  },
];

export default function Purchases() {
  const [purchases, setPurchases] = useState<Purchase[]>(MOCK_PURCHASES);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'received' | 'cancelled'>('all');
  const [dateFilter, setDateFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [expandedRow, setExpandedRow] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);

  // New Purchase Form State
  const [newPurchase, setNewPurchase] = useState<{
    supplier: string;
    date: string;
    status: 'pending' | 'received' | 'cancelled';
    items: PurchaseItem[];
  }>({
    supplier: '',
    date: new Date().toISOString().split('T')[0],
    status: 'pending',
    items: []
  });

  // Temporary item state for the form
  const [currentItem, setCurrentItem] = useState({
    name: '',
    quantity: 1,
    unit: 'un',
    unitPrice: 0
  });

  const stats = useMemo(() => {
    const totalSpent = purchases
      .filter(p => p.status !== 'cancelled')
      .reduce((acc, curr) => acc + curr.totalAmount, 0);
    
    const pendingOrders = purchases.filter(p => p.status === 'pending').length;
    
    const monthlySpending = purchases
      .filter(p => {
        const date = new Date(p.date);
        const now = new Date();
        return date.getMonth() === now.getMonth() && 
               date.getFullYear() === now.getFullYear() &&
               p.status !== 'cancelled';
      })
      .reduce((acc, curr) => acc + curr.totalAmount, 0);

    return { totalSpent, pendingOrders, monthlySpending };
  }, [purchases]);

  const handleAddItem = () => {
    if (!currentItem.name || currentItem.quantity <= 0 || currentItem.unitPrice <= 0) return;

    const newItem: PurchaseItem = {
      id: Date.now().toString(),
      name: currentItem.name,
      quantity: currentItem.quantity,
      unit: currentItem.unit,
      unitPrice: currentItem.unitPrice,
      total: currentItem.quantity * currentItem.unitPrice
    };

    setNewPurchase(prev => ({
      ...prev,
      items: [...prev.items, newItem]
    }));

    setCurrentItem({
      name: '',
      quantity: 1,
      unit: 'un',
      unitPrice: 0
    });
  };

  const handleRemoveItem = (itemId: string) => {
    setNewPurchase(prev => ({
      ...prev,
      items: prev.items.filter(i => i.id !== itemId)
    }));
  };

  const handleEdit = (purchase: Purchase) => {
    setEditingId(purchase.id);
    setNewPurchase({
      supplier: purchase.supplier,
      date: purchase.date,
      status: purchase.status,
      items: [...purchase.items]
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setNewPurchase({ 
      supplier: '', 
      date: new Date().toISOString().split('T')[0], 
      status: 'pending', 
      items: [] 
    });
    setCurrentItem({ name: '', quantity: 1, unit: 'un', unitPrice: 0 });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPurchase.items.length === 0) {
      alert('Adicione pelo menos um item à compra.');
      return;
    }

    const totalAmount = newPurchase.items.reduce((acc, item) => acc + item.total, 0);

    if (editingId) {
      // Update existing purchase
      setPurchases(purchases.map(p => 
        p.id === editingId 
          ? { 
              ...p, 
              supplier: newPurchase.supplier,
              date: newPurchase.date,
              status: newPurchase.status as any,
              items: newPurchase.items,
              totalAmount
            } 
          : p
      ));
    } else {
      // Create new purchase
      const purchase: Purchase = {
        id: Date.now(),
        supplier: newPurchase.supplier,
        date: newPurchase.date,
        status: newPurchase.status as any,
        items: newPurchase.items,
        totalAmount
      };
      setPurchases([purchase, ...purchases]);
    }

    handleCloseModal();
  };

  const toggleStatus = (id: number) => {
    setPurchases(purchases.map(p => 
      p.id === id ? { ...p, status: p.status === 'pending' ? 'received' : 'pending' } : p
    ));
  };

  const deletePurchase = (id: number) => {
    if (confirm('Tem certeza que deseja excluir esta compra?')) {
      setPurchases(purchases.filter(p => p.id !== id));
    }
  };

  const filteredPurchases = purchases.filter(p => {
    const matchesSearch = p.supplier.toLowerCase().includes(search.toLowerCase()) ||
      p.items.some(i => i.name.toLowerCase().includes(search.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    const matchesDate = !dateFilter || p.date.startsWith(dateFilter);

    return matchesSearch && matchesStatus && matchesDate;
  });

  const calculateTotal = () => {
    return newPurchase.items.reduce((acc, item) => acc + item.total, 0);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-serif font-bold text-[#8B4513]">Compras</h2>
          <p className="text-slate-500">Gestão de fornecedores e insumos.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-[#8B4513] text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-[#6d360f] transition-colors shadow-sm"
        >
          <Plus size={20} />
          Nova Compra
        </button>
      </div>

      {/* Dashboard Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#EAD6D6] flex items-center gap-4">
          <div className="p-3 bg-rose-100 text-rose-600 rounded-xl">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Gasto Mensal</p>
            <h3 className="text-2xl font-bold text-slate-800">{formatCurrency(stats.monthlySpending)}</h3>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#EAD6D6] flex items-center gap-4">
          <div className="p-3 bg-amber-100 text-amber-600 rounded-xl">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Pedidos Pendentes</p>
            <h3 className="text-2xl font-bold text-slate-800">{stats.pendingOrders}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#EAD6D6] flex items-center gap-4">
          <div className="p-3 bg-indigo-100 text-indigo-600 rounded-xl">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Total Acumulado</p>
            <h3 className="text-2xl font-bold text-slate-800">{formatCurrency(stats.totalSpent)}</h3>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-[#EAD6D6] flex flex-col md:flex-row gap-4">
        <div className="flex-1 flex items-center gap-3 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
          <Search className="text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Buscar por fornecedor ou produto..." 
            className="flex-1 bg-transparent outline-none text-slate-700 placeholder:text-slate-400"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        
        <div className="flex gap-2">
          <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
            <Filter size={18} className="text-slate-500" />
            <select 
              className="bg-transparent outline-none text-slate-700 text-sm"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value as any)}
            >
              <option value="all">Todos os Status</option>
              <option value="pending">Pendentes</option>
              <option value="received">Recebidos</option>
              <option value="cancelled">Cancelados</option>
            </select>
          </div>

          <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
            <Calendar size={18} className="text-slate-500" />
            <input 
              type="month"
              className="bg-transparent outline-none text-slate-700 text-sm"
              value={dateFilter}
              onChange={e => setDateFilter(e.target.value)}
            />
          </div>
          
          {(statusFilter !== 'all' || dateFilter) && (
            <button 
              onClick={() => { setStatusFilter('all'); setDateFilter(''); }}
              className="px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-xl text-sm font-medium transition-colors"
            >
              Limpar
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-[#EAD6D6] overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="p-4 font-bold text-slate-700 w-10"></th>
              <th className="p-4 font-bold text-slate-700">Data</th>
              <th className="p-4 font-bold text-slate-700">Fornecedor</th>
              <th className="p-4 font-bold text-slate-700">Resumo</th>
              <th className="p-4 font-bold text-slate-700">Valor Total</th>
              <th className="p-4 font-bold text-slate-700">Status</th>
              <th className="p-4 font-bold text-slate-700 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredPurchases.length === 0 && (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-400">
                  Nenhuma compra encontrada com os filtros atuais.
                </td>
              </tr>
            )}
            {filteredPurchases.map(purchase => (
              <React.Fragment key={purchase.id}>
                <tr className="hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => setExpandedRow(expandedRow === purchase.id ? null : purchase.id)}>
                  <td className="p-4 text-slate-400">
                    {expandedRow === purchase.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </td>
                  <td className="p-4 text-slate-600 flex items-center gap-2">
                    <Calendar size={16} className="text-slate-400" />
                    {formatDate(purchase.date)}
                  </td>
                  <td className="p-4 font-medium text-slate-800">{purchase.supplier}</td>
                  <td className="p-4 text-slate-600 text-sm">
                    {purchase.items.length} itens ({purchase.items.map(i => i.name).slice(0, 2).join(', ')}{purchase.items.length > 2 ? '...' : ''})
                  </td>
                  <td className="p-4 font-bold text-rose-600">
                    {formatCurrency(purchase.totalAmount)}
                  </td>
                  <td className="p-4">
                    <span className={cn(
                      "px-2 py-1 rounded text-xs font-bold uppercase tracking-wider flex items-center gap-1 w-fit",
                      purchase.status === 'pending' ? "bg-amber-100 text-amber-700" : 
                      purchase.status === 'received' ? "bg-emerald-100 text-emerald-700" :
                      "bg-slate-100 text-slate-700"
                    )}>
                      {purchase.status === 'pending' ? 'Pendente' : 
                       purchase.status === 'received' ? 'Recebido' : 'Cancelado'}
                    </span>
                  </td>
                  <td className="p-4 text-right" onClick={e => e.stopPropagation()}>
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => toggleStatus(purchase.id)}
                        className={cn(
                          "p-2 rounded-lg transition-colors",
                          purchase.status === 'pending' 
                            ? "text-emerald-600 hover:bg-emerald-50" 
                            : "text-amber-600 hover:bg-amber-50"
                        )}
                        title={purchase.status === 'pending' ? "Marcar como Recebido" : "Marcar como Pendente"}
                      >
                        {purchase.status === 'pending' ? <Check size={18} /> : <Package size={18} />}
                      </button>
                      <button 
                        onClick={() => handleEdit(purchase)}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Editar"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => deletePurchase(purchase.id)}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Excluir"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
                {expandedRow === purchase.id && (
                  <tr className="bg-slate-50/50">
                    <td colSpan={7} className="p-4 pl-14">
                      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                        <h4 className="font-bold text-slate-700 mb-3 text-sm uppercase tracking-wider">Itens da Compra</h4>
                        <table className="w-full text-sm">
                          <thead className="text-slate-500 border-b border-slate-100">
                            <tr>
                              <th className="pb-2 text-left font-medium">Produto</th>
                              <th className="pb-2 text-right font-medium">Qtd</th>
                              <th className="pb-2 text-right font-medium">Preço Unit.</th>
                              <th className="pb-2 text-right font-medium">Total</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50">
                            {purchase.items.map(item => (
                              <tr key={item.id}>
                                <td className="py-2 text-slate-700">{item.name}</td>
                                <td className="py-2 text-right text-slate-600">{item.quantity} {item.unit}</td>
                                <td className="py-2 text-right text-slate-600">{formatCurrency(item.unitPrice)}</td>
                                <td className="py-2 text-right font-medium text-slate-800">{formatCurrency(item.total)}</td>
                              </tr>
                            ))}
                          </tbody>
                          <tfoot className="border-t border-slate-100">
                            <tr>
                              <td colSpan={3} className="pt-3 text-right font-bold text-slate-700">Total da Nota:</td>
                              <td className="pt-3 text-right font-bold text-rose-600 text-lg">{formatCurrency(purchase.totalAmount)}</td>
                            </tr>
                          </tfoot>
                        </table>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* New/Edit Purchase Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white rounded-2xl p-6 w-full max-w-2xl shadow-xl my-8"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-[#8B4513]">
                  {editingId ? 'Editar Compra' : 'Nova Compra'}
                </h3>
                <button onClick={handleCloseModal} className="text-slate-400 hover:text-slate-600">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Header Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Fornecedor</label>
                    <input 
                      required
                      className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:border-[#8B4513]"
                      placeholder="Ex: Mercado Atacadista"
                      value={newPurchase.supplier}
                      onChange={e => setNewPurchase({...newPurchase, supplier: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Data do Pedido</label>
                    <input 
                      type="date"
                      required
                      className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:border-[#8B4513]"
                      value={newPurchase.date}
                      onChange={e => setNewPurchase({...newPurchase, date: e.target.value})}
                    />
                  </div>
                </div>

                {/* Items Section */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <h4 className="font-bold text-slate-700 mb-3 flex items-center gap-2">
                    <ShoppingBag size={18} />
                    Itens do Pedido
                  </h4>
                  
                  {/* Add Item Form */}
                  <div className="grid grid-cols-12 gap-2 mb-4 items-end">
                    <div className="col-span-5">
                      <label className="text-xs font-medium text-slate-500 mb-1 block">Produto</label>
                      <input 
                        className="w-full p-2 border border-slate-200 rounded-lg text-sm"
                        placeholder="Nome do item"
                        value={currentItem.name}
                        onChange={e => setCurrentItem({...currentItem, name: e.target.value})}
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="text-xs font-medium text-slate-500 mb-1 block">Qtd</label>
                      <input 
                        type="number"
                        min="0.1"
                        step="0.1"
                        className="w-full p-2 border border-slate-200 rounded-lg text-sm"
                        value={currentItem.quantity}
                        onChange={e => setCurrentItem({...currentItem, quantity: parseFloat(e.target.value)})}
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="text-xs font-medium text-slate-500 mb-1 block">Unid.</label>
                      <select 
                        className="w-full p-2 border border-slate-200 rounded-lg text-sm"
                        value={currentItem.unit}
                        onChange={e => setCurrentItem({...currentItem, unit: e.target.value})}
                      >
                        <option value="un">un</option>
                        <option value="kg">kg</option>
                        <option value="l">l</option>
                        <option value="cx">cx</option>
                        <option value="pct">pct</option>
                      </select>
                    </div>
                    <div className="col-span-2">
                      <label className="text-xs font-medium text-slate-500 mb-1 block">R$ Unit.</label>
                      <input 
                        type="number"
                        min="0"
                        step="0.01"
                        className="w-full p-2 border border-slate-200 rounded-lg text-sm"
                        value={currentItem.unitPrice}
                        onChange={e => setCurrentItem({...currentItem, unitPrice: parseFloat(e.target.value)})}
                      />
                    </div>
                    <div className="col-span-1">
                      <button 
                        type="button"
                        onClick={handleAddItem}
                        className="w-full p-2 bg-[#8B4513] text-white rounded-lg hover:bg-[#6d360f] flex items-center justify-center"
                      >
                        <Plus size={18} />
                      </button>
                    </div>
                  </div>

                  {/* Items List */}
                  {newPurchase.items.length > 0 ? (
                    <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                      <table className="w-full text-sm">
                        <thead className="bg-slate-50 text-slate-500">
                          <tr>
                            <th className="p-2 text-left font-medium">Item</th>
                            <th className="p-2 text-center font-medium">Qtd</th>
                            <th className="p-2 text-right font-medium">Total</th>
                            <th className="p-2 w-10"></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {newPurchase.items.map(item => (
                            <tr key={item.id}>
                              <td className="p-2 text-slate-700">{item.name}</td>
                              <td className="p-2 text-center text-slate-600">{item.quantity} {item.unit}</td>
                              <td className="p-2 text-right font-medium text-slate-800">{formatCurrency(item.total)}</td>
                              <td className="p-2 text-center">
                                <button 
                                  type="button"
                                  onClick={() => handleRemoveItem(item.id)}
                                  className="text-rose-400 hover:text-rose-600"
                                >
                                  <X size={16} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-4 text-slate-400 text-sm border-2 border-dashed border-slate-200 rounded-lg">
                      Nenhum item adicionado ainda.
                    </div>
                  )}
                </div>

                {/* Footer / Total */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium text-slate-700">Status:</label>
                    <select 
                      className="p-2 border border-slate-200 rounded-lg text-sm outline-none"
                      value={newPurchase.status}
                      onChange={e => setNewPurchase({...newPurchase, status: e.target.value as any})}
                    >
                      <option value="pending">Pendente</option>
                      <option value="received">Recebido</option>
                      <option value="cancelled">Cancelado</option>
                    </select>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-slate-500">Total do Pedido</p>
                    <p className="text-2xl font-bold text-[#8B4513]">{formatCurrency(calculateTotal())}</p>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button 
                    type="button" 
                    onClick={handleCloseModal}
                    className="flex-1 py-3 text-slate-600 hover:bg-slate-100 rounded-xl font-medium"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit" 
                    className="flex-1 py-3 bg-[#8B4513] text-white rounded-xl hover:bg-[#6d360f] font-medium shadow-lg shadow-[#8B4513]/20"
                  >
                    {editingId ? 'Salvar Alterações' : 'Confirmar Compra'}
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
