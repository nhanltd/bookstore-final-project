import React, { useEffect, useState } from 'react';
import { OrderService } from '../services/OrderService';
import { OrderServiceFacade } from '../patterns/Facade/OrderServiceFacade';
import { ClipboardList, ArrowRight, Truck, CheckCircle, XCircle, AlertCircle, Clock } from 'lucide-react';

interface OrderDetailsViewProps {
  currentUser: any;
}

export const OrderDetailsView: React.FC<OrderDetailsViewProps> = ({ currentUser }) => {
  const [orders, setOrders] = useState<any[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const data = await OrderService.getOrders();
      setOrders(data);
      // If we already selected an order, refresh it
      if (selectedOrder) {
        const refreshed = await OrderService.getOrderById(selectedOrder.orderId);
        setSelectedOrder(refreshed);
      }
    } catch (err) {
      console.error('Failed to load orders', err);
    } finally {
      setLoading(false);
    }
  };

  const selectOrder = async (orderId: number) => {
    try {
      setMessage('');
      setError('');
      const data = await OrderService.getOrderById(orderId);
      setSelectedOrder(data);
    } catch (err) {
      console.error('Failed to load order details', err);
    }
  };

  const handleAction = async (action: 'pay' | 'ship' | 'deliver' | 'cancel') => {
    if (!selectedOrder) return;
    setUpdating(true);
    setMessage('');
    setError('');

    try {
      let result;
      if (action === 'cancel') {
        // Run via Facade Pattern
        result = await OrderServiceFacade.cancelOrder(selectedOrder.orderId);
      } else {
        result = await OrderService.updateStatus(selectedOrder.orderId, action);
      }
      setMessage(result.message);
      // Reload lists
      await loadOrders();
      // Reload current selected order details
      const refreshed = await OrderService.getOrderById(selectedOrder.orderId);
      setSelectedOrder(refreshed);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Operation failed');
    } finally {
      setUpdating(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const renderStatusTimeline = (status: string) => {
    const states = ['Pending', 'Paid', 'Shipped', 'Delivered'];
    const isCancelled = status === 'Cancelled';
    const activeIndex = states.indexOf(status);

    if (isCancelled) {
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--status-cancelled)', background: 'rgba(220, 53, 69, 0.08)', padding: '12px 16px', borderRadius: '8px', border: '1px solid rgba(220, 53, 69, 0.2)' }}>
          <XCircle size={20} />
          <span style={{ fontWeight: 600 }}>This order has been Cancelled. Reserved stock was released.</span>
        </div>
      );
    }

    return (
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', margin: '24px 0', padding: '0 10px' }}>
        {/* Timeline Bar */}
        <div style={{ position: 'absolute', top: '15px', left: '24px', right: '24px', height: '2px', background: 'var(--glass-border)', zIndex: 1 }}>
          <div style={{ height: '100%', background: 'var(--secondary)', width: `${(activeIndex / 3) * 100}%`, transition: 'all 0.5s ease' }} />
        </div>

        {states.map((st, idx) => {
          const isActive = idx <= activeIndex;
          const isCurrent = idx === activeIndex;

          return (
            <div key={st} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', zIndex: 2, position: 'relative' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: isCurrent ? 'var(--secondary)' : isActive ? 'var(--primary)' : 'var(--bg-secondary)',
                border: isActive ? '2px solid transparent' : '2px solid var(--glass-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: isCurrent ? '0 0 12px var(--secondary-glow)' : 'none',
                color: isActive ? 'white' : 'var(--text-muted)',
                transition: 'all 0.3s ease'
              }}>
                {idx === 0 && <Clock size={16} />}
                {idx === 1 && <CheckCircle size={16} />}
                {idx === 2 && <Truck size={16} />}
                {idx === 3 && <CheckCircle size={16} />}
              </div>
              <span style={{
                fontSize: '0.8rem',
                fontWeight: isCurrent ? 'bold' : 500,
                color: isCurrent ? 'var(--secondary)' : isActive ? 'white' : 'var(--text-muted)'
              }}>{st}</span>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '320px minmax(300px, 1fr)', gap: '32px' }}>
      {/* Orders List Panel */}
      <div className="glass-panel" style={{ height: '70vh', overflowY: 'auto' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ClipboardList size={20} /> Order History
        </h3>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>Loading...</div>
        ) : orders.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px' }}>No orders found.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {orders.map(o => {
              const isSelected = selectedOrder?.orderId === o.orderId;
              return (
                <div 
                  key={o.orderId}
                  onClick={() => selectOrder(o.orderId)}
                  className={`glass-panel ${isSelected ? 'active' : ''}`}
                  style={{
                    padding: '12px 16px',
                    cursor: 'pointer',
                    background: isSelected ? 'rgba(0, 240, 255, 0.05)' : 'rgba(255, 255, 255, 0.02)',
                    borderColor: isSelected ? 'var(--secondary)' : 'var(--glass-border)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontWeight: 'bold' }}>ORD-{o.orderId}</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {new Date(o.orderDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--secondary)' }}>
                      {formatPrice(o.totalAmount)}
                    </span>
                    <span className={`badge badge-${o.status.toLowerCase()}`}>{o.status}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Order Details Panel */}
      <div className="glass-panel" style={{ minHeight: '70vh' }}>
        {selectedOrder ? (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--glass-border)', paddingBottom: '16px', marginBottom: '24px' }}>
              <div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Order ORD-{selectedOrder.orderId}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  Placed on: {new Date(selectedOrder.orderDate).toLocaleString()}
                </p>
              </div>
              <span className={`badge badge-${selectedOrder.status.toLowerCase()}`} style={{ fontSize: '0.95rem', padding: '6px 12px' }}>
                {selectedOrder.status}
              </span>
            </div>

            {/* Success/Error Alerts */}
            {message && (
              <div style={{ background: 'rgba(40, 167, 73, 0.15)', border: '1px solid rgba(40, 167, 73, 0.4)', color: '#6bff85', borderRadius: '8px', padding: '12px', marginBottom: '20px', fontSize: '0.9rem' }}>
                {message}
              </div>
            )}
            {error && (
              <div style={{ background: 'rgba(220, 53, 69, 0.15)', border: '1px solid rgba(220, 53, 69, 0.4)', color: '#ff6b7b', borderRadius: '8px', padding: '12px', marginBottom: '20px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertCircle size={16} /> {error}
              </div>
            )}

            {/* Timeline Stepper */}
            {renderStatusTimeline(selectedOrder.status)}

            {/* Client/Admin Operations (State Pattern Actions) */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '24px', background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
              <h4 style={{ width: '100%', fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
                Order Workflow Controls (State transitions)
              </h4>
              
              {/* Customer/Cashier actions */}
              {selectedOrder.status === 'Pending' && (
                <button 
                  className="btn-primary" 
                  disabled={updating}
                  onClick={() => handleAction('pay')}
                >
                  Confirm Payment (Mark Paid)
                </button>
              )}

              {/* Clerk/Staff actions */}
              {selectedOrder.status === 'Paid' && (currentUser?.role === 'Clerk' || currentUser?.role === 'Manager' || currentUser?.role === 'Admin') && (
                <button 
                  className="btn-primary" 
                  disabled={updating}
                  onClick={() => handleAction('ship')}
                  style={{ background: 'linear-gradient(135deg, #17a2b8, #00f0ff)' }}
                >
                  Ship Package
                </button>
              )}

              {selectedOrder.status === 'Shipped' && (currentUser?.role === 'Clerk' || currentUser?.role === 'Manager' || currentUser?.role === 'Admin') && (
                <button 
                  className="btn-primary" 
                  disabled={updating}
                  onClick={() => handleAction('deliver')}
                  style={{ background: 'linear-gradient(135deg, #28a745, #17f369)' }}
                >
                  Confirm Delivery
                </button>
              )}

              {/* Cancel operation (Undoable/state reversion) */}
              {(selectedOrder.status === 'Pending' || selectedOrder.status === 'Paid') && (
                <button 
                  className="btn-danger" 
                  disabled={updating}
                  onClick={() => handleAction('cancel')}
                >
                  Cancel Order
                </button>
              )}

              {selectedOrder.status === 'Delivered' && (
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No state operations available. Order completed.</span>
              )}
              {selectedOrder.status === 'Cancelled' && (
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No state operations available. Order cancelled.</span>
              )}
            </div>

            {/* Order Items Table */}
            <div style={{ marginBottom: '24px' }}>
              <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px' }}>
                Order Items
              </h4>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-secondary)' }}>
                    <th style={{ padding: '12px 8px' }}>Book Name</th>
                    <th style={{ padding: '12px 8px', textAlign: 'right' }}>Price</th>
                    <th style={{ padding: '12px 8px', textAlign: 'center' }}>Qty</th>
                    <th style={{ padding: '12px 8px', textAlign: 'right' }}>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedOrder.orderItems?.map((item: any) => (
                    <tr key={item.orderItemId} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                      <td style={{ padding: '12px 8px', fontWeight: 500 }}>{item.product?.name || `Product ID ${item.productId}`}</td>
                      <td style={{ padding: '12px 8px', textAlign: 'right' }}>{formatPrice(item.unitPrice)}</td>
                      <td style={{ padding: '12px 8px', textAlign: 'center' }}>{item.quantity}</td>
                      <td style={{ padding: '12px 8px', textAlign: 'right', fontWeight: 600 }}>{formatPrice(item.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Order details and meta */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', borderTop: '1px solid var(--glass-border)', paddingTop: '20px' }}>
              <div>
                <h5 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
                  Shipping Information
                </h5>
                <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)' }}>{selectedOrder.shippingAddress}</p>
                {selectedOrder.shipment?.trackingNumber && (
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    Tracking: <strong>{selectedOrder.shipment.trackingNumber}</strong>
                  </p>
                )}
              </div>
              <div>
                <h5 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
                  Payment Information
                </h5>
                <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)' }}>Reference: {selectedOrder.paymentRef || 'N/A'}</p>
              </div>
              <div>
                <h5 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
                  Total Payment
                </h5>
                <p style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--secondary)' }}>
                  {formatPrice(selectedOrder.totalAmount)}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', gap: '12px' }}>
            <ClipboardList size={48} />
            <p>Select an order from the list to view tracking details.</p>
          </div>
        )}
      </div>
    </div>
  );
};
