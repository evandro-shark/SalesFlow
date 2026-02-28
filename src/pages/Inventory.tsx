import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle,
  TrendingUp,
  Box,
  Edit2,
  Trash2,
  X
} from 'lucide-react';
import { formatCurrency, cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { useInventory, Product, ProductType } from '../lib/InventoryContext';

export default function Inventory() {
  const { inventory, addProduct, updateProduct, deleteProduct } = useInventory();
  const [activeTab, setActiveTab] = useState<ProductType>('finished');
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [newItem, setNewItem] = useState<Omit<Product, 'id'>>({
    name: '',
    type: 'finished',
    category: '',
    unit: 'un',
    currentStock: 0,
    minStock: 0,
    price: 0,
    isActive: true
  });

  const filteredInventory = useMemo(() => {
    return inventory.filter(item => 
      item.type === activeTab &&
      item.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [inventory, activeTab, search]);

  const stats = useMemo(() => {
    const lowStockCount = inventory.filter(i => i.isActive && i.currentStock <= i.minStock).length;
    const totalValue = inventory.reduce((acc, curr) => acc + (curr.currentStock * curr.price), 0);
    const activeProducts = inventory.filter(i => i.isActive).length;
    return { lowStockCount, totalValue, activeProducts };
  }, [inventory]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingId) {
      updateProduct(editingId, newItem);
    } else {
      addProduct(newItem);
    }
    handleCloseModal();
  };

  const handleEdit = (item: Product) => {
    setEditingId(item.id);
    setNewItem(item);
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm('Tem certeza que deseja desativar este item?')) {
      deleteProduct(id);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setNewItem({
      name: '',
      type: activeTab,
      category: '',
      unit: 'un',
      currentStock: 0,
      minStock: 0,
      price: 0,
      isActive: true
    });
  };

  const openNewModal = () => {
    setNewItem(prev => ({ ...prev, type: activeTab }));
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-serif font-bold text-[#8B4513]">Estoque e Produtos</h2>
          <p className="text-slate-500">Gerencie seus produtos e insumos.</p>
        </div>
        <button 
          onClick={openNewModal}
          className="bg-[#8B4513] text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-[#6d360f] transition-colors shadow-sm"
        >
          <Plus size={20} />
          Novo Item
        </button>
      </div>

      {/* Dashboard Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#EAD6D6] flex items-center gap-4">
          <div className="p-3 bg-amber-100 text-amber-600 rounded-xl">
            <AlertTriangle size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Estoque Baixo</p>
            <h3 className="text-2xl font-bold text-slate-800">{stats.lowStockCount} itens</h3>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#EAD6D6] flex items-center gap-4">
          <div className="p-3 bg-emerald-100 text-emerald-600 rounded-xl">
            <Box size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Itens Ativos</p>
            <h3 className="text-2xl font-bold text-slate-800">{stats.activeProducts}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#EAD6D6] flex items-center gap-4">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Valor em Estoque</p>
            <h3 className="text-2xl font-bold text-slate-800">{formatCurrency(stats.totalValue)}</h3>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('finished')}
          className={cn(
            "pb-3 px-4 font-medium transition-colors relative",
            activeTab === 'finished' ? "text-[#8B4513]" : "text-slate-500 hover:text-slate-700"
          )}
        >
          Produtos Finais
          {activeTab === 'finished' && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#8B4513]" />}
        </button>
        <button
          onClick={() => setActiveTab('raw_material')}
          className={cn(
            "pb-3 px-4 font-medium transition-colors relative",
            activeTab === 'raw_material' ? "text-[#8B4513]" : "text-slate-500 hover:text-slate-700"
          )}
        >
          Matéria-Prima
          {activeTab === 'raw_material' && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#8B4513]" />}
        </button>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-[#EAD6D6] flex items-center gap-3">
        <Search className="text-slate-400" size={20} />
        <input 
          type="text" 
          placeholder={`Buscar ${activeTab === 'finished' ? 'produtos' : 'insumos'}...`}
          className="flex-1 bg-transparent outline-none text-slate-700 placeholder:text-slate-400"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-[#EAD6D6] overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="p-4 font-bold text-slate-700">Nome</th>
              <th className="p-4 font-bold text-slate-700">Categoria</th>
              <th className="p-4 font-bold text-slate-700 text-right">Estoque Atual</th>
              <th className="p-4 font-bold text-slate-700 text-right">Estoque Mín.</th>
              <th className="p-4 font-bold text-slate-700 text-right">
                {activeTab === 'finished' ? 'Preço de Venda' : 'Custo Médio'}
              </th>
              <th className="p-4 font-bold text-slate-700 text-center">Status</th>
              <th className="p-4 font-bold text-slate-700 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredInventory.length === 0 && (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-400">
                  Nenhum item encontrado.
                </td>
              </tr>
            )}
            {filteredInventory.map(item => (
              <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                <td className="p-4 font-medium text-slate-800">{item.name}</td>
                <td className="p-4 text-slate-600">
                  <span className="bg-slate-100 px-2 py-1 rounded text-xs font-medium">
                    {item.category}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    {item.currentStock <= item.minStock && (
                      <AlertTriangle size={16} className="text-amber-500" title="Estoque Baixo" />
                    )}
                    <span className={cn(
                      "font-bold",
                      item.currentStock <= item.minStock ? "text-amber-600" : "text-slate-700"
                    )}>
                      {item.currentStock} {item.unit}
                    </span>
                  </div>
                </td>
                <td className="p-4 text-right text-slate-500">{item.minStock} {item.unit}</td>
                <td className="p-4 text-right font-medium text-slate-700">
                  {formatCurrency(item.price)}
                </td>
                <td className="p-4 text-center">
                  {item.isActive ? (
                    <span className="inline-flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full text-xs font-bold">
                      <CheckCircle2 size={12} /> Ativo
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-slate-400 bg-slate-100 px-2 py-1 rounded-full text-xs font-bold">
                      <XCircle size={12} /> Inativo
                    </span>
                  )}
                </td>
                <td className="p-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button 
                      onClick={() => handleEdit(item)}
                      className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Editar"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button 
                      onClick={() => handleDelete(item.id)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Desativar"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-[#8B4513]">
                  {editingId ? 'Editar Item' : 'Novo Item'}
                </h3>
                <button onClick={handleCloseModal} className="text-slate-400 hover:text-slate-600">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nome do Item</label>
                  <input 
                    required
                    className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:border-[#8B4513]"
                    value={newItem.name}
                    onChange={e => setNewItem({...newItem, name: e.target.value})}
                    placeholder="Ex: Brigadeiro Gourmet"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Categoria</label>
                    <input 
                      required
                      className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:border-[#8B4513]"
                      value={newItem.category}
                      onChange={e => setNewItem({...newItem, category: e.target.value})}
                      placeholder="Ex: Doces"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Unidade</label>
                    <select 
                      className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:border-[#8B4513]"
                      value={newItem.unit}
                      onChange={e => setNewItem({...newItem, unit: e.target.value})}
                    >
                      <option value="un">Unidade (un)</option>
                      <option value="kg">Quilograma (kg)</option>
                      <option value="l">Litro (l)</option>
                      <option value="cx">Caixa (cx)</option>
                      <option value="pct">Pacote (pct)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Estoque Atual</label>
                    <input 
                      type="number"
                      step="0.01"
                      required
                      className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:border-[#8B4513]"
                      value={newItem.currentStock}
                      onChange={e => setNewItem({...newItem, currentStock: parseFloat(e.target.value)})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Estoque Mínimo</label>
                    <input 
                      type="number"
                      step="0.01"
                      required
                      className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:border-[#8B4513]"
                      value={newItem.minStock}
                      onChange={e => setNewItem({...newItem, minStock: parseFloat(e.target.value)})}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    {activeTab === 'finished' ? 'Preço de Venda (R$)' : 'Custo Médio (R$)'}
                  </label>
                  <input 
                    type="number"
                    step="0.01"
                    required
                    className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:border-[#8B4513]"
                    value={newItem.price}
                    onChange={e => setNewItem({...newItem, price: parseFloat(e.target.value)})}
                  />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <input 
                    type="checkbox"
                    id="isActive"
                    checked={newItem.isActive}
                    onChange={e => setNewItem({...newItem, isActive: e.target.checked})}
                    className="w-4 h-4 text-[#8B4513] rounded focus:ring-[#8B4513]"
                  />
                  <label htmlFor="isActive" className="text-sm text-slate-700">Item Ativo</label>
                </div>

                <div className="flex gap-3 pt-4">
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
                    Salvar Item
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
