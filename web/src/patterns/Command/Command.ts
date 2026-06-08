import { OrderService } from '../../services/OrderService';
import { InventoryService } from '../../services/InventoryService';

export interface Command {
  execute(): Promise<any>;
}

export class CheckoutCommand implements Command {
  constructor(
    private checkoutData: {
      customerId: number;
      shippingAddress: string;
      items: { productId: number; quantity: number }[];
    }
  ) {}

  async execute(): Promise<any> {
    // 1. Send checkout request to OrderService
    const result = await OrderService.createOrder(this.checkoutData);
    
    if (result && result.orderId) {
      try {
        // 2. Trigger payment via InventoryService Stripe Adapter
        const paymentResult = await InventoryService.payOrder(result.total, `ORD-${result.orderId}`);
        
        if (paymentResult.success) {
          // 3. If payment succeeds, update order status to Paid
          await OrderService.updateStatus(result.orderId, 'pay');
          return { 
            success: true, 
            orderId: result.orderId, 
            message: "Order placed and paid successfully!" 
          };
        } else {
          throw new Error(paymentResult.message || "Payment declined");
        }
      } catch (err: any) {
        // 4. Rollback: If payment fails, update order status to Cancelled (which releases reserved stock)
        await OrderService.updateStatus(result.orderId, 'cancel');
        throw new Error("Payment failed. Order cancelled and stock released.");
      }
    }
    return result;
  }
}

export class CancelOrderCommand implements Command {
  constructor(private orderId: number) {}

  async execute(): Promise<any> {
    const result = await OrderService.updateStatus(this.orderId, 'cancel');
    return result;
  }
}
