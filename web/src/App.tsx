import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { LoginView } from './views/LoginView';
import { CatalogView } from './views/CatalogView';
import { CartView } from './views/CartView';
import { CheckoutView } from './views/CheckoutView';
import { OrderDetailsView } from './views/OrderDetailsView';
import { AdminUsersView } from './views/AdminUsersView';
import { InventoryView } from './views/InventoryView';
import { DashboardView } from './views/DashboardView';
import { ShoppingCart, CartItem } from './patterns/Composite/ShoppingCart';

export default function App() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [currentView, setView] = useState<string>('catalog');
  const [cart] = useState<ShoppingCart>(new ShoppingCart());
  const [cartTrigger, setCartTrigger] = useState(0);
  
  useEffect(() => {
    // Load user from localStorage on startup
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLoginSuccess = (user: any, token: string) => {
    setCurrentUser(user);
    setView('catalog');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setCurrentUser(null);
    setView('catalog');
  };

  const handleAddToCart = (item: CartItem) => {
    cart.addItem(item);
    setCartTrigger(prev => prev + 1);
  };

  const handleUpdateQuantity = (productId: number, delta: number) => {
    const item = cart.getItems().find(i => i.getId() === productId);
    if (item && item instanceof CartItem) {
      const newQty = item.getQuantity() + delta;
      cart.removeItem(productId);
      if (newQty > 0) {
        cart.addItem(new CartItem(item.getId(), item.getName(), item.getPrice(), newQty));
      }
      setCartTrigger(prev => prev + 1);
    }
  };

  const handleRemoveItem = (productId: number) => {
    cart.removeItem(productId);
    setCartTrigger(prev => prev + 1);
  };

  const handleOrderSuccess = (orderId: number) => {
    setCartTrigger(prev => prev + 1);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar 
        currentUser={currentUser} 
        cartCount={cart.getQuantity()} 
        onLogout={handleLogout} 
        currentView={currentView}
        setView={setView}
      />
      
      <main style={{ flex: 1, padding: '0 32px 32px 32px', maxWidth: '1280px', margin: '0 auto', width: '100%' }}>
        {currentView === 'catalog' && (
          <CatalogView onAddToCart={handleAddToCart} setView={setView} />
        )}
        {currentView === 'login' && (
          <LoginView onLoginSuccess={handleLoginSuccess} setView={setView} />
        )}
        {currentView === 'cart' && (
          <CartView 
            cart={cart} 
            onUpdateQuantity={handleUpdateQuantity} 
            onRemoveItem={handleRemoveItem} 
            setView={setView} 
          />
        )}
        {currentView === 'checkout' && (
          <CheckoutView 
            cart={cart} 
            currentUser={currentUser} 
            onOrderSuccess={handleOrderSuccess} 
            setView={setView} 
          />
        )}
        {currentView === 'orders' && (
          <OrderDetailsView currentUser={currentUser} />
        )}
        {currentView === 'admin' && currentUser?.role === 'Admin' && (
          <AdminUsersView />
        )}
        {currentView === 'inventory' && (currentUser?.role === 'Clerk' || currentUser?.role === 'Manager' || currentUser?.role === 'Admin') && (
          <InventoryView />
        )}
        {currentView === 'dashboard' && currentUser?.role === 'Manager' && (
          <DashboardView />
        )}
      </main>
      
      <footer style={{
        textAlign: 'center',
        padding: '24px',
        color: 'var(--text-muted)',
        fontSize: '0.85rem',
        borderTop: '1px solid var(--glass-border)',
        marginTop: '48px',
        background: 'rgba(10, 10, 22, 0.4)'
      }}>
        BookStore Management System &copy; {new Date().getFullYear()} — Designed for Software Architecture final evaluation.
      </footer>
    </div>
  );
}
