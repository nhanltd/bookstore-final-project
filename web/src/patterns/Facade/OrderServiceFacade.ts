import { ShoppingCart } from '../Composite/ShoppingCart';
import { CartItemIterator } from '../Iterator/CartItemIterator';
import { CheckoutCommand, CancelOrderCommand } from '../Command/Command';

export class OrderServiceFacade {
  /**
   * Simplified method to place an order coordinating Composite, Iterator, and Command patterns.
   */
  static async placeOrder(
    customerId: number,
    shippingAddress: string,
    cart: ShoppingCart
  ): Promise<any> {
    const items: { productId: number; quantity: number }[] = [];
    
    // 1. Traverse Composite structure using the Iterator Pattern
    const iterator = new CartItemIterator(cart.getItems());
    while (iterator.hasNext()) {
      const component = iterator.next();
      items.push({
        productId: component.getId(),
        quantity: component.getQuantity()
      });
    }

    // 2. Package checkout operation into a CheckoutCommand
    const checkoutCmd = new CheckoutCommand({
      customerId,
      shippingAddress,
      items
    });

    // 3. Execute command
    return await checkoutCmd.execute();
  }

  /**
   * Simplified method to cancel an order.
   */
  static async cancelOrder(orderId: number): Promise<any> {
    const cancelCmd = new CancelOrderCommand(orderId);
    return await cancelCmd.execute();
  }
}
