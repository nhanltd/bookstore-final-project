-- BookStore Database Seed Data

USE BookStore;
GO

-- 1. Seed Categories
INSERT INTO dbo.Categories (name, parent_category_id) VALUES (N'Science & Technology', NULL); -- ID 1
INSERT INTO dbo.Categories (name, parent_category_id) VALUES (N'Business & Finance', NULL);   -- ID 2
INSERT INTO dbo.Categories (name, parent_category_id) VALUES (N'Literature & Fiction', NULL);-- ID 3

INSERT INTO dbo.Categories (name, parent_category_id) VALUES (N'Computer Science', 1);        -- ID 4
INSERT INTO dbo.Categories (name, parent_category_id) VALUES (N'Physics', 1);                 -- ID 5
INSERT INTO dbo.Categories (name, parent_category_id) VALUES (N'Economics', 2);               -- ID 6
INSERT INTO dbo.Categories (name, parent_category_id) VALUES (N'Sci-Fi Novels', 3);           -- ID 7
GO

-- 2. Seed Suppliers
INSERT INTO dbo.Suppliers (name, contact_name, phone, email, address) VALUES
(N'Nha Nam Publishing', N'Nguyen Van A', '0901234567', 'contact@nhanam.vn', N'59 Do Quang, Hanoi'),
(N'Tre Publishing House', N'Tran Thi B', '0907654321', 'info@nxbtre.com.vn', N'161B Ly Chinh Thang, HCMC'),
(N'O Reilly Media', N'John Doe', '+1-800-998-9938', 'support@oreilly.com', N'1005 Gravenstein Highway North, Sebastopol, CA');
GO

-- 3. Seed Products
INSERT INTO dbo.Products (sku, name, description, price, category_id, supplier_id) VALUES
('CS-001', N'Introduction to Algorithms', N'The bible of computer algorithms, written by Cormen, Leiserson, Rivest, and Stein.', 1200000, 4, 3),
('CS-002', N'Clean Code', N'A Handbook of Agile Software Craftsmanship by Robert C. Martin.', 650000, 4, 3),
('CS-003', N'Designing Data-Intensive Applications', N'The big ideas behind reliable, scalable, and maintainable systems by Martin Kleppmann.', 950000, 4, 3),
('SF-001', N'Dune', N'Frank Herbert''s classic science fiction masterpiece set on the desert planet Arrakis.', 280000, 7, 1),
('SF-002', N'The Hobbit', N'J.R.R. Tolkien''s prequel to The Lord of the Rings.', 180000, 7, 2),
('BF-001', N'Thinking, Fast and Slow', N'Daniel Kahneman''s landmark book on human judgment and decision-making.', 320000, 6, 1),
('BF-002', N'The Intelligent Investor', N'The classic book on value investing by Benjamin Graham.', 450000, 6, 2);
GO

-- 4. Seed Inventory for all Products
INSERT INTO dbo.Inventory (product_id, quantity_on_hand, reorder_threshold, reserved_quantity, last_checked) VALUES
(1, 10, 3, 0, GETDATE()), -- CS-001
(2, 4, 5, 0, GETDATE()),  -- CS-002 (Low stock, threshold is 5)
(3, 15, 4, 0, GETDATE()), -- CS-003
(4, 25, 5, 0, GETDATE()), -- SF-001
(5, 30, 5, 0, GETDATE()), -- SF-002
(6, 2, 5, 0, GETDATE()),  -- BF-001 (Low stock, threshold is 5)
(7, 8, 3, 0, GETDATE());  -- BF-002
GO

-- 5. Seed Customers
INSERT INTO dbo.Customers (name, email, phone, address) VALUES
(N'Nguyen Khach Hang', 'customer@gmail.com', '0912345678', N'123 Nguyen Hue, Quan 1, TPHCM'),
(N'Tran Van Online', 'tranonline@gmail.com', '0987654321', N'456 Le Loi, Quan 3, TPHCM');
GO

-- 6. Seed Users (Staff & Admin)
-- Password for all: "password123"
-- Hashed using BCrypt. Standard ASP.NET Core Identity PasswordHasher or simple BCrypt.
-- BCrypt Hash: $2a$11$e0MYzW1VnK9V.oVlM2iYtuxm55vSreRCOJ1k4Vl7/sE2p87h/sN2S
INSERT INTO dbo.Users (username, full_name, role, email, hashed_password) VALUES
('admin', N'Nguyen Tri Admin', 'Admin', 'admin@bookstore.com', '$2a$11$e0MYzW1VnK9V.oVlM2iYtuxm55vSreRCOJ1k4Vl7/sE2p87h/sN2S'),
('manager', N'Tran Van Manager', 'Manager', 'manager@bookstore.com', '$2a$11$e0MYzW1VnK9V.oVlM2iYtuxm55vSreRCOJ1k4Vl7/sE2p87h/sN2S'),
('cashier', N'Le Thi Cashier', 'Cashier', 'cashier@bookstore.com', '$2a$11$e0MYzW1VnK9V.oVlM2iYtuxm55vSreRCOJ1k4Vl7/sE2p87h/sN2S'),
('clerk', N'Pham Van Clerk', 'Clerk', 'clerk@bookstore.com', '$2a$11$e0MYzW1VnK9V.oVlM2iYtuxm55vSreRCOJ1k4Vl7/sE2p87h/sN2S');
GO
