import React, { useEffect, useState } from 'react';
import { InventoryService } from '../services/InventoryService';
import { Search, Info, Plus, ShoppingCart, ShoppingBag, Eye } from 'lucide-react';
import { CartItem } from '../patterns/Composite/ShoppingCart';

interface CatalogViewProps {
  onAddToCart: (item: CartItem) => void;
  setView: (view: string) => void;
}

export const CatalogView: React.FC<CatalogViewProps> = ({ onAddToCart, setView }) => {
  const [inventoryItems, setInventoryItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);

  useEffect(() => {
    loadInventory();
  }, []);

  const loadInventory = async () => {
    try {
      setLoading(true);
      const data = await InventoryService.getInventory();
      setInventoryItems(data);
    } catch (err) {
      console.error('Failed to load inventory', err);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  // Unique categories
  const categories = ['All', ...new Set(inventoryItems.map(item => {
    // Basic category parsing or hardcoded categories since mock database categories are seeded
    if (item.productSku.startsWith('CS')) return 'Computer Science';
    if (item.productSku.startsWith('SF')) return 'Sci-Fi Novels';
    if (item.productSku.startsWith('BF')) return 'Business & Finance';
    return 'Other';
  }))];

  const filteredItems = inventoryItems.filter(item => {
    const matchesSearch = item.productName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.productSku.toLowerCase().includes(searchTerm.toLowerCase());
    
    let itemCategory = 'Other';
    if (item.productSku.startsWith('CS')) itemCategory = 'Computer Science';
    if (item.productSku.startsWith('SF')) itemCategory = 'Sci-Fi Novels';
    if (item.productSku.startsWith('BF')) itemCategory = 'Business & Finance';

    const matchesCategory = selectedCategory === 'All' || itemCategory === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Explore Book Catalog</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Find your next read from our curated sections</p>
        </div>
        <div style={{ display: 'flex', gap: '12px', width: '100%', maxWidth: '480px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={18} style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search by title or SKU..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '44px' }}
            />
          </div>
          <select 
            value={selectedCategory} 
            onChange={e => setSelectedCategory(e.target.value)}
            style={{ width: '180px' }}
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '64px', color: 'var(--text-secondary)' }}>Loading books...</div>
      ) : filteredItems.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '64px' }}>
          <ShoppingBag size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px' }} />
          <h3>No books found</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Try adjusting your search criteria or category filter.</p>
        </div>
      ) : (
        <div className="product-grid">
          {filteredItems.map(item => {
            const isOutOfStock = item.quantityOnHand <= 0;
            const isLowStock = item.quantityOnHand <= item.reorderThreshold && !isOutOfStock;

            return (
              <div key={item.productId} className="glass-panel" style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                position: 'relative',
                overflow: 'hidden'
              }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-muted)' }}>{item.productSku}</span>
                    {isOutOfStock ? (
                      <span className="badge badge-cancelled">Out of Stock</span>
                    ) : isLowStock ? (
                      <span className="badge badge-pending">Low Stock ({item.quantityOnHand})</span>
                    ) : (
                      <span className="badge badge-paid">In Stock ({item.quantityOnHand})</span>
                    )}
                  </div>
                  
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '8px', lineHeight: 1.3 }}>{item.productName}</h3>
                  <div style={{
                    fontSize: '1.25rem',
                    fontWeight: 800,
                    color: 'var(--secondary)',
                    marginBottom: '16px'
                  }}>
                    {formatPrice(item.productPrice)}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                  <button 
                    className="btn-secondary" 
                    onClick={() => setSelectedProduct(item)}
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '10px' }}
                  >
                    <Eye size={16} /> Details
                  </button>
                  <button 
                    className="btn-primary"
                    disabled={isOutOfStock}
                    onClick={() => onAddToCart(new CartItem(item.productId, item.productName, item.productPrice, 1))}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '10px' }}
                  >
                    <Plus size={18} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Show Object-Information: Product Detail Modal */}
      {selectedProduct && (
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
        }} onClick={() => setSelectedProduct(null)}>
          <div className="glass-panel animate-fade-in" style={{
            width: '100%',
            maxWidth: '540px',
            background: 'var(--bg-secondary)',
            textAlign: 'left'
          }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div>
                <span className="badge" style={{ background: 'rgba(255,255,255,0.08)', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                  {selectedProduct.productSku}
                </span>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>{selectedProduct.productName}</h2>
              </div>
              <button 
                className="btn-secondary" 
                onClick={() => setSelectedProduct(null)}
                style={{ padding: '4px 8px', minWidth: 'auto' }}
              >
                X
              </button>
            </div>

            <div style={{ borderBottom: '1px solid var(--glass-border)', paddingBottom: '16px', marginBottom: '16px' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--secondary)' }}>
                {formatPrice(selectedProduct.productPrice)}
              </div>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
                Description
              </h4>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.95rem' }}>
                {selectedProduct.productName === 'Introduction to Algorithms' && 'The bible of computer algorithms, written by Cormen, Leiserson, Rivest, and Stein.'}
                {selectedProduct.productName === 'Clean Code' && 'A Handbook of Agile Software Craftsmanship by Robert C. Martin.'}
                {selectedProduct.productName === 'Designing Data-Intensive Applications' && 'The big ideas behind reliable, scalable, and maintainable systems by Martin Kleppmann.'}
                {selectedProduct.productName === 'Dune' && 'Frank Herbert\'s classic science fiction masterpiece set on the desert planet Arrakis.'}
                {selectedProduct.productName === 'The Hobbit' && 'J.R.R. Tolkien\'s prequel to The Lord of the Rings.'}
                {selectedProduct.productName === 'Thinking, Fast and Slow' && 'Daniel Kahneman\'s landmark book on human judgment and decision-making.'}
                {selectedProduct.productName === 'The Intelligent Investor' && 'The classic book on value investing by Benjamin Graham.'}
                {!['Introduction to Algorithms', 'Clean Code', 'Designing Data-Intensive Applications', 'Dune', 'The Hobbit', 'Thinking, Fast and Slow', 'The Intelligent Investor'].includes(selectedProduct.productName) && 'No description available for this book.'}
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
              <div>
                <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
                  Available Stock
                </h4>
                <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>{selectedProduct.quantityOnHand} units</div>
              </div>
              <div>
                <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
                  Reserved Stock
                </h4>
                <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>{selectedProduct.reservedQuantity} units</div>
              </div>
            </div>

            <button 
              className="btn-primary" 
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              disabled={selectedProduct.quantityOnHand <= 0}
              onClick={() => {
                onAddToCart(new CartItem(selectedProduct.productId, selectedProduct.productName, selectedProduct.productPrice, 1));
                setSelectedProduct(null);
              }}
            >
              <ShoppingCart size={18} /> Add to Cart
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
