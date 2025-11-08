export interface MenuItem {
  id: number;
  name: string;
  price: number;
  category: string;
  description?: string;
  image_url?: string;
  available: number;
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export interface Order {
  id?: number;
  order_number?: string;
  customer_name?: string;
  table_number?: string;
  items: {
    menu_item_id: number;
    quantity: number;
    price: number;
  }[];
  subtotal: number;
  tax: number;
  total: number;
  created_at?: string;
}

export type Category = 'All' | 'Appetizers' | 'Mains' | 'Desserts' | 'Beverages';
