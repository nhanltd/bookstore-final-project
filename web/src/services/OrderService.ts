import axios from 'axios';

const BASE_URL = 'http://localhost:5002/orders';

const MOCK_ORDERS = [
  {
    orderId: 1001,
    customerId: 1,
    orderDate: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
    status: 'Paid',
    totalAmount: 1850000,
    shippingAddress: '123 Nguyen Hue, Quan 1, TPHCM',
    paymentRef: 'PAY-8X2A7B',
    customer: { name: 'Nguyen Khach Hang', email: 'customer@gmail.com' },
    orderItems: [
      { orderItemId: 1, productId: 2, unitPrice: 650000, quantity: 2, subtotal: 1300000, product: { name: 'Clean Code' } },
      { orderItemId: 2, productId: 7, unitPrice: 450000, quantity: 1, subtotal: 450000, product: { name: 'The Intelligent Investor' } }
    ],
    shipment: { trackingNumber: 'TRK-1001-B7C9', status: 'Scheduled', shippedDate: null, deliveredDate: null }
  }
];

export const OrderService = {
  getOrders: async (status?: string, customerId?: number) => {
    try {
      const response = await axios.get(BASE_URL, { params: { status, customerId } });
      return response.data;
    } catch {
      console.warn('OrderService offline, using mock orders fallback.');
      const saved = localStorage.getItem('mock_orders');
      let list = saved ? JSON.parse(saved) : MOCK_ORDERS;
      if (!saved) localStorage.setItem('mock_orders', JSON.stringify(list));
      
      if (status) list = list.filter((o: any) => o.status === status);
      return list;
    }
  },

  getOrderById: async (orderId: number) => {
    try {
      const response = await axios.get(`${BASE_URL}/${orderId}`);
      return response.data;
    } catch {
      const saved = localStorage.getItem('mock_orders');
      const list = saved ? JSON.parse(saved) : MOCK_ORDERS;
      const found = list.find((o: any) => o.orderId === orderId);
      if (found) return found;
      throw new Error('Order not found');
    }
  },

  createOrder: async (checkoutData: { customerId: number; shippingAddress: string; paymentRef?: string; items: { productId: number; quantity: number }[] }) => {
    try {
      const response = await axios.post(BASE_URL, checkoutData);
      return response.data;
    } catch {
      // Simulate inventory check and reservation locally
      const mockInventory = JSON.parse(localStorage.getItem('mock_inventory') || '[]');
      const orderItems: any[] = [];
      let totalAmount = 0;
      
      for (const item of checkoutData.items) {
        const invItem = mockInventory.find((i: any) => i.productId === item.productId);
        if (!invItem || invItem.quantityOnHand < item.quantity) {
          throw new Error(`Insufficient stock for product: ${invItem?.productName || item.productId}`);
        }
        
        // Reserve inventory locally
        invItem.quantityOnHand -= item.quantity;
        invItem.reservedQuantity += item.quantity;
        
        const subtotal = invItem.productPrice * item.quantity;
        totalAmount += subtotal;
        
        orderItems.push({
          orderItemId: Date.now() + Math.random(),
          productId: item.productId,
          unitPrice: invItem.productPrice,
          quantity: item.quantity,
          subtotal,
          product: { name: invItem.productName }
        });
      }
      
      localStorage.setItem('mock_inventory', JSON.stringify(mockInventory));
      
      const saved = localStorage.getItem('mock_orders');
      const list = saved ? JSON.parse(saved) : [...MOCK_ORDERS];
      
      const newOrder = {
        orderId: 1000 + list.length + 1,
        customerId: checkoutData.customerId,
        orderDate: new Date().toISOString(),
        status: 'Pending',
        totalAmount,
        shippingAddress: checkoutData.shippingAddress,
        paymentRef: checkoutData.paymentRef || `PAY-${Math.random().toString(36).substring(2,8).toUpperCase()}`,
        customer: { name: 'Nguyen Khach Hang', email: 'customer@gmail.com' },
        orderItems,
        shipment: { trackingNumber: `TRK-${Date.now().toString().substring(8)}-MOCK`, status: 'Scheduled', shippedDate: null, deliveredDate: null }
      };
      
      list.unshift(newOrder);
      localStorage.setItem('mock_orders', JSON.stringify(list));
      
      return { success: true, orderId: newOrder.orderId, total: newOrder.totalAmount };
    }
  },

  updateStatus: async (orderId: number, action: 'pay' | 'ship' | 'deliver' | 'cancel') => {
    try {
      const response = await axios.patch(`${BASE_URL}/${orderId}/status`, { action });
      return response.data;
    } catch {
      const saved = localStorage.getItem('mock_orders');
      const list = saved ? JSON.parse(saved) : [...MOCK_ORDERS];
      const order = list.find((o: any) => o.orderId === orderId);
      
      if (!order) throw new Error('Order not found');
      
      const mockInventory = JSON.parse(localStorage.getItem('mock_inventory') || '[]');
      
      if (action === 'pay') {
        if (order.status !== 'Pending') throw new Error(`Cannot transition from ${order.status} to Paid`);
        order.status = 'Paid';
        
        // Confirm stock decrement locally
        for (const item of order.orderItems) {
          const invItem = mockInventory.find((i: any) => i.productId === item.productId);
          if (invItem) {
            invItem.reservedQuantity = Math.max(0, invItem.reservedQuantity - item.quantity);
          }
        }
      } else if (action === 'ship') {
        if (order.status !== 'Paid') throw new Error(`Cannot transition from ${order.status} to Shipped`);
        order.status = 'Shipped';
        if (order.shipment) {
          order.shipment.status = 'InTransit';
          order.shipment.shippedDate = new Date().toISOString();
        }
      } else if (action === 'deliver') {
        if (order.status !== 'Shipped') throw new Error(`Cannot transition from ${order.status} to Delivered`);
        order.status = 'Delivered';
        if (order.shipment) {
          order.shipment.status = 'Delivered';
          order.shipment.deliveredDate = new Date().toISOString();
        }
      } else if (action === 'cancel') {
        if (order.status !== 'Pending' && order.status !== 'Paid') throw new Error('Cannot cancel shipped or completed orders');
        order.status = 'Cancelled';
        
        // Revert reserved stock locally
        for (const item of order.orderItems) {
          const invItem = mockInventory.find((i: any) => i.productId === item.productId);
          if (invItem) {
            invItem.reservedQuantity = Math.max(0, invItem.reservedQuantity - item.quantity);
            invItem.quantityOnHand += item.quantity;
          }
        }
      }
      
      localStorage.setItem('mock_inventory', JSON.stringify(mockInventory));
      localStorage.setItem('mock_orders', JSON.stringify(list));
      
      return { success: true, status: order.status, message: `Status updated to ${order.status}` };
    }
  }
};
