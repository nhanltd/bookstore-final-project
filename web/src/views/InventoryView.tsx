import React, { useEffect, useState } from 'react';
import { InventoryService } from '../services/InventoryService';
import { Clipboard, Edit3, Settings, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';

export const InventoryView: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState('');
  const [editingItem, setEditingItem] = useState<any | null>(null);

  // Edit fields
  const [quantityOnHand, setQuantityOnHand] = useState<number>(0);
  const [reorderThreshold, setReorderThreshold] = useState<number>(5);

  useEffect(() => {
    loadInventory();
  }, []);

  const loadInventory = async () => {
    try {
      setLoading(true);
      const data = await InventoryService.getInventory();
      setItems(data);
    } catch (err) {
      console.error('Failed to load inventory', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenEdit = (item: any) => {
    setEditingItem(item);
    setQuantityOnHand(item.quantityOnHand);
    setReorderThreshold(item.reorderThreshold);
  };

  const handleSaveAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    setSuccess('');

    try {
      await InventoryService.adjustStock(
        editingItem.productId,
        quantityOnHand,
        reorderThreshold
      );

      setSuccess(`Inventory for "${editingItem.productName}" updated successfully!`);
      setEditingItem(null);
      await loadInventory();
    } catch (err) {
      console.error('Failed to adjust stock', err);
    }
  };

  return (
    <div className="glass-panel animate-fade-in" style={{ maxWidth: '1000px', margin: '0 auto' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Clipboard size={28} style={{ color: 'var(--secondary)' }} /> Inventory Stock Tracking
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>Review quantities on hand, thresholds, and adjust book stock</p>
        </div>
        <button className="btn-secondary" onClick={loadInventory} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {success && (
        <div style={{ background: 'rgba(40, 167, 73, 0.15)', border: '1px solid rgba(40, 167, 73, 0.4)', color: '#6bff85', borderRadius: '8px', padding: '12px', marginBottom: '24px', fontSize: '0.9rem' }}>
          {success}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>Loading stock levels...</div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-secondary)' }}>
                <th style={{ padding: '12px 8px' }}>Book SKU</th>
                <th style={{ padding: '12px 8px' }}>Title</th>
                <th style={{ padding: '12px 8px', textAlign: 'right' }}>Stock on Hand</th>
                <th style={{ padding: '12px 8px', textAlign: 'right' }}>Reserved Stock</th>
                <th style={{ padding: '12px 8px', textAlign: 'right' }}>Reorder Threshold</th>
                <th style={{ padding: '12px 8px' }}>Status</th>
                <th style={{ padding: '12px 8px', textAlign: 'center' }}>Modify</th>
              </tr>
            </thead>
            <tbody>
              {items.map(i => {
                const isOutOfStock = i.quantityOnHand <= 0;
                const isLowStock = i.quantityOnHand <= i.reorderThreshold && !isOutOfStock;
                
                return (
                  <tr key={i.inventoryId} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <td style={{ padding: '12px 8px', fontWeight: 'bold', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{i.productSku}</td>
                    <td style={{ padding: '12px 8px', fontWeight: 500 }}>{i.productName}</td>
                    <td style={{ padding: '12px 8px', textAlign: 'right', fontWeight: 'bold' }}>{i.quantityOnHand}</td>
                    <td style={{ padding: '12px 8px', textAlign: 'right', color: 'var(--text-secondary)' }}>{i.reservedQuantity}</td>
                    <td style={{ padding: '12px 8px', textAlign: 'right' }}>{i.reorderThreshold}</td>
                    <td style={{ padding: '12px 8px' }}>
                      {isOutOfStock ? (
                        <span className="badge badge-cancelled">No Stock</span>
                      ) : isLowStock ? (
                        <span className="badge badge-pending">Low Stock</span>
                      ) : (
                        <span className="badge badge-paid">Healthy</span>
                      )}
                    </td>
                    <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                      <button 
                        className="btn-secondary"
                        onClick={() => handleOpenEdit(i)}
                        style={{ padding: '6px 10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      >
                        <Edit3 size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Adjust Inventory Modal */}
      {editingItem && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          padding: '20px'
        }} onClick={() => setEditingItem(null)}>
          <div className="glass-panel animate-fade-in" style={{
            width: '100%',
            maxWidth: '440px',
            background: 'var(--bg-secondary)',
            textAlign: 'left'
          }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div>
                <span className="badge" style={{ background: 'rgba(255,255,255,0.08)', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                  {editingItem.productSku}
                </span>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Adjust Stock Level</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{editingItem.productName}</p>
              </div>
              <button className="btn-secondary" onClick={() => setEditingItem(null)} style={{ padding: '4px 8px', minWidth: 'auto' }}>X</button>
            </div>

            <form onSubmit={handleSaveAdjustment} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  QUANTITY ON HAND (Physical Count)
                </label>
                <input
                  type="number"
                  value={quantityOnHand}
                  onChange={e => setQuantityOnHand(parseInt(e.target.value) || 0)}
                  required
                  min={0}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  REORDER THRESHOLD (Triggers Alert)
                </label>
                <input
                  type="number"
                  value={reorderThreshold}
                  onChange={e => setReorderThreshold(parseInt(e.target.value) || 0)}
                  required
                  min={0}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" className="btn-secondary" onClick={() => setEditingItem(null)} style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" style={{ flex: 2 }}>
                  Save Stock Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
