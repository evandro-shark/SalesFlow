import React, { useEffect, useState } from 'react';
import { Plus, ShoppingCart, TrendingDown, TrendingUp, DollarSign, Wallet, BarChart3 } from 'lucide-react';
import { formatCurrency, cn } from '../lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

type Purchase = {
  id: number;
  item_name: string;
  cost: number;
  supplier: string;
  date: string;
};

type FinanceStats = {
  revenue: number;
  expenses: number;
  profit: number;
  receivable: number;
  topProducts: { name: string; quantity: number; total: number }[];
  chartData: { month: string; sales: number; expenses: number }[];
};

export default function Finance() {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [stats, setStats] = useState<FinanceStats | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newPurchase, setNewPurchase] = useState({
    item_name: '',
    cost: '',
    supplier: '',
    date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    fetch('/api/purchases').then(res => res.json()).then(setPurchases);
    fetch('/api/finance/stats').then(res => res.json()).then(setStats);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/purchases', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...newPurchase,
        cost: parseFloat(newPurchase.cost)
      })
    });
    setIsModalOpen(false);
    setNewPurchase({ item_name: '', cost: '', supplier: '', date: new Date().toISOString().split('T')[0] });
    fetchData();
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-serif font-bold text-slate-800">Financeiro</h2>
          <p className="text-slate-500">Visão completa da saúde do seu negócio.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus size={20} />
          Registrar Despesa
        </button>
      </div>

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg">
                <TrendingUp size={20} />
              </div>
              <h3 className="font-bold text-slate-700">Faturamento</h3>
            </div>
            <p className="text-2xl font-bold text-slate-800">{formatCurrency(stats.revenue)}</p>
            <p className="text-xs text-slate-400 mt-1">Total de vendas</p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-rose-100 text-rose-700 rounded-lg">
                <TrendingDown size={20} />
              </div>
              <h3 className="font-bold text-slate-700">Despesas</h3>
            </div>
            <p className="text-2xl font-bold text-slate-800">{formatCurrency(stats.expenses)}</p>
            <p className="text-xs text-slate-400 mt-1">Compras e custos</p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-blue-100 text-blue-700 rounded-lg">
                <DollarSign size={20} />
              </div>
              <h3 className="font-bold text-slate-700">Lucro Estimado</h3>
            </div>
            <p className={cn("text-2xl font-bold", stats.profit >= 0 ? "text-emerald-600" : "text-rose-600")}>
              {formatCurrency(stats.profit)}
            </p>
            <p className="text-xs text-slate-400 mt-1">Faturamento - Despesas</p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-amber-100 text-amber-700 rounded-lg">
                <Wallet size={20} />
              </div>
              <h3 className="font-bold text-slate-700">A Receber</h3>
            </div>
            <p className="text-2xl font-bold text-slate-800">{formatCurrency(stats.receivable)}</p>
            <p className="text-xs text-slate-400 mt-1">Fiado / Pendente</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
            <BarChart3 size={20} />
            Fluxo de Caixa (Últimos 6 Meses)
          </h3>
          <div className="h-[300px] w-full">
            {stats?.chartData && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} tickFormatter={(value) => `R$${value}`} />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}}
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                  />
                  <Legend />
                  <Bar name="Vendas" dataKey="sales" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar name="Despesas" dataKey="expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="font-bold text-slate-700 mb-4">🏆 Mais Vendidos</h3>
          <div className="space-y-4">
            {stats?.topProducts.map((product, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <div>
                  <p className="font-bold text-slate-800 text-sm">{product.name}</p>
                  <p className="text-xs text-slate-500">{product.quantity} unidades vendidas</p>
                </div>
                <p className="font-bold text-blue-600 text-sm">{formatCurrency(product.total)}</p>
              </div>
            ))}
            {stats?.topProducts.length === 0 && (
              <p className="text-slate-400 text-center py-4">Nenhuma venda registrada ainda.</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Purchases Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50">
          <h3 className="font-bold text-slate-700 flex items-center gap-2">
            <ShoppingCart size={18} />
            Histórico de Compras e Despesas
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="p-4 font-medium">Data</th>
                <th className="p-4 font-medium">Item</th>
                <th className="p-4 font-medium">Fornecedor</th>
                <th className="p-4 font-medium text-right">Valor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {purchases.map(purchase => (
                <tr key={purchase.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-4 text-slate-500">{new Date(purchase.date).toLocaleDateString()}</td>
                  <td className="p-4 font-medium text-slate-800">{purchase.item_name}</td>
                  <td className="p-4 text-slate-500">{purchase.supplier || '-'}</td>
                  <td className="p-4 text-right font-bold text-rose-600">
                    {formatCurrency(purchase.cost)}
                  </td>
                </tr>
              ))}
              {purchases.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-400 italic">
                    Nenhuma compra registrada ainda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h3 className="text-xl font-bold text-slate-800 mb-4">Registrar Despesa</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Item / Insumo</label>
                <input 
                  required
                  placeholder="Ex: Leite Condensado (CX)"
                  className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:border-blue-600"
                  value={newPurchase.item_name}
                  onChange={e => setNewPurchase({...newPurchase, item_name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Valor Total (R$)</label>
                <input 
                  type="number"
                  step="0.01"
                  required
                  className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:border-blue-600"
                  value={newPurchase.cost}
                  onChange={e => setNewPurchase({...newPurchase, cost: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Fornecedor (Opcional)</label>
                <input 
                  className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:border-blue-600"
                  value={newPurchase.supplier}
                  onChange={e => setNewPurchase({...newPurchase, supplier: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Data</label>
                <input 
                  type="date"
                  required
                  className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:border-blue-600"
                  value={newPurchase.date}
                  onChange={e => setNewPurchase({...newPurchase, date: e.target.value})}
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
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
