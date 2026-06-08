import React from 'react';
import { BookOpen, ShoppingCart, LogOut, Shield, Clipboard, TrendingUp, User, ClipboardList } from 'lucide-react';

interface NavbarProps {
  currentUser: any;
  cartCount: number;
  onLogout: () => void;
  currentView: string;
  setView: (view: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentUser, cartCount, onLogout, currentView, setView }) => {
  return (
    <nav className="glass-panel" style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderRadius: '0 0 16px 16px',
      padding: '16px 32px',
      marginBottom: '32px',
      borderTop: 'none'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }} onClick={() => setView('catalog')}>
        <BookOpen size={28} className="text-secondary" style={{ color: 'var(--secondary)' }} />
        <span style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.5px' }}>
          BOOK<span style={{ color: 'var(--secondary)' }}>STORE</span>
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
        <button 
          className={`btn-secondary ${currentView === 'catalog' ? 'active' : ''}`}
          onClick={() => setView('catalog')}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', border: currentView === 'catalog' ? '1px solid var(--secondary)' : '1px solid transparent' }}
        >
          <BookOpen size={18} /> Catalog
        </button>

        {currentUser && (
          <button 
            className={`btn-secondary ${currentView === 'orders' ? 'active' : ''}`}
            onClick={() => setView('orders')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', border: currentView === 'orders' ? '1px solid var(--secondary)' : '1px solid transparent' }}
          >
            <ClipboardList size={18} /> Orders
          </button>
        )}

        {currentUser?.role === 'Admin' && (
          <button 
            className={`btn-secondary ${currentView === 'admin' ? 'active' : ''}`}
            onClick={() => setView('admin')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', border: currentView === 'admin' ? '1px solid var(--secondary)' : '1px solid transparent', color: 'var(--accent)' }}
          >
            <Shield size={18} /> Admin Panel
          </button>
        )}

        {currentUser?.role === 'Manager' && (
          <button 
            className={`btn-secondary ${currentView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setView('dashboard')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', border: currentView === 'dashboard' ? '1px solid var(--secondary)' : '1px solid transparent' }}
          >
            <TrendingUp size={18} /> Dashboard
          </button>
        )}

        {(currentUser?.role === 'Clerk' || currentUser?.role === 'Manager' || currentUser?.role === 'Admin') && (
          <button 
            className={`btn-secondary ${currentView === 'inventory' ? 'active' : ''}`}
            onClick={() => setView('inventory')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', border: currentView === 'inventory' ? '1px solid var(--secondary)' : '1px solid transparent' }}
          >
            <Clipboard size={18} /> Inventory
          </button>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <div style={{ position: 'relative', cursor: 'pointer' }} onClick={() => setView('cart')}>
          <ShoppingCart size={24} style={{ color: currentView === 'cart' ? 'var(--secondary)' : 'white' }} />
          {cartCount > 0 && (
            <span style={{
              position: 'absolute',
              top: '-8px',
              right: '-8px',
              background: 'linear-gradient(135deg, var(--accent), #ff5e62)',
              color: 'white',
              borderRadius: '50%',
              width: '18px',
              height: '18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.7rem',
              fontWeight: 'bold'
            }}>
              {cartCount}
            </span>
          )}
        </div>

        {currentUser ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{currentUser.fullName}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{currentUser.role}</div>
            </div>
            <button className="btn-secondary" onClick={onLogout} style={{ padding: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <button className="btn-primary" onClick={() => setView('login')} style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
            Login
          </button>
        )}
      </div>
    </nav>
  );
};
