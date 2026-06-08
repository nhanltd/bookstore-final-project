using BookStore.Shared.Entities;

namespace OrderService.Patterns.Factory
{
    public abstract class OrderItemFactory
    {
        public abstract OrderItem CreateOrderItem(Product product, int quantity);
    }

    public class NormalOrderItemFactory : OrderItemFactory
    {
        public override OrderItem CreateOrderItem(Product product, int quantity)
        {
            return new OrderItem
            {
                ProductId = product.ProductId,
                UnitPrice = product.Price,
                Quantity = quantity,
                Subtotal = product.Price * quantity
            };
        }
    }

    public class DiscountedOrderItemFactory : OrderItemFactory
    {
        private readonly decimal _discountRate;

        public DiscountedOrderItemFactory(decimal discountRate)
        {
            _discountRate = discountRate; // e.g., 0.1 for 10% discount
        }

        public override OrderItem CreateOrderItem(Product product, int quantity)
        {
            var unitPrice = product.Price * (1 - _discountRate);
            return new OrderItem
            {
                ProductId = product.ProductId,
                UnitPrice = unitPrice,
                Quantity = quantity,
                Subtotal = unitPrice * quantity
            };
        }
    }
}
