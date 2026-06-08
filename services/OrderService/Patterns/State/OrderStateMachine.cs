using System;
using BookStore.Shared.Entities;

namespace OrderService.Patterns.State
{
    public interface IOrderState
    {
        void Pay(Order order);
        void Ship(Order order);
        void Deliver(Order order);
        void Cancel(Order order);
    }

    public class OrderStateMachine
    {
        private readonly Order _order;
        private IOrderState _currentState;

        public OrderStateMachine(Order order)
        {
            _order = order;
            _currentState = GetStateInstance(order.Status);
        }

        public string CurrentStatus => _order.Status;

        public void Pay()
        {
            _currentState.Pay(_order);
            UpdateState();
        }

        public void Ship()
        {
            _currentState.Ship(_order);
            UpdateState();
        }

        public void Deliver()
        {
            _currentState.Deliver(_order);
            UpdateState();
        }

        public void Cancel()
        {
            _currentState.Cancel(_order);
            UpdateState();
        }

        private void UpdateState()
        {
            _currentState = GetStateInstance(_order.Status);
        }

        private static IOrderState GetStateInstance(string status)
        {
            return status switch
            {
                "Pending" => new PendingState(),
                "Paid" => new PaidState(),
                "Shipped" => new ShippedState(),
                "Delivered" => new DeliveredState(),
                "Cancelled" => new CancelledState(),
                _ => throw new ArgumentException($"Invalid order status: {status}")
            };
        }
    }

    public class PendingState : IOrderState
    {
        public void Pay(Order order)
        {
            order.Status = "Paid";
        }

        public void Ship(Order order)
        {
            throw new InvalidOperationException("Cannot ship a pending order. It must be paid first.");
        }

        public void Deliver(Order order)
        {
            throw new InvalidOperationException("Cannot deliver a pending order.");
        }

        public void Cancel(Order order)
        {
            order.Status = "Cancelled";
        }
    }

    public class PaidState : IOrderState
    {
        public void Pay(Order order)
        {
            throw new InvalidOperationException("Order is already paid.");
        }

        public void Ship(Order order)
        {
            order.Status = "Shipped";
        }

        public void Deliver(Order order)
        {
            throw new InvalidOperationException("Cannot deliver an order before it is shipped.");
        }

        public void Cancel(Order order)
        {
            order.Status = "Cancelled";
        }
    }

    public class ShippedState : IOrderState
    {
        public void Pay(Order order)
        {
            throw new InvalidOperationException("Order is already paid.");
        }

        public void Ship(Order order)
        {
            throw new InvalidOperationException("Order is already shipped.");
        }

        public void Deliver(Order order)
        {
            order.Status = "Delivered";
        }

        public void Cancel(Order order)
        {
            throw new InvalidOperationException("Cannot cancel an order that has already been shipped.");
        }
    }

    public class DeliveredState : IOrderState
    {
        public void Pay(Order order)
        {
            throw new InvalidOperationException("Delivered order is already paid.");
        }

        public void Ship(Order order)
        {
            throw new InvalidOperationException("Delivered order cannot be shipped.");
        }

        public void Deliver(Order order)
        {
            throw new InvalidOperationException("Order is already delivered.");
        }

        public void Cancel(Order order)
        {
            throw new InvalidOperationException("Cannot cancel an order that has already been delivered.");
        }
    }

    public class CancelledState : IOrderState
    {
        public void Pay(Order order)
        {
            throw new InvalidOperationException("Cannot pay a cancelled order.");
        }

        public void Ship(Order order)
        {
            throw new InvalidOperationException("Cannot ship a cancelled order.");
        }

        public void Deliver(Order order)
        {
            throw new InvalidOperationException("Cannot deliver a cancelled order.");
        }

        public void Cancel(Order order)
        {
            throw new InvalidOperationException("Order is already cancelled.");
        }
    }
}
