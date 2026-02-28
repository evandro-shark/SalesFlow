import express from 'express';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database('confeitaria.db');

// Initialize Database Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT CHECK(type IN ('individual', 'pos')) NOT NULL,
    phone TEXT,
    address TEXT,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER,
    type TEXT CHECK(type IN ('sale', 'payment', 'adjustment')) NOT NULL,
    amount REAL NOT NULL,
    description TEXT,
    date DATETIME DEFAULT CURRENT_TIMESTAMP,
    is_order BOOLEAN DEFAULT 0,
    delivery_date DATETIME,
    FOREIGN KEY(customer_id) REFERENCES customers(id)
  );

  CREATE TABLE IF NOT EXISTS production_batches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_name TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    status TEXT CHECK(status IN ('planned', 'in_progress', 'completed')) DEFAULT 'planned',
    due_date DATETIME,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS purchases (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_name TEXT NOT NULL,
    cost REAL NOT NULL,
    supplier TEXT,
    date DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    category TEXT,
    image_url TEXT
  );

  CREATE TABLE IF NOT EXISTS sale_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    transaction_id INTEGER,
    product_id INTEGER,
    quantity INTEGER,
    unit_price REAL,
    status TEXT CHECK(status IN ('pending', 'in_production', 'completed')) DEFAULT 'pending',
    FOREIGN KEY(transaction_id) REFERENCES transactions(id),
    FOREIGN KEY(product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS schedules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER,
    type TEXT CHECK(type IN ('delivery', 'collection')) NOT NULL,
    scheduled_date DATETIME NOT NULL,
    status TEXT CHECK(status IN ('pending', 'completed', 'cancelled')) DEFAULT 'pending',
    notes TEXT,
    FOREIGN KEY(customer_id) REFERENCES customers(id)
  );
`);

// Migrations for existing tables
try {
  db.prepare("ALTER TABLE transactions ADD COLUMN is_order BOOLEAN DEFAULT 0").run();
} catch (e) {}
try {
  db.prepare("ALTER TABLE transactions ADD COLUMN delivery_date DATETIME").run();
} catch (e) {}
try {
  db.prepare("ALTER TABLE sale_items ADD COLUMN status TEXT DEFAULT 'pending'").run();
} catch (e) {}

// Seed Initial Products
const productCount = db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number };
if (productCount.count === 0) {
  const seedProducts = [
    // Doces Gourmet
    { name: 'Brigadeiro Belga ao Leite', price: 3.50, category: 'Doces' },
    { name: 'Brigadeiro Ninho com Nutella', price: 4.00, category: 'Doces' },
    { name: 'Casadinho Gourmet', price: 3.50, category: 'Doces' },
    { name: 'Bicho de Pé (Morango)', price: 3.50, category: 'Doces' },
    { name: 'Surpresa de Uva', price: 4.00, category: 'Doces' },
    { name: 'Cento de Brigadeiro Tradicional', price: 180.00, category: 'Doces' },
    
    // Salgados
    { name: 'Cento de Coxinha', price: 120.00, category: 'Salgados' },
    { name: 'Cento de Bolinha de Queijo', price: 120.00, category: 'Salgados' },
    { name: 'Cento de Kibe', price: 120.00, category: 'Salgados' },
    { name: 'Cento de Esfiha de Carne', price: 130.00, category: 'Salgados' },
    { name: 'Kit Festa (50 Salgados + 50 Doces)', price: 160.00, category: 'Salgados' },

    // Bolos
    { name: 'Bolo de Chocolate c/ Morango (kg)', price: 85.00, category: 'Bolos' },
    { name: 'Bolo de Abacaxi com Coco (kg)', price: 75.00, category: 'Bolos' },
    { name: 'Bolo Red Velvet (kg)', price: 95.00, category: 'Bolos' },
    { name: 'Bolo de Cenoura com Chocolate (Un)', price: 45.00, category: 'Bolos' },
    
    // Outros
    { name: 'Caixa Degustação (6 doces)', price: 25.00, category: 'Outros' },
    { name: 'Taxa de Entrega', price: 10.00, category: 'Outros' }
  ];

  const insert = db.prepare('INSERT INTO products (name, price, category) VALUES (?, ?, ?)');
  seedProducts.forEach(p => insert.run(p.name, p.price, p.category));
  console.log('Seeded initial products');
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes

  // Customers & POS
  app.get('/api/customers', (req, res) => {
    const stmt = db.prepare(`
      SELECT c.*, 
      COALESCE(SUM(CASE WHEN t.type = 'sale' THEN t.amount ELSE 0 END), 0) - 
      COALESCE(SUM(CASE WHEN t.type = 'payment' THEN t.amount ELSE 0 END), 0) as balance 
      FROM customers c 
      LEFT JOIN transactions t ON c.id = t.customer_id 
      GROUP BY c.id
    `);
    const customers = stmt.all();
    res.json(customers);
  });

  app.post('/api/customers', (req, res) => {
    const { name, type, phone, address, notes } = req.body;
    const stmt = db.prepare('INSERT INTO customers (name, type, phone, address, notes) VALUES (?, ?, ?, ?, ?)');
    const info = stmt.run(name, type, phone, address, notes);
    res.json({ id: info.lastInsertRowid });
  });

  // Transactions
  app.get('/api/customers/:id/transactions', (req, res) => {
    const stmt = db.prepare('SELECT * FROM transactions WHERE customer_id = ? ORDER BY date DESC');
    const transactions = stmt.all(req.params.id);
    res.json(transactions);
  });

  app.post('/api/transactions', (req, res) => {
    const { customer_id, type, amount, description, date } = req.body;
    const stmt = db.prepare('INSERT INTO transactions (customer_id, type, amount, description, date) VALUES (?, ?, ?, ?, ?)');
    const info = stmt.run(customer_id, type, amount, description, date || new Date().toISOString());
    res.json({ id: info.lastInsertRowid });
  });

  // Production
  app.get('/api/production', (req, res) => {
    const stmt = db.prepare('SELECT * FROM production_batches ORDER BY due_date ASC');
    const batches = stmt.all();
    res.json(batches);
  });

  app.post('/api/production', (req, res) => {
    const { product_name, quantity, status, due_date, notes } = req.body;
    const stmt = db.prepare('INSERT INTO production_batches (product_name, quantity, status, due_date, notes) VALUES (?, ?, ?, ?, ?)');
    const info = stmt.run(product_name, quantity, status, due_date, notes);
    res.json({ id: info.lastInsertRowid });
  });

  app.put('/api/production/:id', (req, res) => {
    const { status } = req.body;
    const stmt = db.prepare('UPDATE production_batches SET status = ? WHERE id = ?');
    stmt.run(status, req.params.id);
    res.json({ success: true });
  });

  // Purchases
  app.get('/api/purchases', (req, res) => {
    const stmt = db.prepare('SELECT * FROM purchases ORDER BY date DESC');
    const purchases = stmt.all();
    res.json(purchases);
  });

  app.post('/api/purchases', (req, res) => {
    const { item_name, cost, supplier, date } = req.body;
    const stmt = db.prepare('INSERT INTO purchases (item_name, cost, supplier, date) VALUES (?, ?, ?, ?)');
    const info = stmt.run(item_name, cost, supplier, date || new Date().toISOString());
    res.json({ id: info.lastInsertRowid });
  });

  // Products
  app.get('/api/products', (req, res) => {
    const stmt = db.prepare('SELECT * FROM products ORDER BY name ASC');
    const products = stmt.all();
    res.json(products);
  });

  app.post('/api/products', (req, res) => {
    const { name, price, category, image_url } = req.body;
    const stmt = db.prepare('INSERT INTO products (name, price, category, image_url) VALUES (?, ?, ?, ?)');
    const info = stmt.run(name, price, category, image_url);
    res.json({ id: info.lastInsertRowid });
  });

  // Sales (Complex Transaction)
  app.post('/api/sales', (req, res) => {
    const { customer_id, items, total_amount, date } = req.body;
    
    const transaction = db.transaction(() => {
      // 1. Create Transaction
      const transStmt = db.prepare('INSERT INTO transactions (customer_id, type, amount, description, date) VALUES (?, ?, ?, ?, ?)');
      const description = `Venda de ${items.length} itens`;
      const transInfo = transStmt.run(customer_id, 'sale', total_amount, description, date || new Date().toISOString());
      const transactionId = transInfo.lastInsertRowid;

      // 2. Create Sale Items
      const itemStmt = db.prepare('INSERT INTO sale_items (transaction_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)');
      for (const item of items) {
        itemStmt.run(transactionId, item.product_id, item.quantity, item.unit_price);
      }
      
      return transactionId;
    });

    try {
      const transactionId = transaction();
      res.json({ id: transactionId, success: true });
    } catch (error) {
      console.error('Sale failed', error);
      res.status(500).json({ error: 'Failed to process sale' });
    }
  });

  // Schedules (Deliveries/Collections)
  app.get('/api/schedules', (req, res) => {
    const stmt = db.prepare(`
      SELECT s.*, c.name as customer_name, c.address 
      FROM schedules s 
      JOIN customers c ON s.customer_id = c.id 
      ORDER BY s.scheduled_date ASC
    `);
    const schedules = stmt.all();
    res.json(schedules);
  });

  app.post('/api/schedules', (req, res) => {
    const { customer_id, type, scheduled_date, notes } = req.body;
    const stmt = db.prepare('INSERT INTO schedules (customer_id, type, scheduled_date, notes) VALUES (?, ?, ?, ?)');
    const info = stmt.run(customer_id, type, scheduled_date, notes);
    res.json({ id: info.lastInsertRowid });
  });

  app.put('/api/schedules/:id/toggle', (req, res) => {
    const stmt = db.prepare('UPDATE schedules SET status = CASE WHEN status = "pending" THEN "completed" ELSE "pending" END WHERE id = ?');
    stmt.run(req.params.id);
    res.json({ success: true });
  });

  // Dashboard Stats
  app.get('/api/stats', (req, res) => {
    const totalDebt = db.prepare(`
      SELECT 
        (SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE type = 'sale') - 
        (SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE type = 'payment') as total
    `).get();

    const pendingProduction = db.prepare("SELECT COUNT(*) as count FROM production_batches WHERE status != 'completed'").get();
    const pendingDeliveries = db.prepare("SELECT COUNT(*) as count FROM schedules WHERE status = 'pending' AND type = 'delivery'").get();
    const pendingCollections = db.prepare("SELECT COUNT(*) as count FROM schedules WHERE status = 'pending' AND type = 'collection'").get();

    res.json({
      totalDebt: totalDebt.total,
      pendingProduction: pendingProduction.count,
      pendingDeliveries: pendingDeliveries.count,
      pendingCollections: pendingCollections.count
    });
  });


  // Finance Dashboard Stats
  app.get('/api/finance/stats', (req, res) => {
    // 1. Total Revenue (Sales)
    const revenue = db.prepare("SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = 'sale'").get() as { total: number };
    
    // 2. Total Expenses (Purchases)
    const expenses = db.prepare("SELECT COALESCE(SUM(cost), 0) as total FROM purchases").get() as { total: number };
    
    // 3. Accounts Receivable (Total Debt)
    const receivable = db.prepare(`
      SELECT 
        (SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE type = 'sale') - 
        (SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE type = 'payment') as total
    `).get() as { total: number };

    // 4. Top Selling Products
    const topProducts = db.prepare(`
      SELECT p.name, SUM(si.quantity) as quantity, SUM(si.quantity * si.unit_price) as total
      FROM sale_items si
      JOIN products p ON si.product_id = p.id
      GROUP BY p.id
      ORDER BY total DESC
      LIMIT 5
    `).all();

    // 5. Monthly Chart Data (Last 6 months)
    const chartData = db.prepare(`
      WITH months AS (
        SELECT strftime('%Y-%m', date('now', 'start of month', '-5 months')) as month
        UNION ALL
        SELECT strftime('%Y-%m', date(month, '+1 month'))
        FROM months
        WHERE month < strftime('%Y-%m', date('now'))
      )
      SELECT 
        m.month,
        COALESCE(SUM(CASE WHEN t.type = 'sale' THEN t.amount ELSE 0 END), 0) as sales,
        COALESCE((SELECT SUM(cost) FROM purchases WHERE strftime('%Y-%m', date) = m.month), 0) as expenses
      FROM months m
      LEFT JOIN transactions t ON strftime('%Y-%m', t.date) = m.month
      GROUP BY m.month
    `).all();

    res.json({
      revenue: revenue.total,
      expenses: expenses.total,
      profit: revenue.total - expenses.total,
      receivable: receivable.total,
      topProducts,
      chartData
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
