-- BookStore Database Schema

IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'BookStore')
BEGIN
    CREATE DATABASE BookStore;
END
GO

USE BookStore;
GO

-- Drop tables if they exist (in reverse order of dependencies)
IF OBJECT_ID('dbo.Shipments', 'U') IS NOT NULL DROP TABLE dbo.Shipments;
IF OBJECT_ID('dbo.PurchaseOrderItems', 'U') IS NOT NULL DROP TABLE dbo.PurchaseOrderItems;
IF OBJECT_ID('dbo.PurchaseOrders', 'U') IS NOT NULL DROP TABLE dbo.PurchaseOrders;
IF OBJECT_ID('dbo.Inventory', 'U') IS NOT NULL DROP TABLE dbo.Inventory;
IF OBJECT_ID('dbo.OrderItems', 'U') IS NOT NULL DROP TABLE dbo.OrderItems;
IF OBJECT_ID('dbo.Orders', 'U') IS NOT NULL DROP TABLE dbo.Orders;
IF OBJECT_ID('dbo.Users', 'U') IS NOT NULL DROP TABLE dbo.Users;
IF OBJECT_ID('dbo.Customers', 'U') IS NOT NULL DROP TABLE dbo.Customers;
IF OBJECT_ID('dbo.Products', 'U') IS NOT NULL DROP TABLE dbo.Products;
IF OBJECT_ID('dbo.Suppliers', 'U') IS NOT NULL DROP TABLE dbo.Suppliers;
IF OBJECT_ID('dbo.Categories', 'U') IS NOT NULL DROP TABLE dbo.Categories;
GO

-- 1. Categories Table
CREATE TABLE dbo.Categories (
    category_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(100) NOT NULL,
    parent_category_id BIGINT NULL,
    CONSTRAINT FK_Categories_Parent FOREIGN KEY (parent_category_id) REFERENCES dbo.Categories(category_id)
);

-- 2. Suppliers Table
CREATE TABLE dbo.Suppliers (
    supplier_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(200) NOT NULL,
    contact_name NVARCHAR(100) NULL,
    phone VARCHAR(20) NULL,
    email VARCHAR(100) NULL,
    address NVARCHAR(500) NULL
);

-- 3. Products Table
CREATE TABLE dbo.Products (
    product_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    sku VARCHAR(50) NOT NULL UNIQUE,
    name NVARCHAR(200) NOT NULL,
    description NVARCHAR(MAX) NULL,
    price DECIMAL(18,2) NOT NULL,
    category_id BIGINT NULL,
    supplier_id BIGINT NULL,
    created_at DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_Products_Categories FOREIGN KEY (category_id) REFERENCES dbo.Categories(category_id),
    CONSTRAINT FK_Products_Suppliers FOREIGN KEY (supplier_id) REFERENCES dbo.Suppliers(supplier_id)
);

-- 4. Customers Table
CREATE TABLE dbo.Customers (
    customer_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(150) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(20) NULL,
    address NVARCHAR(500) NULL,
    created_at DATETIME DEFAULT GETDATE()
);

-- 5. Users Table (Staff & Admin)
CREATE TABLE dbo.Users (
    user_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    full_name NVARCHAR(150) NOT NULL,
    role VARCHAR(50) NOT NULL, -- Admin, Manager, Cashier, Clerk
    email VARCHAR(100) NOT NULL UNIQUE,
    hashed_password VARCHAR(255) NOT NULL,
    last_login DATETIME NULL
);

-- 6. Orders Table
CREATE TABLE dbo.Orders (
    order_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    customer_id BIGINT NULL,
    order_date DATETIME DEFAULT GETDATE(),
    status VARCHAR(50) NOT NULL, -- Pending, Paid, Shipped, Delivered, Cancelled
    total_amount DECIMAL(18,2) NOT NULL,
    shipping_address NVARCHAR(500) NULL,
    shipper_id BIGINT NULL,
    payment_ref VARCHAR(100) NULL,
    CONSTRAINT FK_Orders_Customers FOREIGN KEY (customer_id) REFERENCES dbo.Customers(customer_id)
);

-- 7. OrderItems Table
CREATE TABLE dbo.OrderItems (
    order_item_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    order_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    unit_price DECIMAL(18,2) NOT NULL,
    quantity INT NOT NULL,
    subtotal DECIMAL(18,2) NOT NULL,
    CONSTRAINT FK_OrderItems_Orders FOREIGN KEY (order_id) REFERENCES dbo.Orders(order_id) ON DELETE CASCADE,
    CONSTRAINT FK_OrderItems_Products FOREIGN KEY (product_id) REFERENCES dbo.Products(product_id)
);

-- 8. Inventory Table
CREATE TABLE dbo.Inventory (
    inventory_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    product_id BIGINT NOT NULL UNIQUE,
    quantity_on_hand INT NOT NULL DEFAULT 0,
    reorder_threshold INT NOT NULL DEFAULT 5,
    reserved_quantity INT NOT NULL DEFAULT 0,
    last_checked DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_Inventory_Products FOREIGN KEY (product_id) REFERENCES dbo.Products(product_id) ON DELETE CASCADE
);

-- 9. PurchaseOrders Table
CREATE TABLE dbo.PurchaseOrders (
    po_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    supplier_id BIGINT NOT NULL,
    created_by_user_id BIGINT NOT NULL,
    status VARCHAR(50) NOT NULL, -- Draft, Approved, Sent, Received
    total_amount DECIMAL(18,2) NOT NULL,
    created_at DATETIME DEFAULT GETDATE(),
    expected_delivery DATETIME NULL,
    CONSTRAINT FK_PurchaseOrders_Suppliers FOREIGN KEY (supplier_id) REFERENCES dbo.Suppliers(supplier_id),
    CONSTRAINT FK_PurchaseOrders_Users FOREIGN KEY (created_by_user_id) REFERENCES dbo.Users(user_id)
);

-- 10. PurchaseOrderItems Table
CREATE TABLE dbo.PurchaseOrderItems (
    po_item_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    po_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity_ordered INT NOT NULL,
    quantity_received INT NOT NULL DEFAULT 0,
    unit_cost DECIMAL(18,2) NOT NULL,
    CONSTRAINT FK_PurchaseOrderItems_PO FOREIGN KEY (po_id) REFERENCES dbo.PurchaseOrders(po_id) ON DELETE CASCADE,
    CONSTRAINT FK_PurchaseOrderItems_Products FOREIGN KEY (product_id) REFERENCES dbo.Products(product_id)
);

-- 11. Shipments Table
CREATE TABLE dbo.Shipments (
    shipment_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    order_id BIGINT NOT NULL UNIQUE,
    shipper_id BIGINT NULL,
    shipped_date DATETIME NULL,
    delivered_date DATETIME NULL,
    tracking_number VARCHAR(100) NULL,
    status VARCHAR(50) NOT NULL, -- Scheduled, InTransit, Delivered
    CONSTRAINT FK_Shipments_Orders FOREIGN KEY (order_id) REFERENCES dbo.Orders(order_id) ON DELETE CASCADE
);
GO
