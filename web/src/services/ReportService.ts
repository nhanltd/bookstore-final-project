import axios from 'axios';

const BASE_URL = 'http://localhost:5004/reports';

export const ReportService = {
  getSalesReport: async () => {
    try {
      const response = await axios.get(`${BASE_URL}/sales`);
      return response.data;
    } catch {
      console.warn('ReportService offline, using mock sales trend fallback.');
      
      const savedOrders = localStorage.getItem('mock_orders');
      const orders = savedOrders ? JSON.parse(savedOrders) : [];
      const activeOrders = orders.filter((o: any) => o.status !== 'Cancelled');
      
      // Calculate revenue based on orders in storage
      const totalRevenue = activeOrders.reduce((sum: number, o: any) => sum + o.totalAmount, 0) + 1850000;
      const totalOrders = orders.length + 1;
      
      const chartData = [
        { date: '2026-06-04', revenue: 650000, orderCount: 1 },
        { date: '2026-06-05', revenue: 950000, orderCount: 1 },
        { date: '2026-06-06', revenue: 1200000, orderCount: 1 },
        { date: '2026-06-07', revenue: 1850000, orderCount: 1 },
        { date: '2026-06-08', revenue: activeOrders.reduce((sum: number, o: any) => sum + o.totalAmount, 0), orderCount: activeOrders.length }
      ];

      return {
        totalRevenue,
        totalOrders,
        chartData
      };
    }
  },

  getInventoryReport: async () => {
    try {
      const response = await axios.get(`${BASE_URL}/inventory`);
      return response.data;
    } catch {
      const savedInv = localStorage.getItem('mock_inventory');
      const list = savedInv ? JSON.parse(savedInv) : [];
      
      const totalProducts = list.length || 7;
      const totalStock = list.reduce((sum: number, i: any) => sum + i.quantityOnHand, 0) || 88;
      const reservedStock = list.reduce((sum: number, i: any) => sum + i.reservedQuantity, 0) || 0;
      const lowStockCount = list.filter((i: any) => i.quantityOnHand <= i.reorderThreshold).length || 3;

      return {
        totalProducts,
        totalStock,
        reservedStock,
        lowStockCount
      };
    }
  },

  getTopProductsReport: async () => {
    try {
      const response = await axios.get(`${BASE_URL}/top-products`);
      return response.data;
    } catch {
      return [
        { productId: 1, productName: 'Introduction to Algorithms', quantitySold: 12, totalRevenue: 14400000 },
        { productId: 3, productName: 'Designing Data-Intensive Applications', quantitySold: 9, totalRevenue: 8550000 },
        { productId: 2, productName: 'Clean Code', quantitySold: 7, totalRevenue: 4550000 },
        { productId: 5, productName: 'The Hobbit', quantitySold: 4, totalRevenue: 720000 },
        { productId: 4, productName: 'Dune', quantitySold: 3, totalRevenue: 840000 }
      ];
    }
  }
};
