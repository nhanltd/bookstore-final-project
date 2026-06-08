using System;
using System.Collections.Generic;
using BookStore.Shared.Entities;

namespace OrderService.Patterns.Builder
{
    public class OrderBuilder
    {
        private readonly Order _order;

        public OrderBuilder()
        {
            _order = new Order
            {
                OrderDate = DateTime.UtcNow,
                Status = "Pending",
                OrderItems = new List<OrderItem>()
            };
        }

        public OrderBuilder WithCustomer(long customerId)
        {
            _order.CustomerId = customerId;
            return this;
        }

        public OrderBuilder WithShippingAddress(string address)
        {
            _order.ShippingAddress = address;
            return this;
        }

        public OrderBuilder AddItem(OrderItem item)
        {
            _order.OrderItems.Add(item);
            _order.TotalAmount += item.Subtotal;
            return this;
        }

        public OrderBuilder WithPaymentRef(string paymentRef)
        {
            _order.PaymentRef = paymentRef;
            return this;
        }

        public Order Build()
        {
            if (_order.CustomerId == null)
            {
                throw new InvalidOperationException("Customer ID is required to build an order.");
            }
            if (string.IsNullOrEmpty(_order.ShippingAddress))
            {
                throw new InvalidOperationException("Shipping address is required to build an order.");
            }
            if (_order.OrderItems.Count == 0)
            {
                throw new InvalidOperationException("Order must contain at least one item.");
            }
            return _order;
        }
    }
}
