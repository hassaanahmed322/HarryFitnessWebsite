'use client';

import { useState, useEffect } from 'react';
import { MenuItem, CartItem, Category } from '@/types';

const API_URL = 'http://localhost:3001/api';
const TAX_RATE = 0.08;

export default function Home() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<Category>('All');
  const [customerInfo, setCustomerInfo] = useState('');
  const [orderHistory, setOrderHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const categories: Category[] = ['All', 'Appetizers', 'Mains', 'Desserts', 'Beverages'];

  // Fetch menu items
  useEffect(() => {
    fetchMenuItems();
    fetchOrderHistory();
  }, [selectedCategory]);

  const fetchMenuItems = async () => {
    try {
      const url = selectedCategory === 'All' 
        ? `${API_URL}/menu`
        : `${API_URL}/menu?category=${selectedCategory}`;
      const response = await fetch(url);
      const data = await response.json();
      setMenuItems(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching menu items:', error);
      setLoading(false);
    }
  };

  const fetchOrderHistory = async () => {
    try {
      const response = await fetch(`${API_URL}/orders/history`);
      const data = await response.json();
      setOrderHistory(data);
    } catch (error) {
      console.error('Error fetching order history:', error);
    }
  };

  const addToCart = (item: MenuItem) => {
    const existingItem = cart.find(cartItem => cartItem.id === item.id);
    
    if (existingItem) {
      setCart(cart.map(cartItem =>
        cartItem.id === item.id
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem
      ));
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
  };

  const updateQuantity = (id: number, change: number) => {
    setCart(cart.map(item => {
      if (item.id === id) {
        const newQuantity = item.quantity + change;
        return newQuantity > 0 ? { ...item, quantity: newQuantity } : item;
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const removeFromCart = (id: number) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const calculateSubtotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const calculateTax = () => {
    return calculateSubtotal() * TAX_RATE;
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax();
  };

  const completeOrder = async () => {
    if (cart.length === 0) {
      alert('Please add items to the cart');
      return;
    }

    const orderData = {
      customer_name: customerInfo.split(' or ')[0] || undefined,
      table_number: customerInfo.split(' or ')[1] || undefined,
      items: cart.map(item => ({
        menu_item_id: item.id,
        quantity: item.quantity,
        price: item.price
      })),
      subtotal: calculateSubtotal(),
      tax: calculateTax(),
      total: calculateTotal()
    };

    try {
      const response = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });

      if (response.ok) {
        const result = await response.json();
        alert(`Order ${result.order_number} completed successfully!`);
        setCart([]);
        setCustomerInfo('');
        fetchOrderHistory();
      }
    } catch (error) {
      console.error('Error completing order:', error);
      alert('Failed to complete order');
    }
  };

  const clearOrder = () => {
    setCart([]);
    setCustomerInfo('');
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="flex items-center justify-between px-6 py-4">
          <h1 className="text-2xl font-bold text-gray-900">Restaurant POS</h1>
          <button 
            onClick={fetchOrderHistory}
            className="flex items-center gap-2 text-gray-700 hover:text-gray-900"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Order History ({orderHistory.length})
          </button>
        </div>
        
        {/* Promotional Banner */}
        <div className="bg-emerald-600 text-white px-6 py-2 overflow-hidden">
          <div className="flex gap-8 animate-scroll whitespace-nowrap">
            <span>🍕 Daily Special: Buy 2 Pizzas Get 1 Free!</span>
            <span>🥩 New Menu Item: Ribeye Steak - Only $24.99</span>
            <span>🍹 Happy Hour: 20% off all beverages 3-6 PM</span>
          </div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-140px)]">
        {/* Left Panel - Menu */}
        <div className="flex-1 overflow-y-auto p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-900">Menu</h2>
          
          {/* Category Filters */}
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors ${
                  selectedCategory === category
                    ? 'bg-black text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Menu Grid */}
          {loading ? (
            <div className="text-center py-12 text-gray-500">Loading menu...</div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {menuItems.map(item => (
                <div
                  key={item.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow bg-white"
                >
                  <div className="aspect-square bg-gray-100 rounded-lg mb-3 flex items-center justify-center">
                    <span className="text-4xl">🍽️</span>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">{item.name}</h3>
                  <p className="text-emerald-600 font-bold mb-3">${item.price.toFixed(2)}</p>
                  <button
                    onClick={() => addToCart(item)}
                    className="w-full bg-black text-white py-2 rounded-lg hover:bg-gray-800 transition-colors"
                  >
                    Add
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Panel - Current Order */}
        <div className="w-[400px] border-l border-gray-200 bg-gray-50 flex flex-col">
          <div className="p-6 flex-1 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Current Order</h2>
              <span className="text-sm text-gray-500">{cart.length} items</span>
            </div>

            {/* Customer Info */}
            <input
              type="text"
              placeholder="e.g., Table 5 or John Doe"
              value={customerInfo}
              onChange={(e) => setCustomerInfo(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />

            {/* Cart Items */}
            <div className="space-y-3">
              {cart.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <p>No items in cart</p>
                  <p className="text-sm mt-2">Add items from the menu</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="bg-white rounded-lg p-3 border border-gray-200">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{item.name}</h4>
                        <p className="text-sm text-gray-500">${item.price.toFixed(2)}</p>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
                        >
                          -
                        </button>
                        <span className="w-8 text-center font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
                        >
                          +
                        </button>
                      </div>
                      <span className="font-semibold text-gray-900">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Order Summary Footer */}
          <div className="border-t border-gray-200 bg-white p-6">
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>${calculateSubtotal().toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Tax (8%)</span>
                <span>${calculateTax().toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t">
                <span>Total</span>
                <span>${calculateTotal().toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={completeOrder}
              disabled={cart.length === 0}
              className="w-full bg-emerald-500 text-white py-3 rounded-lg font-semibold hover:bg-emerald-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed mb-2"
            >
              Complete Order
            </button>

            <button
              onClick={clearOrder}
              className="w-full border border-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Clear Order
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
