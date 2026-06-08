import React, { useEffect, useState } from 'react';
import { ReportService } from '../services/ReportService';
import { DollarSign, ShoppingBag, Layers, AlertTriangle, Trophy, TrendingUp } from 'lucide-react';

export const DashboardView: React.FC = () => {
  const [salesReport, setSalesReport] = useState<any>(null);
  const [inventoryReport, setInventoryReport] = useState<any>(null);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      setLoading(true);
      const [salesData, inventoryData, topData] = await Promise.all([
        ReportService.getSalesReport(),
        ReportService.getInventoryReport(),
        ReportService.getTopProductsReport()
      ]);
      setSalesReport(salesData);
      setInventoryReport(inventoryData);
      setTopProducts(topData);
    } catch (err) {
      console.error('Failed to load dashboard reports', err);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '64px', color: 'var(--text-secondary)' }}>Generating Reports...</div>;
  }

  // Calculate highest revenue in sales chart for bar sizing
  const chartData = salesReport?.chartData || [];
  const maxRevenue = chartData.reduce((max: number, current: any) => current.revenue > max ? current.revenue : max, 0) || 1;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      <div>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Business Reports & Analytics</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Review sales trends, stock capacities, and top performers</p>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '24px' }}>
        
        {/* Total Revenue */}
        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(0, 240, 255, 0.1)', color: 'var(--secondary)' }}>
            <DollarSign size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Total Revenue</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, marginTop: '4px', color: 'var(--secondary)' }}>
              {formatPrice(salesReport?.totalRevenue || 0)}
            </div>
          </div>
        </div>

        {/* Total Orders */}
        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(138, 43, 226, 0.1)', color: 'var(--primary)' }}>
            <ShoppingBag size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Total Orders</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '4px' }}>
              {salesReport?.totalOrders || 0}
            </div>
          </div>
        </div>

        {/* Total Books in Stock */}
        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(255, 255, 255, 0.05)', color: 'white' }}>
            <Layers size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Total Stock</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '4px' }}>
              {inventoryReport?.totalStock || 0} <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>({inventoryReport?.reservedStock} res)</span>
            </div>
          </div>
        </div>

        {/* Low Stock Items */}
        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ 
            padding: '12px', 
            borderRadius: '12px', 
            background: inventoryReport?.lowStockCount > 0 ? 'rgba(255, 193, 7, 0.15)' : 'rgba(40, 167, 73, 0.1)', 
            color: inventoryReport?.lowStockCount > 0 ? 'var(--status-pending)' : 'var(--status-paid)' 
          }}>
            <AlertTriangle size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Low Stock Alert</div>
            <div style={{ 
              fontSize: '1.6rem', 
              fontWeight: 800, 
              marginTop: '4px',
              color: inventoryReport?.lowStockCount > 0 ? 'var(--status-pending)' : 'white'
            }}>
              {inventoryReport?.lowStockCount || 0} items
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 380px', gap: '32px', flexWrap: 'wrap' }}>
        
        {/* Sales Chart Panel */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp size={20} style={{ color: 'var(--secondary)' }} /> Daily Sales Revenue Trend (Last 30 Days)
          </h3>

          {chartData.length === 0 ? (
            <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
              No sales transactions occurred within the last 30 days.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
              {/* Custom Bar Chart using CSS */}
              <div style={{
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                height: '220px',
                borderBottom: '1px solid var(--glass-border)',
                paddingBottom: '8px',
                gap: '8px'
              }}>
                {chartData.map((d: any) => {
                  const heightPercent = (d.revenue / maxRevenue) * 100;
                  return (
                    <div key={d.date} style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      flex: 1,
                      height: '100%',
                      justifyContent: 'flex-end',
                      position: 'relative'
                    }} title={`Date: ${d.date}\nRevenue: ${formatPrice(d.revenue)}\nOrders: ${d.orderCount}`}>
                      {/* Hover details tooltip */}
                      <div className="bar-val" style={{
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--glass-border)',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        position: 'absolute',
                        bottom: `calc(${heightPercent}% + 8px)`,
                        display: 'none',
                        zIndex: 10,
                        whiteSpace: 'nowrap'
                      }}>
                        {formatPrice(d.revenue)}
                      </div>
                      
                      <div style={{
                        width: '100%',
                        maxHeight: '100%',
                        height: `${Math.max(4, heightPercent)}%`,
                        background: 'linear-gradient(to top, var(--primary), var(--secondary))',
                        borderRadius: '4px 4px 0 0',
                        boxShadow: '0 0 10px rgba(0, 240, 255, 0.2)',
                        cursor: 'pointer'
                      }} />
                    </div>
                  );
                })}
              </div>

              {/* Dates indicator */}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <span>{chartData[0]?.date}</span>
                <span>Timeline</span>
                <span>{chartData[chartData.length - 1]?.date}</span>
              </div>
            </div>
          )}
        </div>

        {/* Top Products Panel */}
        <div className="glass-panel">
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Trophy size={20} style={{ color: 'var(--status-pending)' }} /> Top 5 Selling Books
          </h3>

          {topProducts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-muted)' }}>
              No sales data recorded.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {topProducts.map((p, index) => (
                <div key={p.productId} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  padding: '12px',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '8px'
                }}>
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: index === 0 ? 'gold' : index === 1 ? 'silver' : index === 2 ? '#cd7f32' : 'rgba(255,255,255,0.05)',
                    color: index < 3 ? 'black' : 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                    fontSize: '0.9rem'
                  }}>
                    {index + 1}
                  </div>

                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.95rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.productName}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                      {p.quantitySold} copies sold
                    </div>
                  </div>

                  <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--secondary)' }}>
                    {formatPrice(p.totalRevenue)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
