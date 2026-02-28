import React, { useEffect, useState } from 'react';
import { Plus, Check, Clock, Package, Calendar, AlertCircle, LayoutGrid, List, BarChart3 } from 'lucide-react';
import { formatDate, cn } from '../lib/utils';
import { motion } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

type Batch = {
  id: number;
  product_name: string;
  quantity: number;
  status: 'planned' | 'in_progress' | 'completed';
  due_date: string;
  notes: string;
};

type PendingItem = {
  id: number;
  product_name: string;
  quantity: number;
  status: 'pending' | 'in_production' | 'completed';
  delivery_date: string;
  customer_name: string;
};

export default function Production() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [pendingItems, setPendingItems] = useState<PendingItem[]>([]);
  const [activeTab, setActiveTab] = useState<'batches' | 'orders' | 'reports'>('orders');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newBatch, setNewBatch] = useState({
    product_name: '',
    quantity: '',
    due_date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  useEffect(() => {
    fetchBatches();
    fetchPendingItems();
  }, []);

  const fetchBatches = () => {
    fetch('/api/production')
      .then(res => res.json())
      .then(setBatches);
  };

  const fetchPendingItems = () => {
    fetch('/api/production/pending')
      .then(res => res.json())
      .then(setPendingItems);
  };

  const updateStatus = async (id: number, status: string) => {
    await fetch(`/api/production/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    fetchBatches();
  };

  const updateItemStatus = async (id: number, status: string) => {
    await fetch(`/api/production/items/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    fetchPendingItems();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/production', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...newBatch,
        quantity: parseInt(newBatch.quantity),
        status: 'planned'
      })
    });
    setIsModalOpen(false);
    setNewBatch({ product_name: '', quantity: '', due_date: new Date().toISOString().split('T')[0], notes: '' });
    fetchBatches();
  };

  const columns = [
    { id: 'planned', label: 'Planejado', color: 'bg-slate-100 border-slate-200' },
    { id: 'in_progress', label: 'Em Produção', color: 'bg-amber-50 border-amber-200' },
    { id: 'completed', label: 'Pronto', color: 'bg-emerald-50 border-emerald-200' },
  ];

  // Data for Reports
  const itemsByStatus = [
    { name: 'Pendente', value: pendingItems.filter(i => i.status === 'pending').length, color: '#94a3b8' },
    { name: 'Em Produção', value: pendingItems.filter(i => i.status === 'in_production').length, color: '#f59e0b' },
    { name: 'Concluído', value: pendingItems.filter(i => i.status === 'completed').length, color: '#10b981' },
  ];

  // Aggregate quantities by product name
  const productDemand = pendingItems.reduce((acc, item) => {
    const qty = typeof item.quantity === 'string' ? parseFloat(item.quantity) : item.quantity;
    acc[item.product_name] = (acc[item.product_name] || 0) + qty;
    return acc;
  }, {} as Record<string, number>);

  const demandData = Object.keys(productDemand)
    .map(name => ({ name, quantity: productDemand[name] }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-serif font-bold text-slate-800">Produção</h2>
          <p className="text-slate-500">Controle de lotes e encomendas.</p>
        </div>
        <div className="flex items-center gap-3">
          {activeTab !== 'reports' && (
            <div className="bg-white p-1 rounded-lg border border-slate-200 flex">
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  viewMode === 'grid' ? "bg-slate-100 text-slate-800" : "text-slate-400 hover:text-slate-600"
                )}
                title="Visualização em Grade"
              >
                <LayoutGrid size={20} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  viewMode === 'list' ? "bg-slate-100 text-slate-800" : "text-slate-400 hover:text-slate-600"
                )}
                title="Visualização em Lista"
              >
                <List size={20} />
              </button>
            </div>
          )}
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Plus size={20} />
            Novo Lote
          </button>
        </div>
      </div>

      <div className="flex gap-4 border-b border-slate-200 overflow-x-auto">
        <button
          onClick={() => setActiveTab('orders')}
          className={cn(
            "pb-3 px-4 font-medium transition-colors relative whitespace-nowrap",
            activeTab === 'orders' ? "text-slate-800" : "text-slate-500 hover:text-slate-700"
          )}
        >
          Encomendas Pendentes
          {activeTab === 'orders' && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-slate-800" />}
        </button>
        <button
          onClick={() => setActiveTab('batches')}
          className={cn(
            "pb-3 px-4 font-medium transition-colors relative whitespace-nowrap",
            activeTab === 'batches' ? "text-slate-800" : "text-slate-500 hover:text-slate-700"
          )}
        >
          Lotes de Produção
          {activeTab === 'batches' && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-slate-800" />}
        </button>
        <button
          onClick={() => setActiveTab('reports')}
          className={cn(
            "pb-3 px-4 font-medium transition-colors relative whitespace-nowrap flex items-center gap-2",
            activeTab === 'reports' ? "text-slate-800" : "text-slate-500 hover:text-slate-700"
          )}
        >
          <BarChart3 size={16} /> Relatórios
          {activeTab === 'reports' && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-slate-800" />}
        </button>
      </div>

      {activeTab === 'reports' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-6">Status das Encomendas</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={itemsByStatus}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {itemsByStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-6">Top 5 Produtos Encomendados</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={demandData} layout="vertical" margin={{ left: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 12}} />
                  <Tooltip />
                  <Bar dataKey="quantity" fill="#2563eb" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      ) : activeTab === 'orders' ? (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pendingItems.length === 0 && (
              <div className="col-span-full text-center py-12 text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <Package size={48} className="mx-auto mb-4 opacity-50" />
                <p>Nenhuma encomenda pendente no momento.</p>
              </div>
            )}
            {pendingItems.map(item => (
              <motion.div 
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="bg-rose-100 text-rose-700 text-xs font-bold px-2 py-1 rounded-lg uppercase tracking-wider">
                      Encomenda
                    </span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Calendar size={12} />
                      {formatDate(item.delivery_date)}
                    </span>
                  </div>
                  <h3 className="font-bold text-lg text-slate-800 mb-1">{item.product_name}</h3>
                  <p className="text-slate-500 text-sm mb-4">Cliente: <span className="font-medium text-slate-700">{item.customer_name}</span></p>
                  
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-2xl font-bold text-blue-600">{item.quantity}</span>
                    <span className="text-sm text-slate-500">unidades</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  {item.status === 'pending' && (
                    <button 
                      onClick={() => updateItemStatus(item.id, 'in_production')}
                      className="w-full bg-amber-100 text-amber-700 py-2 rounded-lg font-bold hover:bg-amber-200 transition-colors flex items-center justify-center gap-2"
                    >
                      <Clock size={16} /> Iniciar Produção
                    </button>
                  )}
                  {item.status === 'in_production' && (
                    <button 
                      onClick={() => updateItemStatus(item.id, 'completed')}
                      className="w-full bg-emerald-100 text-emerald-700 py-2 rounded-lg font-bold hover:bg-emerald-200 transition-colors flex items-center justify-center gap-2"
                    >
                      <Check size={16} /> Concluir
                    </button>
                  )}
                  {item.status === 'completed' && (
                     <div className="w-full bg-slate-100 text-slate-500 py-2 rounded-lg font-bold flex items-center justify-center gap-2">
                       <Check size={16} /> Concluído
                     </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="p-4 font-bold text-slate-700">Produto</th>
                  <th className="p-4 font-bold text-slate-700">Cliente</th>
                  <th className="p-4 font-bold text-slate-700">Qtd</th>
                  <th className="p-4 font-bold text-slate-700">Entrega</th>
                  <th className="p-4 font-bold text-slate-700">Status</th>
                  <th className="p-4 font-bold text-slate-700 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pendingItems.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400">
                      Nenhuma encomenda pendente.
                    </td>
                  </tr>
                )}
                {pendingItems.map(item => (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-medium text-slate-800">{item.product_name}</td>
                    <td className="p-4 text-slate-600">{item.customer_name}</td>
                    <td className="p-4 font-bold text-blue-600">{item.quantity}</td>
                    <td className="p-4 text-slate-600">{formatDate(item.delivery_date)}</td>
                    <td className="p-4">
                      <span className={cn(
                        "px-2 py-1 rounded text-xs font-bold uppercase tracking-wider",
                        item.status === 'pending' ? "bg-slate-100 text-slate-600" :
                        item.status === 'in_production' ? "bg-amber-100 text-amber-700" :
                        "bg-emerald-100 text-emerald-700"
                      )}>
                        {item.status === 'pending' ? 'Pendente' : 
                         item.status === 'in_production' ? 'Em Produção' : 'Concluído'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {item.status === 'pending' && (
                        <button 
                          onClick={() => updateItemStatus(item.id, 'in_production')}
                          className="text-amber-600 hover:text-amber-700 font-medium text-sm"
                        >
                          Iniciar
                        </button>
                      )}
                      {item.status === 'in_production' && (
                        <button 
                          onClick={() => updateItemStatus(item.id, 'completed')}
                          className="text-emerald-600 hover:text-emerald-700 font-medium text-sm"
                        >
                          Concluir
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full min-h-[500px]">
            {columns.map(col => (
              <div key={col.id} className={cn("rounded-2xl p-4 border flex flex-col gap-4", col.color)}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-slate-700">{col.label}</h3>
                  <span className="bg-white/50 px-2 py-1 rounded-md text-xs font-bold text-slate-500">
                    {batches.filter(b => b.status === col.id).length}
                  </span>
                </div>
                
                <div className="space-y-3">
                  {batches.filter(b => b.status === col.id).map(batch => (
                    <motion.div 
                      layoutId={`batch-${batch.id}`}
                      key={batch.id}
                      className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 group"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold text-slate-800">{batch.product_name}</h4>
                        <span className="text-xs font-mono bg-slate-100 px-2 py-1 rounded text-slate-600">
                          {batch.quantity} un
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                        <Clock size={12} />
                        Para: {formatDate(batch.due_date)}
                      </div>
                      
                      <div className="flex gap-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {batch.status === 'planned' && (
                          <button 
                            onClick={() => updateStatus(batch.id, 'in_progress')}
                            className="flex-1 bg-amber-100 text-amber-700 py-1 rounded text-xs font-bold hover:bg-amber-200"
                          >
                            Iniciar
                          </button>
                        )}
                        {batch.status === 'in_progress' && (
                          <button 
                            onClick={() => updateStatus(batch.id, 'completed')}
                            className="flex-1 bg-emerald-100 text-emerald-700 py-1 rounded text-xs font-bold hover:bg-emerald-200"
                          >
                            Concluir
                          </button>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="p-4 font-bold text-slate-700">Produto</th>
                  <th className="p-4 font-bold text-slate-700">Qtd</th>
                  <th className="p-4 font-bold text-slate-700">Prazo</th>
                  <th className="p-4 font-bold text-slate-700">Status</th>
                  <th className="p-4 font-bold text-slate-700 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {batches.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-400">
                      Nenhum lote registrado.
                    </td>
                  </tr>
                )}
                {batches.map(batch => (
                  <tr key={batch.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-medium text-slate-800">{batch.product_name}</td>
                    <td className="p-4 font-bold text-blue-600">{batch.quantity}</td>
                    <td className="p-4 text-slate-600">{formatDate(batch.due_date)}</td>
                    <td className="p-4">
                      <span className={cn(
                        "px-2 py-1 rounded text-xs font-bold uppercase tracking-wider",
                        batch.status === 'planned' ? "bg-slate-100 text-slate-600" :
                        batch.status === 'in_progress' ? "bg-amber-100 text-amber-700" :
                        "bg-emerald-100 text-emerald-700"
                      )}>
                        {batch.status === 'planned' ? 'Planejado' : 
                         batch.status === 'in_progress' ? 'Em Produção' : 'Concluído'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {batch.status === 'planned' && (
                        <button 
                          onClick={() => updateStatus(batch.id, 'in_progress')}
                          className="text-amber-600 hover:text-amber-700 font-medium text-sm"
                        >
                          Iniciar
                        </button>
                      )}
                      {batch.status === 'in_progress' && (
                        <button 
                          onClick={() => updateStatus(batch.id, 'completed')}
                          className="text-emerald-600 hover:text-emerald-700 font-medium text-sm"
                        >
                          Concluir
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h3 className="text-xl font-bold text-slate-800 mb-4">Novo Lote de Produção</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Produto</label>
                <input 
                  required
                  placeholder="Ex: Brigadeiro Tradicional"
                  className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:border-blue-600"
                  value={newBatch.product_name}
                  onChange={e => setNewBatch({...newBatch, product_name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Quantidade</label>
                <input 
                  type="number"
                  required
                  className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:border-blue-600"
                  value={newBatch.quantity}
                  onChange={e => setNewBatch({...newBatch, quantity: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Data de Entrega/Finalização</label>
                <input 
                  type="date"
                  required
                  className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:border-blue-600"
                  value={newBatch.due_date}
                  onChange={e => setNewBatch({...newBatch, due_date: e.target.value})}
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
                  className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Criar Lote
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
