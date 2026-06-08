using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using BookStore.Shared;
using BookStore.Shared.Entities;
using OrderService.Patterns.Builder;
using OrderService.Patterns.Factory;
using OrderService.Patterns.State;

namespace OrderService.Controllers
{
    [ApiController]
    [Route("orders")]
    public class OrderController : ControllerBase
    {
        private readonly BookStoreDbContext _context;

        public OrderController(BookStoreDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetOrders([FromQuery] string? status, [FromQuery] long? customerId)
        {
            var query = _context.Orders.Include(o => o.Customer).AsQueryable();
            if (!string.IsNullOrEmpty(status))
            {
                query = query.Where(o => o.Status == status);
            }
            if (customerId.HasValue)
            {
                query = query.Where(o => o.CustomerId == customerId);
            }

            var orders = await query.OrderByDescending(o => o.OrderDate).ToListAsync();
            return Ok(orders);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetOrderById(long id)
        {
            var order = await _context.Orders
                .Include(o => o.Customer)
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                .Include(o => o.Shipment)
                .FirstOrDefaultAsync(o => o.OrderId == id);

            if (order == null) return NotFound(new { message = "Order not found" });

            return Ok(order);
        }

        [HttpPost]
        public async Task<IActionResult> CreateOrder([FromBody] CheckoutRequest request)
        {
            if (request == null || request.Items == null || request.Items.Count == 0)
            {
                return BadRequest(new { message = "Invalid checkout request" });
            }

            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                // Verify customer
                var customer = await _context.Customers.FindAsync(request.CustomerId);
                if (customer == null)
                {
                    return BadRequest(new { message = "Customer not found" });
                }

                // Choose OrderItemFactory based on business rules
                // E.g., If customer email contains "student" or cart is large (> 3 distinct items), apply 10% discount
                OrderItemFactory factory;
                if (customer.Email.Contains("student") || request.Items.Count >= 3)
                {
                    factory = new DiscountedOrderItemFactory(0.10m); // 10% discount
                }
                else
                {
                    factory = new NormalOrderItemFactory();
                }

                var builder = new OrderBuilder()
                    .WithCustomer(request.CustomerId)
                    .WithShippingAddress(request.ShippingAddress)
                    .WithPaymentRef(request.PaymentRef ?? $"PAY-{Guid.NewGuid().ToString().Substring(0,8).ToUpper()}");

                foreach (var itemRequest in request.Items)
                {
                    var product = await _context.Products.FindAsync(itemRequest.ProductId);
                    if (product == null)
                    {
                        return BadRequest(new { message = $"Product with ID {itemRequest.ProductId} not found" });
                    }

                    // Check Inventory
                    var inventory = await _context.Inventories.FirstOrDefaultAsync(i => i.ProductId == itemRequest.ProductId);
                    if (inventory == null || inventory.QuantityOnHand < itemRequest.Quantity)
                    {
                        return BadRequest(new { message = $"Insufficient stock for product: {product.Name}. Available: {(inventory?.QuantityOnHand ?? 0)}" });
                    }

                    // Reserve inventory
                    inventory.QuantityOnHand -= itemRequest.Quantity;
                    inventory.ReservedQuantity += itemRequest.Quantity;
                    inventory.LastChecked = DateTime.UtcNow;

                    // Create item using Factory Method Pattern
                    var orderItem = factory.CreateOrderItem(product, itemRequest.Quantity);
                    builder.AddItem(orderItem);
                }

                var order = builder.Build();
                _context.Orders.Add(order);
                await _context.SaveChangesAsync();

                // Generate Shipment record
                var shipment = new Shipment
                {
                    OrderId = order.OrderId,
                    Status = "Scheduled",
                    TrackingNumber = $"TRK-{order.OrderId}-{Guid.NewGuid().ToString().Substring(0, 6).ToUpper()}"
                };
                _context.Shipments.Add(shipment);
                await _context.SaveChangesAsync();

                await transaction.CommitAsync();

                return Ok(new { message = "Order created successfully", orderId = order.OrderId, total = order.TotalAmount });
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, new { message = "An error occurred while creating the order", error = ex.Message });
            }
        }

        [HttpPatch("{id}/status")]
        public async Task<IActionResult> UpdateOrderStatus(long id, [FromBody] StatusUpdateRequest request)
        {
            if (request == null || string.IsNullOrEmpty(request.Action))
            {
                return BadRequest(new { message = "Action is required" });
            }

            var order = await _context.Orders
                .Include(o => o.OrderItems)
                .Include(o => o.Shipment)
                .FirstOrDefaultAsync(o => o.OrderId == id);

            if (order == null) return NotFound(new { message = "Order not found" });

            var stateMachine = new OrderStateMachine(order);
            string action = request.Action.ToLower();

            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                switch (action)
                {
                    case "pay":
                        stateMachine.Pay();
                        // Confirm reservation: decrement reserved quantity
                        foreach (var item in order.OrderItems)
                        {
                            var inventory = await _context.Inventories.FirstOrDefaultAsync(i => i.ProductId == item.ProductId);
                            if (inventory != null)
                            {
                                inventory.ReservedQuantity = Math.Max(0, inventory.ReservedQuantity - item.Quantity);
                                inventory.LastChecked = DateTime.UtcNow;
                            }
                        }
                        break;

                    case "ship":
                        stateMachine.Ship();
                        if (order.Shipment != null)
                        {
                            order.Shipment.Status = "InTransit";
                            order.Shipment.ShippedDate = DateTime.UtcNow;
                        }
                        break;

                    case "deliver":
                        stateMachine.Deliver();
                        if (order.Shipment != null)
                        {
                            order.Shipment.Status = "Delivered";
                            order.Shipment.DeliveredDate = DateTime.UtcNow;
                        }
                        break;

                    case "cancel":
                        stateMachine.Cancel();
                        // Release inventory back to quantity on hand
                        foreach (var item in order.OrderItems)
                        {
                            var inventory = await _context.Inventories.FirstOrDefaultAsync(i => i.ProductId == item.ProductId);
                            if (inventory != null)
                            {
                                // Return reserved stock to available stock
                                inventory.ReservedQuantity = Math.Max(0, inventory.ReservedQuantity - item.Quantity);
                                inventory.QuantityOnHand += item.Quantity;
                                inventory.LastChecked = DateTime.UtcNow;
                            }
                        }
                        break;

                    default:
                        return BadRequest(new { message = $"Unknown action: {request.Action}. Valid actions: pay, ship, deliver, cancel" });
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return Ok(new { message = $"Order status updated to {order.Status}", status = order.Status });
            }
            catch (InvalidOperationException ex)
            {
                await transaction.RollbackAsync();
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, new { message = "Error updating order status", error = ex.Message });
            }
        }
    }

    public class CheckoutRequest
    {
        public long CustomerId { get; set; }
        public string ShippingAddress { get; set; } = string.Empty;
        public string? PaymentRef { get; set; }
        public List<CartItemDto> Items { get; set; } = new();
    }

    public class CartItemDto
    {
        public long ProductId { get; set; }
        public int Quantity { get; set; }
    }

    public class StatusUpdateRequest
    {
        public string Action { get; set; } = string.Empty; // pay, ship, deliver, cancel
    }
}
