import React, { createContext, useContext, useState, useEffect } from 'react';

export type ProductType = 'finished' | 'raw_material';

export type Product = {
  id: number;
  name: string;
  type: ProductType;
  category: string;
  unit: string;
  currentStock: number;
  minStock: number;
  price: number; // Cost price for raw, Selling price for finished
  isActive: boolean;
  image_url?: string;
};

const INITIAL_INVENTORY: Product[] = [
  { id: 1, name: 'Brigadeiro Tradicional', type: 'finished', category: 'Doces', unit: 'un', currentStock: 45, minStock: 20, price: 3.50, isActive: true },
  { id: 2, name: 'Beijinho', type: 'finished', category: 'Doces', unit: 'un', currentStock: 12, minStock: 20, price: 3.50, isActive: true },
  { id: 3, name: 'Leite Condensado', type: 'raw_material', category: 'Ingredientes', unit: 'cx', currentStock: 8, minStock: 10, price: 6.50, isActive: true },
  { id: 4, name: 'Chocolate em Pó 50%', type: 'raw_material', category: 'Ingredientes', unit: 'kg', currentStock: 2.5, minStock: 1, price: 45.00, isActive: true },
  { id: 5, name: 'Caixa para 4 Doces', type: 'raw_material', category: 'Embalagens', unit: 'un', currentStock: 150, minStock: 50, price: 1.20, isActive: true },
  { id: 6, name: 'Bolo de Cenoura', type: 'finished', category: 'Bolos', unit: 'un', currentStock: 5, minStock: 2, price: 45.00, isActive: true },
  { id: 7, name: 'Coxinha de Frango', type: 'finished', category: 'Salgados', unit: 'un', currentStock: 30, minStock: 15, price: 6.00, isActive: true },
  // Novos Itens
  { id: 8, name: 'Brownie de Chocolate', type: 'finished', category: 'Doces', unit: 'un', currentStock: 20, minStock: 10, price: 8.00, isActive: true },
  { id: 9, name: 'Palha Italiana', type: 'finished', category: 'Doces', unit: 'un', currentStock: 15, minStock: 10, price: 5.00, isActive: true },
  { id: 10, name: 'Brigadeiro de Pistache', type: 'finished', category: 'Doces', unit: 'un', currentStock: 10, minStock: 15, price: 5.50, isActive: true },
  { id: 11, name: 'Brigadeiro de Churros', type: 'finished', category: 'Doces', unit: 'un', currentStock: 25, minStock: 15, price: 4.00, isActive: true },
  { id: 12, name: 'Bem-Casado', type: 'finished', category: 'Doces', unit: 'un', currentStock: 40, minStock: 20, price: 6.50, isActive: true },
  { id: 13, name: 'Cupcake de Baunilha', type: 'finished', category: 'Bolos', unit: 'un', currentStock: 8, minStock: 5, price: 9.00, isActive: true },
  { id: 14, name: 'Cupcake de Chocolate', type: 'finished', category: 'Bolos', unit: 'un', currentStock: 6, minStock: 5, price: 9.00, isActive: true },
  { id: 15, name: 'Torta de Limão', type: 'finished', category: 'Bolos', unit: 'un', currentStock: 3, minStock: 2, price: 55.00, isActive: true },
  { id: 16, name: 'Torta de Morango', type: 'finished', category: 'Bolos', unit: 'un', currentStock: 2, minStock: 2, price: 60.00, isActive: true },
  { id: 17, name: 'Empada de Palmito', type: 'finished', category: 'Salgados', unit: 'un', currentStock: 18, minStock: 10, price: 7.00, isActive: true },
  { id: 18, name: 'Quiche de Alho Poró', type: 'finished', category: 'Salgados', unit: 'un', currentStock: 12, minStock: 5, price: 8.50, isActive: true },
  { id: 19, name: 'Pão de Queijo', type: 'finished', category: 'Salgados', unit: 'kg', currentStock: 5, minStock: 2, price: 35.00, isActive: true },
  { id: 20, name: 'Croissant', type: 'finished', category: 'Salgados', unit: 'un', currentStock: 10, minStock: 5, price: 9.50, isActive: true },
  { id: 21, name: 'Farinha de Trigo', type: 'raw_material', category: 'Ingredientes', unit: 'kg', currentStock: 10, minStock: 5, price: 4.50, isActive: true },
  { id: 22, name: 'Açúcar Refinado', type: 'raw_material', category: 'Ingredientes', unit: 'kg', currentStock: 15, minStock: 5, price: 3.80, isActive: true },
  { id: 23, name: 'Ovos', type: 'raw_material', category: 'Ingredientes', unit: 'dz', currentStock: 10, minStock: 3, price: 12.00, isActive: true },
  { id: 24, name: 'Manteiga sem Sal', type: 'raw_material', category: 'Ingredientes', unit: 'kg', currentStock: 4, minStock: 1, price: 45.00, isActive: true },
  { id: 25, name: 'Creme de Leite', type: 'raw_material', category: 'Ingredientes', unit: 'cx', currentStock: 20, minStock: 10, price: 3.50, isActive: true },
  { id: 26, name: 'Chocolate Nobre Meio Amargo', type: 'raw_material', category: 'Ingredientes', unit: 'kg', currentStock: 3, minStock: 1, price: 65.00, isActive: true },
  { id: 27, name: 'Granulado', type: 'raw_material', category: 'Ingredientes', unit: 'kg', currentStock: 2, minStock: 1, price: 25.00, isActive: true },
  { id: 28, name: 'Embalagem Unitária', type: 'raw_material', category: 'Embalagens', unit: 'un', currentStock: 200, minStock: 50, price: 0.80, isActive: true },
  { id: 29, name: 'Fita de Cetim', type: 'raw_material', category: 'Embalagens', unit: 'rl', currentStock: 5, minStock: 2, price: 15.00, isActive: true },
  { id: 30, name: 'Saco de Confeitar', type: 'raw_material', category: 'Utensílios', unit: 'un', currentStock: 50, minStock: 10, price: 1.50, isActive: true },
  // Mais Itens
  { id: 31, name: 'Bolo de Fubá', type: 'finished', category: 'Bolos', unit: 'un', currentStock: 8, minStock: 3, price: 25.00, isActive: true },
  { id: 32, name: 'Bolo de Milho', type: 'finished', category: 'Bolos', unit: 'un', currentStock: 6, minStock: 3, price: 28.00, isActive: true },
  { id: 33, name: 'Bolo de Laranja', type: 'finished', category: 'Bolos', unit: 'un', currentStock: 7, minStock: 3, price: 25.00, isActive: true },
  { id: 34, name: 'Bolo de Chocolate', type: 'finished', category: 'Bolos', unit: 'un', currentStock: 5, minStock: 3, price: 35.00, isActive: true },
  { id: 35, name: 'Pão Caseiro', type: 'finished', category: 'Pães', unit: 'un', currentStock: 12, minStock: 5, price: 15.00, isActive: true },
  { id: 36, name: 'Pão Integral', type: 'finished', category: 'Pães', unit: 'un', currentStock: 10, minStock: 5, price: 18.00, isActive: true },
  { id: 37, name: 'Sonho de Creme', type: 'finished', category: 'Doces', unit: 'un', currentStock: 20, minStock: 10, price: 5.00, isActive: true },
  { id: 38, name: 'Sonho de Doce de Leite', type: 'finished', category: 'Doces', unit: 'un', currentStock: 18, minStock: 10, price: 5.00, isActive: true },
  { id: 39, name: 'Carolina de Limão', type: 'finished', category: 'Doces', unit: 'un', currentStock: 25, minStock: 15, price: 3.50, isActive: true },
  { id: 40, name: 'Carolina de Chocolate', type: 'finished', category: 'Doces', unit: 'un', currentStock: 25, minStock: 15, price: 3.50, isActive: true },
  { id: 41, name: 'Bomba de Chocolate', type: 'finished', category: 'Doces', unit: 'un', currentStock: 15, minStock: 8, price: 6.00, isActive: true },
  { id: 42, name: 'Bomba de Creme', type: 'finished', category: 'Doces', unit: 'un', currentStock: 15, minStock: 8, price: 6.00, isActive: true },
  { id: 43, name: 'Quindim', type: 'finished', category: 'Doces', unit: 'un', currentStock: 20, minStock: 10, price: 4.50, isActive: true },
  { id: 44, name: 'Brigadeirão', type: 'finished', category: 'Doces', unit: 'un', currentStock: 10, minStock: 5, price: 35.00, isActive: true },
  { id: 45, name: 'Pudim de Leite', type: 'finished', category: 'Doces', unit: 'un', currentStock: 8, minStock: 4, price: 30.00, isActive: true },
  { id: 46, name: 'Mousse de Maracujá', type: 'finished', category: 'Doces', unit: 'un', currentStock: 12, minStock: 6, price: 8.00, isActive: true },
  { id: 47, name: 'Mousse de Chocolate', type: 'finished', category: 'Doces', unit: 'un', currentStock: 12, minStock: 6, price: 8.00, isActive: true },
  { id: 48, name: 'Pavê de Chocolate', type: 'finished', category: 'Doces', unit: 'kg', currentStock: 5, minStock: 2, price: 45.00, isActive: true },
  { id: 49, name: 'Torta Holandesa', type: 'finished', category: 'Bolos', unit: 'un', currentStock: 4, minStock: 2, price: 65.00, isActive: true },
  { id: 50, name: 'Cheesecake de Frutas Vermelhas', type: 'finished', category: 'Bolos', unit: 'un', currentStock: 3, minStock: 2, price: 70.00, isActive: true },
];

type InventoryContextType = {
  inventory: Product[];
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: number, product: Partial<Product>) => void;
  deleteProduct: (id: number) => void;
  processSale: (items: { productId: number; quantity: number }[]) => boolean;
};

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export function InventoryProvider({ children }: { children: React.ReactNode }) {
  // Try to load from localStorage first
  const [inventory, setInventory] = useState<Product[]>(() => {
    const saved = localStorage.getItem('inventory_v2');
    return saved ? JSON.parse(saved) : INITIAL_INVENTORY;
  });

  // Save to localStorage whenever inventory changes
  useEffect(() => {
    localStorage.setItem('inventory_v2', JSON.stringify(inventory));
  }, [inventory]);

  const addProduct = (product: Omit<Product, 'id'>) => {
    const newProduct = { ...product, id: Date.now() };
    setInventory(prev => [...prev, newProduct]);
  };

  const updateProduct = (id: number, updates: Partial<Product>) => {
    setInventory(prev => prev.map(item => 
      item.id === id ? { ...item, ...updates } : item
    ));
  };

  const deleteProduct = (id: number) => {
    // Soft delete by setting isActive to false
    setInventory(prev => prev.map(item => 
      item.id === id ? { ...item, isActive: false } : item
    ));
  };

  const processSale = (items: { productId: number; quantity: number }[]) => {
    // Check if we have enough stock for all items
    for (const item of items) {
      const product = inventory.find(p => p.id === item.productId);
      if (!product) return false;
      if (product.currentStock < item.quantity) return false;
    }

    // Deduct stock
    setInventory(prev => prev.map(product => {
      const saleItem = items.find(i => i.productId === product.id);
      if (saleItem) {
        return { ...product, currentStock: product.currentStock - saleItem.quantity };
      }
      return product;
    }));

    return true;
  };

  return (
    <InventoryContext.Provider value={{ inventory, addProduct, updateProduct, deleteProduct, processSale }}>
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  const context = useContext(InventoryContext);
  if (context === undefined) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
}
