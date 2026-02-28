import React, { useState, useMemo } from 'react';
import { Search, ShoppingCart, Plus, Minus, Trash2, User, Check, ShoppingBag, ChevronDown, AlertCircle } from 'lucide-react';
import { formatCurrency, cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { useSearchParams } from 'react-router-dom';
import { useInventory, Product } from '../lib/InventoryContext';

// Mock customers since we don't have a backend/context for them yet
const MOCK_CUSTOMERS = [
  { id: 1, name: 'Maria Silva' },
  { id: 2, name: 'João Santos' },
  { id: 3, name: 'Ana Oliveira' },
  { id: 4, name: 'Pedro Costa' },
  { id: 5, name: 'Lucas Pereira' },
  { id: 6, name: 'Carla Souza' },
  { id: 7, name: 'Marcos Lima' },
  { id: 8, name: 'Fernanda Alves' },
  { id: 9, name: 'Roberto Ferreira' },
  { id: 10, name: 'Juliana Costa' },
  { id: 11, name: 'Ricardo Gomes' },
  { id: 12, name: 'Patricia Rocha' },
  { id: 13, name: 'Gabriel Martins' },
  { id: 14, name: 'Vanessa Lopes' },
  { id: 15, name: 'Thiago Barbosa' },
  { id: 16, name: 'Camila Ribeiro' },
  { id: 17, name: 'Felipe Moraes' },
  { id: 18, name: 'Amanda Carvalho' },
  { id: 19, name: 'Bruno Castro' },
  { id: 20, name: 'Beatriz Santos' },
  { id: 21, name: 'Rodrigo Silva' },
  { id: 22, name: 'Larissa Oliveira' },
  { id: 23, name: 'Eduardo Souza' },
  { id: 24, name: 'Mariana Lima' },
];

type CartItem = Product & {
  quantity: number;
};

export default function Sales() {
  const { inventory, processSale } = useInventory();
  const [searchParams] = useSearchParams();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<string>(searchParams.get('customerId') || '');
  const [search, setSearch] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');

  // Filter only active finished products for sale
  const products = useMemo(() => {
    return inventory.filter(item => item.isActive && item.type === 'finished');
  }, [inventory]);

  const categories = useMemo(() => {
    return ['Todos', ...new Set(products.map(p => p.category))];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => 
      (selectedCategory === 'Todos' || p.category === selectedCategory) &&
      p.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [products, selectedCategory, search]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      const currentQty = existing ? existing.quantity : 0;
      
      if (currentQty + 1 > product.currentStock) {
        alert(`Estoque insuficiente! Apenas ${product.currentStock} unidades disponíveis.`);
        return prev;
      }

      if (existing) {
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id: number, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const product = inventory.find(p => p.id === id);
        if (!product) return item;

        const newQty = item.quantity + delta;
        
        if (newQty > product.currentStock) {
          alert(`Estoque insuficiente! Apenas ${product.currentStock} unidades disponíveis.`);
          return item;
        }

        return newQty > 0 ? { ...item, quantity: newQty } : item;
      }
      return item;
    }));
  };

  const removeFromCart = (id: number) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const handleCheckout = async () => {
    if (!selectedCustomer) {
      alert('Selecione um cliente para finalizar a venda.');
      return;
    }
    if (cart.length === 0) return;

    const success = processSale(cart.map(item => ({
      productId: item.id,
      quantity: item.quantity
    })));

    if (success) {
      alert('Venda realizada com sucesso!');
      setCart([]);
      setSelectedCustomer('');
      setIsCartOpen(false);
    } else {
      alert('Erro ao processar venda. Verifique o estoque.');
    }
  };

  const cartTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  // Render function for Cart Content to avoid remounting issues
  const renderCartContent = (isMobile = false) => (
    <div className={cn("flex flex-col h-full", isMobile ? "p-0" : "")}>
      <div className={cn("p-6 bg-slate-800 text-white", isMobile ? "sticky top-0 z-10" : "")}>
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <ShoppingCart /> Carrinho
          </h3>
          {isMobile && (
            <button onClick={() => setIsCartOpen(false)} className="p-1 hover:bg-white/20 rounded-full">
              <ChevronDown />
            </button>
          )}
        </div>
      </div>

      <div className="p-4 border-b border-slate-100 bg-white">
        <label className="block text-sm font-medium text-slate-600 mb-2">Cliente</label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <select
            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600/20 appearance-none"
            value={selectedCustomer}
            onChange={e => setSelectedCustomer(e.target.value)}
          >
            <option value="">Selecione o cliente...</option>
            {MOCK_CUSTOMERS.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white">
        {cart.map(item => (
          <div key={item.id} className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
            <div className="flex-1">
              <h4 className="font-medium text-slate-800 text-sm">{item.name}</h4>
              <p className="text-xs text-slate-500">{formatCurrency(item.price)} un</p>
            </div>
            <div className="flex items-center gap-2 bg-white rounded-lg border border-slate-200 p-1 shadow-sm">
              <button 
                onClick={() => updateQuantity(item.id, -1)}
                className="p-2 hover:bg-slate-100 rounded text-slate-600"
              >
                <Minus size={16} />
              </button>
              <span className="text-sm font-bold w-6 text-center">{item.quantity}</span>
              <button 
                onClick={() => updateQuantity(item.id, 1)}
                className="p-2 hover:bg-slate-100 rounded text-slate-600"
              >
                <Plus size={16} />
              </button>
            </div>
            <button 
              onClick={() => removeFromCart(item.id)}
              className="text-slate-400 hover:text-rose-500 p-2 hover:bg-rose-50 rounded-lg transition-colors"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
        {cart.length === 0 && (
          <div className="text-center text-slate-400 py-10 text-sm flex flex-col items-center gap-2">
            <ShoppingBag size={48} className="opacity-20" />
            <p>Seu carrinho está vazio.</p>
          </div>
        )}
      </div>

      <div className="p-6 bg-slate-50 border-t border-slate-100 space-y-4">
        <div className="flex justify-between items-center text-lg font-bold text-slate-800">
          <span>Total</span>
          <span className="text-2xl text-blue-600">{formatCurrency(cartTotal)}</span>
        </div>
        <button
          onClick={handleCheckout}
          disabled={cart.length === 0 || !selectedCustomer}
          className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold text-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-600/20"
        >
          <Check /> Finalizar Venda
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-100px)] gap-6 relative">
      {/* Left Column: Product Catalog */}
      <div className="flex-1 flex flex-col gap-4 lg:gap-6 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl lg:text-3xl font-serif font-bold text-slate-800">Nova Venda</h2>
            <p className="text-sm lg:text-base text-slate-500">Selecione os produtos para adicionar ao carrinho.</p>
          </div>
        </div>

        <div className="flex gap-4 items-center">
          <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-3 flex-1">
            <Search className="text-slate-400" />
            <input 
              type="text" 
              placeholder="Buscar produtos..." 
              className="flex-1 outline-none text-slate-700 placeholder:text-slate-400"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4 lg:mx-0 lg:px-0">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0",
                selectedCategory === cat
                  ? "bg-slate-800 text-white shadow-md"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 lg:gap-4 pb-24 lg:pb-4 content-start pr-1">
          {filteredProducts.map(product => {
            const isOutOfStock = product.currentStock <= 0;
            const isLowStock = product.currentStock <= product.minStock && !isOutOfStock;
            
            return (
              <motion.button
                key={product.id}
                whileHover={!isOutOfStock ? { scale: 1.02 } : {}}
                whileTap={!isOutOfStock ? { scale: 0.96 } : {}}
                onClick={() => !isOutOfStock && addToCart(product)}
                disabled={isOutOfStock}
                className={cn(
                  "bg-white p-3 lg:p-4 rounded-2xl shadow-sm border flex flex-col items-center text-center gap-3 transition-all relative group",
                  isOutOfStock 
                    ? "opacity-60 border-slate-200 cursor-not-allowed" 
                    : "border-slate-200 hover:border-blue-600/30"
                )}
              >
                {!isOutOfStock && (
                  <div className="absolute top-2 right-2 bg-blue-600/10 text-blue-600 p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                    <Plus size={16} />
                  </div>
                )}
                
                <div className="w-14 h-14 lg:w-16 lg:h-16 bg-slate-50 rounded-full flex items-center justify-center text-2xl lg:text-3xl shadow-inner relative">
                  <ShoppingBag className="text-slate-400" size={24} />
                  
                  {isLowStock && (
                    <div className="absolute -bottom-1 -right-1 bg-amber-500 text-white p-1 rounded-full shadow-sm" title="Estoque Baixo">
                      <AlertCircle size={12} />
                    </div>
                  )}
                </div>
                
                <div className="w-full">
                  <h3 className="font-bold text-slate-800 text-sm lg:text-base line-clamp-2 leading-tight min-h-[2.5em] flex items-center justify-center">{product.name}</h3>
                  <p className="text-blue-600 font-bold mt-1 text-lg">{formatCurrency(product.price)}</p>
                  
                  <div className="mt-2 text-xs font-medium">
                    {isOutOfStock ? (
                      <span className="text-rose-500 bg-rose-50 px-2 py-1 rounded-full">Esgotado</span>
                    ) : (
                      <span className={cn(
                        "px-2 py-1 rounded-full",
                        isLowStock ? "text-amber-600 bg-amber-50" : "text-slate-500 bg-slate-100"
                      )}>
                        {product.currentStock} {product.unit} rest.
                      </span>
                    )}
                  </div>
                </div>
              </motion.button>
            );
          })}
          
          {filteredProducts.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center text-slate-400 py-10">
              <p>Nenhum produto encontrado.</p>
            </div>
          )}
        </div>
      </div>

      {/* Desktop Cart Column */}
      <div className="hidden lg:flex w-96 bg-white rounded-3xl shadow-lg border border-slate-200 flex-col overflow-hidden">
        {renderCartContent(false)}
      </div>

      {/* Mobile Cart Floating Bar */}
      <AnimatePresence>
        {cart.length > 0 && !isCartOpen && (
          <motion.div 
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="lg:hidden fixed bottom-4 left-4 right-4 bg-slate-800 text-white p-4 rounded-2xl shadow-xl z-30 flex items-center justify-between cursor-pointer"
            onClick={() => setIsCartOpen(true)}
          >
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-lg relative">
                <ShoppingCart size={24} />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {cartItemCount}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs opacity-80">Total estimado</span>
                <span className="font-bold text-lg">{formatCurrency(cartTotal)}</span>
              </div>
            </div>
            <button className="bg-white text-slate-800 px-4 py-2 rounded-xl font-bold text-sm">
              Ver Carrinho
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Cart Drawer/Modal */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="lg:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="lg:hidden fixed bottom-0 left-0 right-0 h-[85vh] bg-white rounded-t-3xl z-50 overflow-hidden shadow-2xl"
            >
              {renderCartContent(true)}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
