import express, { Request, Response } from 'express';
import cors from 'cors';
import { initializeDatabase, getDatabase } from '../database/init';

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
initializeDatabase();

// Types
interface MenuItem {
  id: number;
  name: string;
  price: number;
  category: string;
  description?: string;
  image_url?: string;
  available: number;
}

interface OrderItem {
  menu_item_id: number;
  quantity: number;
  price: number;
}

interface CreateOrderRequest {
  customer_name?: string;
  table_number?: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  total: number;
}

// Routes

// Get all menu items or filter by category
app.get('/api/menu', (req: Request, res: Response) => {
  try {
    const db = getDatabase();
    const { category } = req.query;
    
    let query = 'SELECT * FROM menu_items WHERE available = 1';
    let items: MenuItem[];
    
    if (category && category !== 'All') {
      query += ' AND category = ?';
      items = db.prepare(query).all(category) as MenuItem[];
    } else {
      items = db.prepare(query).all() as MenuItem[];
    }
    
    res.json(items);
  } catch (error) {
    console.error('Error fetching menu items:', error);
    res.status(500).json({ error: 'Failed to fetch menu items' });
  }
});

// Get menu item by ID
app.get('/api/menu/:id', (req: Request, res: Response) => {
  try {
    const db = getDatabase();
    const { id } = req.params;
    
    const item = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(id) as MenuItem;
    
    if (!item) {
      return res.status(404).json({ error: 'Menu item not found' });
    }
    
    res.json(item);
  } catch (error) {
    console.error('Error fetching menu item:', error);
    res.status(500).json({ error: 'Failed to fetch menu item' });
  }
});

// Create a new order
app.post('/api/orders', (req: Request, res: Response) => {
  try {
    const db = getDatabase();
    const orderData: CreateOrderRequest = req.body;
    
    // Generate order number
    const orderNumber = `ORD${Date.now()}`;
    
    // Insert order
    const insertOrder = db.prepare(`
      INSERT INTO orders (order_number, customer_name, table_number, subtotal, tax, total)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    const result = insertOrder.run(
      orderNumber,
      orderData.customer_name || null,
      orderData.table_number || null,
      orderData.subtotal,
      orderData.tax,
      orderData.total
    );
    
    const orderId = result.lastInsertRowid;
    
    // Insert order items
    const insertOrderItem = db.prepare(`
      INSERT INTO order_items (order_id, menu_item_id, quantity, price)
      VALUES (?, ?, ?, ?)
    `);
    
    for (const item of orderData.items) {
      insertOrderItem.run(orderId, item.menu_item_id, item.quantity, item.price);
    }
    
    res.status(201).json({
      id: orderId,
      order_number: orderNumber,
      message: 'Order created successfully'
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

// Get order history
app.get('/api/orders/history', (req: Request, res: Response) => {
  try {
    const db = getDatabase();
    
    const orders = db.prepare(`
      SELECT 
        o.*,
        COUNT(oi.id) as item_count
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      GROUP BY o.id
      ORDER BY o.created_at DESC
      LIMIT 50
    `).all();
    
    res.json(orders);
  } catch (error) {
    console.error('Error fetching order history:', error);
    res.status(500).json({ error: 'Failed to fetch order history' });
  }
});

// Get specific order with items
app.get('/api/orders/:id', (req: Request, res: Response) => {
  try {
    const db = getDatabase();
    const { id } = req.params;
    
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    const items = db.prepare(`
      SELECT 
        oi.*,
        mi.name,
        mi.category
      FROM order_items oi
      JOIN menu_items mi ON oi.menu_item_id = mi.id
      WHERE oi.order_id = ?
    `).all(id);
    
    res.json(Object.assign({}, order, { items }));
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', message: 'Restaurant POS API is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Restaurant POS API server running on http://localhost:${PORT}`);
});
