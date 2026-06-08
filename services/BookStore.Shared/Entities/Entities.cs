using System;
using System.Collections.Generic;
using System.Text.Json.Serialization;

namespace BookStore.Shared.Entities
{
    public class Category
    {
        public long CategoryId { get; set; }
        public string Name { get; set; } = string.Empty;
        public long? ParentCategoryId { get; set; }

        [JsonIgnore]
        public Category? ParentCategory { get; set; }
        [JsonIgnore]
        public ICollection<Category> SubCategories { get; set; } = new List<Category>();
        [JsonIgnore]
        public ICollection<Product> Products { get; set; } = new List<Product>();
    }

    public class Supplier
    {
        public long SupplierId { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? ContactName { get; set; }
        public string? Phone { get; set; }
        public string? Email { get; set; }
        public string? Address { get; set; }

        [JsonIgnore]
        public ICollection<Product> Products { get; set; } = new List<Product>();
    }

    public class Product
    {
        public long ProductId { get; set; }
        public string Sku { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public decimal Price { get; set; }
        public long? CategoryId { get; set; }
        public long? SupplierId { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public Category? Category { get; set; }
        public Supplier? Supplier { get; set; }
        
        [JsonIgnore]
        public Inventory? Inventory { get; set; }
    }

    public class Customer
    {
        public long CustomerId { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? Phone { get; set; }
        public string? Address { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        [JsonIgnore]
        public ICollection<Order> Orders { get; set; } = new List<Order>();
    }

    public class User
    {
        public long UserId { get; set; }
        public string Username { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty; // Admin, Manager, Cashier, Clerk
        public string Email { get; set; } = string.Empty;
        public string HashedPassword { get; set; } = string.Empty;
        public DateTime? LastLogin { get; set; }
    }

    public class Order
    {
        public long OrderId { get; set; }
        public long? CustomerId { get; set; }
        public DateTime OrderDate { get; set; } = DateTime.UtcNow;
        public string Status { get; set; } = "Pending"; // Pending, Paid, Shipped, Delivered, Cancelled
        public decimal TotalAmount { get; set; }
        public string? ShippingAddress { get; set; }
        public long? ShipperId { get; set; }
        public string? PaymentRef { get; set; }

        public Customer? Customer { get; set; }
        public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
        public Shipment? Shipment { get; set; }
    }

    public class OrderItem
    {
        public long OrderItemId { get; set; }
        public long OrderId { get; set; }
        public long ProductId { get; set; }
        public decimal UnitPrice { get; set; }
        public int Quantity { get; set; }
        public decimal Subtotal { get; set; }

        [JsonIgnore]
        public Order? Order { get; set; }
        public Product? Product { get; set; }
    }

    public class Inventory
    {
        public long InventoryId { get; set; }
        public long ProductId { get; set; }
        public int QuantityOnHand { get; set; }
        public int ReorderThreshold { get; set; }
        public int ReservedQuantity { get; set; }
        public DateTime LastChecked { get; set; } = DateTime.UtcNow;

        [JsonIgnore]
        public Product? Product { get; set; }
    }

    public class PurchaseOrder
    {
        public long PoId { get; set; }
        public long SupplierId { get; set; }
        public long CreatedByUserId { get; set; }
        public string Status { get; set; } = "Draft"; // Draft, Approved, Sent, Received
        public decimal TotalAmount { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? ExpectedDelivery { get; set; }

        public Supplier? Supplier { get; set; }
        public User? CreatedByUser { get; set; }
        public ICollection<PurchaseOrderItem> PurchaseOrderItems { get; set; } = new List<PurchaseOrderItem>();
    }

    public class PurchaseOrderItem
    {
        public long PoItemId { get; set; }
        public long PoId { get; set; }
        public long ProductId { get; set; }
        public int QuantityOrdered { get; set; }
        public int QuantityReceived { get; set; }
        public decimal UnitCost { get; set; }

        [JsonIgnore]
        public PurchaseOrder? PurchaseOrder { get; set; }
        public Product? Product { get; set; }
    }

    public class Shipment
    {
        public long ShipmentId { get; set; }
        public long OrderId { get; set; }
        public long? ShipperId { get; set; }
        public DateTime? ShippedDate { get; set; }
        public DateTime? DeliveredDate { get; set; }
        public string? TrackingNumber { get; set; }
        public string Status { get; set; } = "Scheduled"; // Scheduled, InTransit, Delivered

        [JsonIgnore]
        public Order? Order { get; set; }
    }
}
