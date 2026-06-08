import React, { useState } from 'react';
import { ShoppingCart } from '../patterns/Composite/ShoppingCart';
import { OrderServiceFacade } from '../patterns/Facade/OrderServiceFacade';
import { CreditCard, MapPin, ClipboardCheck, AlertCircle } from 'lucide-react';

interface CheckoutViewProps {
  cart: ShoppingCart;
  currentUser: any;
  onOrderSuccess: (orderId: number) => void;
  setView: (view: string) => void;
}

export const CheckoutView: React.FC<CheckoutViewProps> = ({ cart, currentUser, onOrderSuccess, setView }) => {
  const [shippingAddress, setShippingAddress] = useState(currentUser?.address || '123 Nguyen Hue, Quan 1, TPHCM');
  // Default customer ID: use 1 (seeded Nguyen Khach Hang) or currentUser ID
  const customerId = 1; 
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Coordinates Composite, Iterator, and Command patterns via the Facade pattern
      const result = await OrderServiceFacade.placeOrder(
        customerId,
        shippingAddress,
        cart
      );

      if (result.success) {
        cart.clear(); // Empty local cart
        onOrderSuccess(result.orderId);
        setView('orders');
      }
    } catch (err: any) {
      setError(err.message || 'Checkout failed. Please check stock levels or try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 320px', gap: '32px', maxWidth: '960px', margin: '0 auto' }}>
      <div className="glass-panel" style={{ height: 'fit-content' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '16px', marginBottom: '24px' }}>
          <ClipboardCheck size={28} style={{ color: 'var(--secondary)' }} />
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Complete Checkout</h2>
        </div>

        {error && (
          <div style={{
            background: 'rgba(220, 53, 69, 0.15)',
            border: '1px solid rgba(220, 53, 69, 0.4)',
            color: '#ff6b7b',
            borderRadius: '8px',
            padding: '12px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.9rem'
          }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handlePlaceOrder} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
              SHIPPING ADDRESS
            </label>
            <div style={{ position: 'relative' }}>
              <MapPin size={18} style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} />
              <textarea
                placeholder="Enter full shipping address..."
                value={shippingAddress}
                onChange={e => setShippingAddress(e.target.value)}
                required
                rows={3}
                style={{ paddingLeft: '44px', resize: 'vertical' }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
              PAYMENT METHOD
            </label>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid var(--glass-border)',
              borderRadius: '8px',
              padding: '16px'
            }}>
              <CreditCard size={20} style={{ color: 'var(--secondary)' }} />
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>Credit Card (Mocked)</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Adapted via Stripe Gateway API</div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
            <button type="button" className="btn-secondary" onClick={() => setView('cart')} style={{ flex: 1 }}>
              Back to Cart
            </button>
            <button type="submit" className="btn-primary" disabled={loading} style={{ flex: 2, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              {loading ? 'Processing Transaction...' : 'Place Order & Pay'}
            </button>
          </div>
        </form>
      </div>

      {/* Cart Summary Panel */}
      <div className="glass-panel" style={{ height: 'fit-content', background: 'var(--bg-secondary)' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '20px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px' }}>
          Order Summary
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
          {cart.getItems().map(item => (
            <div key={item.getId()} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--text-secondary)', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {item.getName()} <span style={{ color: 'var(--text-muted)' }}>x{item.getQuantity()}</span>
              </span>
              <span style={{ fontWeight: 600 }}>{formatPrice(item.getTotal())}</span>
            </div>
          ))}
        </div>

        <div style={{
          borderTop: '1px solid var(--glass-border)',
          paddingTop: '16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Total Cost:</span>
          <span style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--secondary)' }}>
            {formatPrice(cart.getTotal())}
          </span>
        </div>
      </div>
    </div>
  );
};
