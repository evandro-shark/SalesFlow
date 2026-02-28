import React, { useEffect, useState } from 'react';
import { Users, Truck, ShoppingBag, Wallet, Lightbulb } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalDebt: 0,
    pendingProduction: 0,
    pendingDeliveries: 0,
    pendingCollections: 0
  });

  useEffect(() => {
    fetch('/api/stats')
      .then(res => res.json())
      .then(data => setStats(data));
  }, []);

  const cards = [
    {
      label: 'A Receber (Total)',
      value: formatCurrency(stats.totalDebt),
      icon: Wallet,
      color: 'bg-emerald-100 text-emerald-700',
      link: '/customers'
    },
    {
      label: 'Produção Pendente',
      value: `${stats.pendingProduction} Lotes`,
      icon: ShoppingBag,
      color: 'bg-amber-100 text-amber-700',
      link: '/production'
    },
    {
      label: 'Entregas Pendentes',
      value: stats.pendingDeliveries,
      icon: Truck,
      color: 'bg-blue-100 text-blue-700',
      link: '/schedule'
    },
    {
      label: 'Cobranças Pendentes',
      value: stats.pendingCollections,
      icon: Users,
      color: 'bg-rose-100 text-rose-700',
      link: '/schedule'
    }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-slate-900 mb-2">Painel Geral</h2>
        <p className="text-slate-500">Bem-vindo de volta! Aqui está o resumo do seu negócio hoje.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, idx) => (
          <Link to={card.link} key={idx} className="block group">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 transition-all hover:shadow-md hover:-translate-y-1">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl ${card.color}`}>
                  <card.icon size={24} />
                </div>
              </div>
              <h3 className="text-slate-500 text-sm font-medium uppercase tracking-wide">{card.label}</h3>
              <p className="text-2xl font-bold text-slate-800 mt-1">{card.value}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Acesso Rápido</h3>
          <div className="grid grid-cols-2 gap-4">
            <Link to="/production" className="p-4 bg-slate-50 rounded-xl text-center hover:bg-slate-100 transition-colors">
              <span className="block text-2xl mb-2">📦</span>
              <span className="font-medium text-slate-700">Nova Produção</span>
            </Link>
            <Link to="/customers" className="p-4 bg-blue-50 rounded-xl text-center hover:bg-blue-100 transition-colors">
              <span className="block text-2xl mb-2">👥</span>
              <span className="font-medium text-blue-700">Novo Cliente</span>
            </Link>
            <Link to="/schedule" className="p-4 bg-amber-50 rounded-xl text-center hover:bg-amber-100 transition-colors">
              <span className="block text-2xl mb-2">📅</span>
              <span className="font-medium text-amber-800">Agendar Entrega</span>
            </Link>
            <Link to="/finance" className="p-4 bg-emerald-50 rounded-xl text-center hover:bg-emerald-100 transition-colors">
              <span className="block text-2xl mb-2">💰</span>
              <span className="font-medium text-emerald-800">Registrar Compra</span>
            </Link>
          </div>
        </div>
        
        <div className="bg-blue-600 p-6 rounded-2xl shadow-sm text-white relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
              <Lightbulb size={24} className="text-yellow-300" /> Dica do Dia
            </h3>
            <p className="opacity-90 leading-relaxed">
              Mantenha o controle dos seus lotes de produção para evitar desperdícios. 
              Verifique a agenda de entregas antes de iniciar novos lotes!
            </p>
          </div>
          <div className="absolute -bottom-10 -right-10 text-9xl opacity-10 rotate-12">
            📊
          </div>
        </div>
      </div>
    </div>
  );
}
