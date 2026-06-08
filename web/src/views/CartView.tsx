import React from 'react';
import { ShoppingCart as CompositeCart, CartItem } from '../patterns/Composite/ShoppingCart';
import { Trash2, ArrowRight, Minus, Plus, ShoppingCart as CartIcon } from 'lucide-react';

interface CartViewProps {
  cart: CompositeCart;
  onUpdateQuantity: (productId: number, delta: number) => void;
  onRemoveItem: (productId: number) => void;
  setView: (view: string) => void;
}

export const CartView: React.FC<CartViewProps> = ({ cart, onUpdateQuantity, onRemoveItem, setView }) => {
  const items = cart.getItems();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  return (
    <div className="glass-panel animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '16px', marginBottom: '24px' }}>
        <CartIcon size={28} className="text-secondary" style={{ color: 'var(--secondary)' }} />
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Your Shopping Cart</h2>
      </div>

      {items.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 0' }}>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Your cart is currently empty.</p>
          <button className="btn-primary" onClick={() => setView('catalog')}>Browse Catalogue</button>
        </div>
      ) : (
        <div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {items.map(item => (
              <div key={item.getId()} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--glass-border)',
                borderRadius: '8px',
                padding: '16px',
                flexWrap: 'wrap',
                gap: '16px'
              }}>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '4px' }}>{item.getName()}</h4>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    Unit Price: {formatPrice(item.getPrice())}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', padding: '4px' }}>
                    <button 
                      className="btn-secondary" 
                      onClick={() => onUpdateQuantity(item.getId(), -1)}
                      style={{ padding: '6px 8px', minWidth: 'auto' }}
                    >
                      <Minus size={14} />
                    </button>
                    <span style={{ fontWeight: 'bold', minWidth: '20px', textAlign: 'center' }}>{item.getQuantity()}</span>
                    <button 
                      className="btn-secondary" 
                      onClick={() => onUpdateQuantity(item.getId(), 1)}
                      style={{ padding: '6px 8px', minWidth: 'auto' }}
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <div style={{ fontWeight: 700, minWidth: '100px', textAlign: 'right' }}>
                    {formatPrice(item.getTotal())}
                  </div>

                  <button 
                    className="btn-secondary" 
                    onClick={() => onRemoveItem(item.getId())}
                    style={{ padding: '8px', color: 'var(--status-cancelled)' }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div style={{ 
            marginTop: '32px', 
            borderTop: '1px solid var(--glass-border)', 
            paddingTop: '24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px'
          }}>
            <div>
              <span style={{ color: 'var(--text-secondary)', marginRight: '8px' }}>Total Price (Composite total):</span>
              <span style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--secondary)' }}>
                {formatPrice(cart.getTotal())}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button className="btn-secondary" onClick={() => setView('catalog')}>Continue Shopping</button>
              <button 
                className="btn-primary" 
                onClick={() => setView('checkout')}
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                Checkout <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
