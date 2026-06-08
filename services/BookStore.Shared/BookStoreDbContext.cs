using Microsoft.EntityFrameworkCore;
using BookStore.Shared.Entities;
using BookStore.Shared.Patterns.Singleton;

namespace BookStore.Shared
{
    public class BookStoreDbContext : DbContext
    {
        public BookStoreDbContext()
        {
        }

        public BookStoreDbContext(DbContextOptions<BookStoreDbContext> options) : base(options)
        {
        }

        public DbSet<Category> Categories { get; set; } = null!;
        public DbSet<Supplier> Suppliers { get; set; } = null!;
        public DbSet<Product> Products { get; set; } = null!;
        public DbSet<Customer> Customers { get; set; } = null!;
        public DbSet<User> Users { get; set; } = null!;
        public DbSet<Order> Orders { get; set; } = null!;
        public DbSet<OrderItem> OrderItems { get; set; } = null!;
        public DbSet<Inventory> Inventories { get; set; } = null!;
        public DbSet<PurchaseOrder> PurchaseOrders { get; set; } = null!;
        public DbSet<PurchaseOrderItem> PurchaseOrderItems { get; set; } = null!;
        public DbSet<Shipment> Shipments { get; set; } = null!;

        protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
        {
            if (!optionsBuilder.IsConfigured)
            {
                optionsBuilder.UseSqlServer(DbConnectionManager.Instance.ConnectionString);
            }
        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Category self-reference
            modelBuilder.Entity<Category>()
                .HasOne(c => c.ParentCategory)
                .WithMany(c => c.SubCategories)
                .HasForeignKey(c => c.ParentCategoryId)
                .OnDelete(DeleteBehavior.Restrict);

            // Configure entity column names and keys to match database/schema.sql
            modelBuilder.Entity<Category>().ToTable("Categories").HasKey(c => c.CategoryId);
            modelBuilder.Entity<Category>().Property(c => c.CategoryId).HasColumnName("category_id");
            modelBuilder.Entity<Category>().Property(c => c.Name).HasColumnName("name");
            modelBuilder.Entity<Category>().Property(c => c.ParentCategoryId).HasColumnName("parent_category_id");

            modelBuilder.Entity<Supplier>().ToTable("Suppliers").HasKey(s => s.SupplierId);
            modelBuilder.Entity<Supplier>().Property(s => s.SupplierId).HasColumnName("supplier_id");
            modelBuilder.Entity<Supplier>().Property(s => s.Name).HasColumnName("name");
            modelBuilder.Entity<Supplier>().Property(s => s.ContactName).HasColumnName("contact_name");
            modelBuilder.Entity<Supplier>().Property(s => s.Phone).HasColumnName("phone");
            modelBuilder.Entity<Supplier>().Property(s => s.Email).HasColumnName("email");
            modelBuilder.Entity<Supplier>().Property(s => s.Address).HasColumnName("address");

            modelBuilder.Entity<Product>().ToTable("Products").HasKey(p => p.ProductId);
            modelBuilder.Entity<Product>().Property(p => p.ProductId).HasColumnName("product_id");
            modelBuilder.Entity<Product>().Property(p => p.Sku).HasColumnName("sku");
            modelBuilder.Entity<Product>().Property(p => p.Name).HasColumnName("name");
            modelBuilder.Entity<Product>().Property(p => p.Description).HasColumnName("description");
            modelBuilder.Entity<Product>().Property(p => p.Price).HasColumnName("price");
            modelBuilder.Entity<Product>().Property(p => p.CategoryId).HasColumnName("category_id");
            modelBuilder.Entity<Product>().Property(p => p.SupplierId).HasColumnName("supplier_id");
            modelBuilder.Entity<Product>().Property(p => p.CreatedAt).HasColumnName("created_at");

            modelBuilder.Entity<Customer>().ToTable("Customers").HasKey(c => c.CustomerId);
            modelBuilder.Entity<Customer>().Property(c => c.CustomerId).HasColumnName("customer_id");
            modelBuilder.Entity<Customer>().Property(c => c.Name).HasColumnName("name");
            modelBuilder.Entity<Customer>().Property(c => c.Email).HasColumnName("email");
            modelBuilder.Entity<Customer>().Property(c => c.Phone).HasColumnName("phone");
            modelBuilder.Entity<Customer>().Property(c => c.Address).HasColumnName("address");
            modelBuilder.Entity<Customer>().Property(c => c.CreatedAt).HasColumnName("created_at");

            modelBuilder.Entity<User>().ToTable("Users").HasKey(u => u.UserId);
            modelBuilder.Entity<User>().Property(u => u.UserId).HasColumnName("user_id");
            modelBuilder.Entity<User>().Property(u => u.Username).HasColumnName("username");
            modelBuilder.Entity<User>().Property(u => u.FullName).HasColumnName("full_name");
            modelBuilder.Entity<User>().Property(u => u.Role).HasColumnName("role");
            modelBuilder.Entity<User>().Property(u => u.Email).HasColumnName("email");
            modelBuilder.Entity<User>().Property(u => u.HashedPassword).HasColumnName("hashed_password");
            modelBuilder.Entity<User>().Property(u => u.LastLogin).HasColumnName("last_login");

            modelBuilder.Entity<Order>().ToTable("Orders").HasKey(o => o.OrderId);
            modelBuilder.Entity<Order>().Property(o => o.OrderId).HasColumnName("order_id");
            modelBuilder.Entity<Order>().Property(o => o.CustomerId).HasColumnName("customer_id");
            modelBuilder.Entity<Order>().Property(o => o.OrderDate).HasColumnName("order_date");
            modelBuilder.Entity<Order>().Property(o => o.Status).HasColumnName("status");
            modelBuilder.Entity<Order>().Property(o => o.TotalAmount).HasColumnName("total_amount");
            modelBuilder.Entity<Order>().Property(o => o.ShippingAddress).HasColumnName("shipping_address");
            modelBuilder.Entity<Order>().Property(o => o.ShipperId).HasColumnName("shipper_id");
            modelBuilder.Entity<Order>().Property(o => o.PaymentRef).HasColumnName("payment_ref");

            modelBuilder.Entity<OrderItem>().ToTable("OrderItems").HasKey(oi => oi.OrderItemId);
            modelBuilder.Entity<OrderItem>().Property(oi => oi.OrderItemId).HasColumnName("order_item_id");
            modelBuilder.Entity<OrderItem>().Property(oi => oi.OrderId).HasColumnName("order_id");
            modelBuilder.Entity<OrderItem>().Property(oi => oi.ProductId).HasColumnName("product_id");
            modelBuilder.Entity<OrderItem>().Property(oi => oi.UnitPrice).HasColumnName("unit_price");
            modelBuilder.Entity<OrderItem>().Property(oi => oi.Quantity).HasColumnName("quantity");
            modelBuilder.Entity<OrderItem>().Property(oi => oi.Subtotal).HasColumnName("subtotal");

            modelBuilder.Entity<Inventory>().ToTable("Inventory").HasKey(i => i.InventoryId);
            modelBuilder.Entity<Inventory>().Property(i => i.InventoryId).HasColumnName("inventory_id");
            modelBuilder.Entity<Inventory>().Property(i => i.ProductId).HasColumnName("product_id");
            modelBuilder.Entity<Inventory>().Property(i => i.QuantityOnHand).HasColumnName("quantity_on_hand");
            modelBuilder.Entity<Inventory>().Property(i => i.ReorderThreshold).HasColumnName("reorder_threshold");
            modelBuilder.Entity<Inventory>().Property(i => i.ReservedQuantity).HasColumnName("reserved_quantity");
            modelBuilder.Entity<Inventory>().Property(i => i.LastChecked).HasColumnName("last_checked");

            modelBuilder.Entity<PurchaseOrder>().ToTable("PurchaseOrders").HasKey(po => po.PoId);
            modelBuilder.Entity<PurchaseOrder>().Property(po => po.PoId).HasColumnName("po_id");
            modelBuilder.Entity<PurchaseOrder>().Property(po => po.SupplierId).HasColumnName("supplier_id");
            modelBuilder.Entity<PurchaseOrder>().Property(po => po.CreatedByUserId).HasColumnName("created_by_user_id");
            modelBuilder.Entity<PurchaseOrder>().Property(po => po.Status).HasColumnName("status");
            modelBuilder.Entity<PurchaseOrder>().Property(po => po.TotalAmount).HasColumnName("total_amount");
            modelBuilder.Entity<PurchaseOrder>().Property(po => po.CreatedAt).HasColumnName("created_at");
            modelBuilder.Entity<PurchaseOrder>().Property(po => po.ExpectedDelivery).HasColumnName("expected_delivery");

            modelBuilder.Entity<PurchaseOrderItem>().ToTable("PurchaseOrderItems").HasKey(poi => poi.PoItemId);
            modelBuilder.Entity<PurchaseOrderItem>().Property(poi => poi.PoItemId).HasColumnName("po_item_id");
            modelBuilder.Entity<PurchaseOrderItem>().Property(poi => poi.PoId).HasColumnName("po_id");
            modelBuilder.Entity<PurchaseOrderItem>().Property(poi => poi.ProductId).HasColumnName("product_id");
            modelBuilder.Entity<PurchaseOrderItem>().Property(poi => poi.QuantityOrdered).HasColumnName("quantity_ordered");
            modelBuilder.Entity<PurchaseOrderItem>().Property(poi => poi.QuantityReceived).HasColumnName("quantity_received");
            modelBuilder.Entity<PurchaseOrderItem>().Property(poi => poi.UnitCost).HasColumnName("unit_cost");

            modelBuilder.Entity<Shipment>().ToTable("Shipments").HasKey(s => s.ShipmentId);
            modelBuilder.Entity<Shipment>().Property(s => s.ShipmentId).HasColumnName("shipment_id");
            modelBuilder.Entity<Shipment>().Property(s => s.OrderId).HasColumnName("order_id");
            modelBuilder.Entity<Shipment>().Property(s => s.ShipperId).HasColumnName("shipper_id");
            modelBuilder.Entity<Shipment>().Property(s => s.ShippedDate).HasColumnName("shipped_date");
            modelBuilder.Entity<Shipment>().Property(s => s.DeliveredDate).HasColumnName("delivered_date");
            modelBuilder.Entity<Shipment>().Property(s => s.TrackingNumber).HasColumnName("tracking_number");
            modelBuilder.Entity<Shipment>().Property(s => s.Status).HasColumnName("status");
        }
    }
}
