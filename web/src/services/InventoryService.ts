import axios from 'axios';

const BASE_URL = 'http://localhost:5003/inventory';

const MOCK_INVENTORY = [
  { inventoryId: 1, productId: 1, productName: 'Introduction to Algorithms', productSku: 'CS-001', productPrice: 1200000, quantityOnHand: 10, reorderThreshold: 3, reservedQuantity: 0, lastChecked: new Date().toISOString() },
  { inventoryId: 2, productId: 2, productName: 'Clean Code', productSku: 'CS-002', productPrice: 650000, quantityOnHand: 4, reorderThreshold: 5, reservedQuantity: 0, lastChecked: new Date().toISOString() },
  { inventoryId: 3, productId: 3, productName: 'Designing Data-Intensive Applications', productSku: 'CS-003', productPrice: 950000, quantityOnHand: 15, reorderThreshold: 4, reservedQuantity: 0, lastChecked: new Date().toISOString() },
  { inventoryId: 4, productId: 4, productName: 'Dune', productSku: 'SF-001', productPrice: 280000, quantityOnHand: 25, reorderThreshold: 5, reservedQuantity: 0, lastChecked: new Date().toISOString() },
  { inventoryId: 5, productId: 5, productName: 'The Hobbit', productSku: 'SF-002', productPrice: 180000, quantityOnHand: 30, reorderThreshold: 5, reservedQuantity: 0, lastChecked: new Date().toISOString() },
  { inventoryId: 6, productId: 6, productName: 'Thinking, Fast and Slow', productSku: 'BF-001', productPrice: 320000, quantityOnHand: 2, reorderThreshold: 5, reservedQuantity: 0, lastChecked: new Date().toISOString() },
  { inventoryId: 7, productId: 7, productName: 'The Intelligent Investor', productSku: 'BF-002', productPrice: 450000, quantityOnHand: 8, reorderThreshold: 3, reservedQuantity: 0, lastChecked: new Date().toISOString() }
];

export const InventoryService = {
  getInventory: async () => {
    try {
      const response = await axios.get(BASE_URL);
      return response.data;
    } catch {
      console.warn('InventoryService offline, using mock inventory fallback.');
      const saved = localStorage.getItem('mock_inventory');
      if (saved) return JSON.parse(saved);
      localStorage.setItem('mock_inventory', JSON.stringify(MOCK_INVENTORY));
      return MOCK_INVENTORY;
    }
  },

  getInventoryByProduct: async (productId: number) => {
    try {
      const response = await axios.get(`${BASE_URL}/${productId}`);
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('mock_inventory') || JSON.stringify(MOCK_INVENTORY));
      return list.find((i: any) => i.productId === productId);
    }
  },

  reserveStock: async (productId: number, quantity: number) => {
    try {
      const response = await axios.post(`${BASE_URL}/reserve`, { productId, quantity });
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('mock_inventory') || JSON.stringify(MOCK_INVENTORY));
      const item = list.find((i: any) => i.productId === productId);
      if (item) {
        item.quantityOnHand -= quantity;
        item.reservedQuantity += quantity;
        localStorage.setItem('mock_inventory', JSON.stringify(list));
        return { success: true, onHand: item.quantityOnHand, reserved: item.reservedQuantity };
      }
      throw new Error('Product not found in inventory');
    }
  },

  releaseStock: async (productId: number, quantity: number) => {
    try {
      const response = await axios.post(`${BASE_URL}/release`, { productId, quantity });
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('mock_inventory') || JSON.stringify(MOCK_INVENTORY));
      const item = list.find((i: any) => i.productId === productId);
      if (item) {
        item.reservedQuantity = Math.max(0, item.reservedQuantity - quantity);
        item.quantityOnHand += quantity;
        localStorage.setItem('mock_inventory', JSON.stringify(list));
        return { success: true, onHand: item.quantityOnHand, reserved: item.reservedQuantity };
      }
      throw new Error('Product not found in inventory');
    }
  },

  adjustStock: async (productId: number, quantityOnHand: number, reorderThreshold: number) => {
    try {
      const response = await axios.post(`${BASE_URL}/adjust`, { productId, quantityOnHand, reorderThreshold });
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('mock_inventory') || JSON.stringify(MOCK_INVENTORY));
      const item = list.find((i: any) => i.productId === productId);
      if (item) {
        item.quantityOnHand = quantityOnHand;
        item.reorderThreshold = reorderThreshold;
        item.lastChecked = new Date().toISOString();
        localStorage.setItem('mock_inventory', JSON.stringify(list));
        return { message: 'Stock adjusted successfully', onHand: item.quantityOnHand, threshold: item.reorderThreshold };
      }
      throw new Error('Product not found in inventory');
    }
  },

  getLowStock: async () => {
    try {
      const response = await axios.get(`${BASE_URL}/low-stock`);
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('mock_inventory') || JSON.stringify(MOCK_INVENTORY));
      return list.filter((i: any) => i.quantityOnHand <= i.reorderThreshold);
    }
  },

  payOrder: async (amount: number, reference: string) => {
    try {
      const response = await axios.post(`${BASE_URL}/pay-order`, { amount, reference });
      return response.data;
    } catch {
      return { 
        success: true, 
        transactionId: 'ch_' + Math.random().toString(36).substring(2, 18).toUpperCase(), 
        message: 'Payment mock processed successfully via Stripe Adapter' 
      };
    }
  }
};
