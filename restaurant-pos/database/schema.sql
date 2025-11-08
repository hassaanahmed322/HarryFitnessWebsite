-- Restaurant POS Database Schema

-- Menu Items Table
CREATE TABLE IF NOT EXISTS menu_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    available INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Orders Table
CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_number TEXT UNIQUE NOT NULL,
    customer_name TEXT,
    table_number TEXT,
    subtotal REAL NOT NULL,
    tax REAL NOT NULL,
    total REAL NOT NULL,
    status TEXT DEFAULT 'completed',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    menu_item_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    price REAL NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (menu_item_id) REFERENCES menu_items(id)
);

-- Insert Sample Menu Items
INSERT INTO menu_items (name, price, category, description) VALUES
-- Appetizers
('Caesar Salad', 8.99, 'Appetizers', 'Fresh romaine lettuce with Caesar dressing'),
('Mozzarella Sticks', 7.99, 'Appetizers', 'Crispy mozzarella with marinara sauce'),
('Bruschetta', 6.99, 'Appetizers', 'Toasted bread with tomatoes and basil'),
('Onion Rings', 6.49, 'Appetizers', 'Crispy golden onion rings'),
('Garlic Bread', 5.99, 'Appetizers', 'Toasted bread with garlic butter'),
('Nachos', 9.99, 'Appetizers', 'Tortilla chips with cheese and toppings'),

-- Mains
('Wings', 11.99, 'Mains', 'Spicy buffalo wings with ranch'),
('Ribeye Steak', 24.99, 'Mains', 'Premium ribeye steak grilled to perfection'),
('Grilled Salmon', 19.99, 'Mains', 'Fresh Atlantic salmon with herbs'),
('Chicken Parmesan', 16.99, 'Mains', 'Breaded chicken with marinara and cheese'),
('BBQ Ribs', 21.99, 'Mains', 'Slow-cooked ribs with BBQ sauce'),
('Pasta Carbonara', 14.99, 'Mains', 'Creamy pasta with bacon'),

-- Desserts
('Chocolate Cake', 7.99, 'Desserts', 'Rich chocolate layer cake'),
('Cheesecake', 8.49, 'Desserts', 'New York style cheesecake'),
('Tiramisu', 8.99, 'Desserts', 'Classic Italian dessert'),
('Ice Cream Sundae', 6.99, 'Desserts', 'Vanilla ice cream with toppings'),
('Apple Pie', 7.49, 'Desserts', 'Homemade apple pie with cinnamon'),

-- Beverages
('Coca Cola', 2.99, 'Beverages', 'Classic Coca Cola'),
('Sprite', 2.99, 'Beverages', 'Lemon-lime soda'),
('Orange Juice', 3.99, 'Beverages', 'Fresh squeezed orange juice'),
('Coffee', 2.49, 'Beverages', 'Freshly brewed coffee'),
('Iced Tea', 2.99, 'Beverages', 'Sweet or unsweet tea'),
('Lemonade', 3.49, 'Beverages', 'Fresh lemonade');
