import React, { useEffect, useState } from 'react';
import { Calendar as CalendarIcon, Truck, Wallet, CheckCircle, Circle } from 'lucide-react';
import { formatDate, cn } from '../lib/utils';

type Schedule = {
  id: number;
  customer_id: number;
  customer_name: string;
  address: string;
  type: 'delivery' | 'collection';
  scheduled_date: string;
  status: 'pending' | 'completed' | 'cancelled';
  notes: string;
};

type Customer = {
  id: number;
  name: string;
};

export default function Schedule() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newSchedule, setNewSchedule] = useState({
    customer_id: '',
    type: 'delivery',
    scheduled_date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  useEffect(() => {
    fetchSchedules();
    fetch('/api/customers').then(res => res.json()).then(setCustomers);
  }, []);

  const fetchSchedules = () => {
    fetch('/api/schedules')
      .then(res => res.json())
      .then(setSchedules);
  };

  const toggleStatus = async (id: number) => {
    await fetch(`/api/schedules/${id}/toggle`, { method: 'PUT' });
    fetchSchedules();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/schedules', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSchedule)
    });
    setIsModalOpen(false);
    fetchSchedules();
  };

  // Group by date
  const groupedSchedules = schedules.reduce((acc, schedule) => {
    const date = schedule.scheduled_date.split('T')[0];
    if (!acc[date]) acc[date] = [];
    acc[date].push(schedule);
    return acc;
  }, {} as Record<string, Schedule[]>);

  const sortedDates = Object.keys(groupedSchedules).sort();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-serif font-bold text-slate-800">Agenda</h2>
          <p className="text-slate-500">Entregas e cobranças programadas.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-blue-700 transition-colors shadow-sm"
        >
          <CalendarIcon size={20} />
          Agendar
        </button>
      </div>

      <div className="space-y-8">
        {sortedDates.map(date => (
          <div key={date}>
            <h3 className="text-lg font-bold text-slate-700 mb-3 flex items-center gap-2">
              <span className="bg-slate-100 px-3 py-1 rounded-lg text-slate-600">
                {formatDate(date)}
              </span>
              {date === new Date().toISOString().split('T')[0] && (
                <span className="text-rose-500 text-sm font-medium">Hoje</span>
              )}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {groupedSchedules[date].map(item => (
                <div 
                  key={item.id}
                  className={cn(
                    "p-4 rounded-xl border transition-all flex items-center gap-4",
                    item.status === 'completed' 
                      ? "bg-slate-50 border-slate-100 opacity-60" 
                      : "bg-white border-slate-200 shadow-sm hover:shadow-md"
                  )}
                >
                  <button 
                    onClick={() => toggleStatus(item.id)}
                    className={cn(
                      "p-2 rounded-full transition-colors",
                      item.status === 'completed' ? "text-emerald-500 bg-emerald-50" : "text-slate-300 hover:text-emerald-500 hover:bg-emerald-50"
                    )}
                  >
                    {item.status === 'completed' ? <CheckCircle size={24} /> : <Circle size={24} />}
                  </button>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={cn(
                        "text-xs font-bold px-2 py-0.5 rounded uppercase tracking-wide",
                        item.type === 'delivery' ? "bg-blue-100 text-blue-700" : "bg-rose-100 text-rose-700"
                      )}>
                        {item.type === 'delivery' ? 'Entrega' : 'Cobrança'}
                      </span>
                      <h4 className={cn("font-bold", item.status === 'completed' && "line-through text-slate-500")}>
                        {item.customer_name}
                      </h4>
                    </div>
                    <p className="text-sm text-slate-500 flex items-center gap-1">
                      {item.address}
                    </p>
                    {item.notes && <p className="text-xs text-slate-400 mt-1 italic">"{item.notes}"</p>}
                  </div>

                  <div className={cn(
                    "p-3 rounded-xl",
                    item.type === 'delivery' ? "bg-blue-50 text-blue-400" : "bg-rose-50 text-rose-400"
                  )}>
                    {item.type === 'delivery' ? <Truck size={20} /> : <Wallet size={20} />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
        
        {sortedDates.length === 0 && (
          <div className="text-center py-20 text-slate-400">
            <CalendarIcon className="mx-auto mb-4 opacity-20" size={64} />
            <p>Nenhuma atividade agendada.</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h3 className="text-xl font-bold text-slate-800 mb-4">Novo Agendamento</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Cliente</label>
                <select 
                  required
                  className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:border-blue-600"
                  value={newSchedule.customer_id}
                  onChange={e => setNewSchedule({...newSchedule, customer_id: e.target.value})}
                >
                  <option value="">Selecione...</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tipo</label>
                <select 
                  className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:border-blue-600"
                  value={newSchedule.type}
                  onChange={e => setNewSchedule({...newSchedule, type: e.target.value as any})}
                >
                  <option value="delivery">Entrega</option>
                  <option value="collection">Cobrança</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Data</label>
                <input 
                  type="date"
                  required
                  className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:border-blue-600"
                  value={newSchedule.scheduled_date}
                  onChange={e => setNewSchedule({...newSchedule, scheduled_date: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Notas</label>
                <input 
                  className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:border-blue-600"
                  value={newSchedule.notes}
                  onChange={e => setNewSchedule({...newSchedule, notes: e.target.value})}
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
                  Agendar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
