# BookStore System — Project Documentation

## 1. Tổng quan dự án

**Tên hệ thống:** BookStore System  
**Mô hình:** Client–Server, 3-Tier Architecture (MVC/MVVM)  
**Mục tiêu:** Hệ thống quản lý bán lẻ sách tích hợp kênh online và in-store, bao gồm quản lý tồn kho, đơn hàng, nhà cung cấp và người dùng.

**Deliverables (Tuần 11):**
- PPTx slides
- Source code ZIP
- Guide / Manual (install, build, run)
- AD Diagrams (trong PPTx)

---

## 2. Actors & Use Cases

### Actors

| Actor | Vai trò |
|-------|---------|
| Customer | Duyệt catalog, tìm kiếm, mua hàng online, theo dõi & trả hàng |
| Cashier / Sales Person | Tạo bán hàng tại quầy, xử lý trả hàng, nhận thanh toán |
| Inventory Clerk | Nhận hàng, cập nhật tồn kho, kiểm kho, đánh dấu hàng hỏng |
| Manager | Duyệt PO, xem báo cáo, quản lý nhân viên |
| Supplier | Nhận PO, xác nhận giao hàng, gửi hóa đơn |
| Administrator | Quản lý Users & Roles, cấu hình hệ thống, xem Audit Logs |
| Shipper | Nhận lệnh giao hàng, xác nhận giao thành công |
| System | Gửi cảnh báo tồn kho thấp, lên lịch báo cáo, tự tạo PO |

### Use Cases chính

**Customer:**
- Browse Catalog
- Search Product
- View Product Details
- Add to Cart / Update Cart
- Checkout / Pay Online
- Track Order / Request Return

**Cashier:**
- Create In-Store Sale
- Process Return
- Accept Payment

**Inventory Clerk:**
- Receive Shipment
- Update Stock / Adjust Inventory
- Mark Damaged Items
- Perform Stock Check

**Manager:**
- Approve Purchase Order
- Edit Product / Catalog
- View Reports

**Supplier:**
- Receive PO
- Confirm Shipment
- Send Invoice

**Administrator:**
- Manage Users & Roles
- Configure System
- View Audit Logs

**System (automated):**
- Low-Stock Alert
- Scheduled Reports
- Auto-generate Reorder PO

---

## 3. Kiến trúc hệ thống

### 3-Tier Architecture

```
┌────────────────────────────────────────────┐
│         Presentation Layer                 │
│  Web Frontend (Component 1)                │
│  Views: Catalog · Cart · Checkout ·        │
│         Dashboard · Reports · Admin        │
└────────────────┬───────────────────────────┘
                 │ REST API / HTTP
┌────────────────▼───────────────────────────┐
│         Application Layer                  │
│  Microservices C# (Component 2)            │
│  - AuthService (SSO)                       │
│  - OrderService                            │
│  - InventoryService                        │
│  - ProcurementService                      │
│  - NotificationService                     │
└────────────────┬───────────────────────────┘
                 │ ORM / SQL
┌────────────────▼───────────────────────────┐
│         Data Layer                         │
│  SQL Server / PostgreSQL                   │
│  11 entities (xem ERD bên dưới)            │
└────────────────────────────────────────────┘
```

### Tech Stack

| Component | Technology |
|-----------|-----------|
| Web Frontend | Node.js + TypeScript + Express (hoặc Python FastAPI) |
| Microservices | C# ASP.NET Core Web API (.NET 8) |
| Database | SQL Server hoặc PostgreSQL |
| Authentication | JWT Bearer Token |
| Giao tiếp nội bộ | REST/HTTP |

---

## 4. ERD — Database Schema

### Bảng và cột (từ file .mdj)

**Product**
```
product_id    BIGINT   PK
sku           VARCHAR
name          VARCHAR
description   TEXT
price         DECIMAL
category_id   BIGINT   FK → Category
supplier_id   BIGINT   FK → Supplier
created_at    DATETIME
```

**Category**
```
category_id          BIGINT   PK
name                 VARCHAR
parent_category_id   BIGINT   (self-reference, cho danh mục con)
```

**Customer**
```
customer_id   BIGINT   PK
name          VARCHAR
email         VARCHAR
phone         VARCHAR
address       TEXT
created_at    DATETIME
```

**User** (nhân viên / admin đăng nhập)
```
user_id           BIGINT   PK
username          VARCHAR
full_name         VARCHAR
role              VARCHAR  (Admin / Manager / Cashier / Clerk)
email             VARCHAR
hashed_password   VARCHAR
last_login        DATETIME
```

**Order**
```
order_id          BIGINT   PK
customer_id       BIGINT   FK → Customer
order_date        DATETIME
status            VARCHAR  (Pending / Paid / Shipped / Delivered / Cancelled)
total_amount      DECIMAL
shipping_address  TEXT
shipper_id        BIGINT   FK → Supplier/Shipper
payment_ref       VARCHAR
```

**OrderItem**
```
order_item_id   BIGINT   PK
order_id        BIGINT   FK → Order
product_id      BIGINT   FK → Product
unit_price      DECIMAL
quantity        INT
subtotal        DECIMAL
```

**Inventory**
```
inventory_id        BIGINT   PK
product_id          BIGINT   FK → Product
quantity_on_hand    INT
reorder_threshold   INT
reserved_quantity   INT
last_checked        DATETIME
```

**Supplier**
```
supplier_id    BIGINT   PK
name           VARCHAR
contact_name   VARCHAR
phone          VARCHAR
email          VARCHAR
address        TEXT
```

**PurchaseOrder**
```
po_id               BIGINT   PK
supplier_id         BIGINT   FK → Supplier
created_by_user_id  BIGINT   FK → User
status              VARCHAR  (Draft / Approved / Sent / Received)
total_amount        DECIMAL
created_at          DATETIME
expected_delivery   DATETIME
```

**PurchaseOrderItem**
```
po_item_id          BIGINT   PK
po_id               BIGINT   FK → PurchaseOrder
product_id          BIGINT   FK → Product
quantity_ordered    INT
quantity_received   INT
unit_cost           DECIMAL
```

**Shipment**
```
shipment_id      BIGINT   PK
order_id         BIGINT   FK → Order
shipper_id       BIGINT
shipped_date     DATETIME
delivered_date   DATETIME
tracking_number  VARCHAR
status           VARCHAR  (Scheduled / InTransit / Delivered)
```

---

## 5. Class Diagram

### Core Domain Classes

**Product** — liên kết với ProductCategory (categorizes), InventoryItem (stocked_as)

**Customer** — liên kết với ShoppingCart, Order (places)

**Order** — liên kết với OrderItem (contains), Payment (paid_by), Shipment (shipped_as)

**OrderItem** — liên kết với Product (references), Order (contains)

**InventoryItem** — liên kết với Product, StockTransaction (changed_by)

**PurchaseOrder** — liên kết với POItem (contains), Supplier (receives)

**POItem** — liên kết với PurchaseOrder, Product (procured_as)

**User** — liên kết với Role (linked_to), Employee

**Role** — liên kết với Permission (has)

**Shipment** — liên kết với Shipper (delivers), Order (shipped_as)

**Return** — liên kết với Order (for), OrderItem (item)

**Report** — generated từ Order / StockTransaction / PurchaseOrder

### Architecture Classes (3-Tier mapping)

| Layer | Classes |
|-------|---------|
| Presentation Layer | Controllers (MVC), ViewModels, API DTOs |
| Application Layer | Services, Repositories, Factories, Facades |
| Data Layer | DbContext, Entity Models, Migrations |

---

## 6. Sequence Diagrams

### 6.1 Online Purchase

**Lifelines:** Customer → Web App/Frontend → Order Service → Inventory Service → Payment Gateway → Database → Shipper

**Luồng chính:**
1. Customer: Browse items / Add to cart
2. Customer: Checkout (address, payment info)
3. Web App → Order Service: Submit order request (cart, address)
4. Order Service → Inventory Service: Reserve items (reduce available)
5. Inventory Service → Order Service: Reservation success / fail
6. Order Service → Payment Gateway: Charge payment (token)
7. Payment Gateway → Order Service: Payment approved / declined
8. Order Service → Database: Create order record (status=Paid)
9. Order Service → Shipper: Create shipment request
10. Shipper → Order Service: Shipment scheduled
11. Order Service → Web App: Order confirmation + tracking
12. Web App → Customer: Display confirmation

**Alt flows:**
- Payment failed → Release reservation → Show error
- Out-of-stock → Show out-of-stock message

### 6.2 In-Store Sale / Return

**Lifelines:** Cashier → POS Terminal → Payment Terminal → Inventory Service → Order Service/Receipt → Database → Customer

**Luồng bán hàng:**
1. Cashier: Scan items / create sale
2. POS → Inventory Service: Check & hold stock (temp)
3. POS → Payment Terminal: Request payment (amount)
4. Payment Terminal → POS: Payment approved
5. POS → Order Service: Finalize sale (items, qty, payment, cashierID)
6. Order Service → Database: Insert sale record, decrement stock
7. POS → Customer: Print / display receipt

**Luồng trả hàng:**
1. Cashier: Start return, scan receipt
2. Order Service: Validate original sale
3. Order Service → Database: Update sale / create return record
4. Inventory Service: Restock returned items (or mark damaged)
5. Payment Terminal: Issue refund / store credit
6. Payment Terminal → Customer: Refund confirmed

### 6.3 Automated Reorder PO

**Lifelines:** Scheduler → Inventory Service → Procurement Service → Notification System → Manager → Supplier → Warehouse/Receiving → Database

**Luồng:**
1. System: Scheduled low-stock scan (cron)
2. Inventory Service → Procurement Service: Create draft PO (items, qty)
3. Procurement Service → Database: Save draft PO (status=Draft)
4. Notification System → Manager: Notify (PO pending approval)
5. Manager: Review & Approve PO
6. Procurement Service → Database: Update PO (status=Approved)
7. Procurement Service → Supplier: Send PO (via EDI/email)
8. Supplier: Acknowledge PO / Ship goods
9. Warehouse: Confirm inbound shipment
10. Inventory Service → Database: Update stock levels
11. Notification System → Clerk/Manager: Notify of received goods

---

## 7. Design Patterns

Yêu cầu tối thiểu: **5+ patterns**, ít nhất 1 pattern mỗi nhóm CP / SP / BP.

### CP — Creational Patterns

| Pattern | Áp dụng vào | Mô tả |
|---------|------------|-------|
| **Singleton** | `DbConnectionManager` | Đảm bảo chỉ có 1 kết nối DB pool duy nhất trong ứng dụng |
| **Factory Method** | `OrderItemFactory`, `POItemFactory` | Tạo các loại item (normal / discounted / damaged) mà không cần biết class cụ thể |
| **Builder** | `OrderBuilder`, `ReportBuilder` | Xây dựng Order phức tạp (items + shipping + payment) theo từng bước; tương tự cho Report |

### SP — Structural Patterns

| Pattern | Áp dụng vào | Mô tả |
|---------|------------|-------|
| **Facade** | `OrderServiceFacade` | Đơn giản hóa giao tiếp Web → Microservices: 1 method `PlaceOrder()` gọi nội bộ Inventory + Payment + Shipment |
| **Composite** | `ShoppingCart`, `PurchaseOrder` | Cart chứa CartItem; PO chứa POItem — đều implement interface `IOrderable` để tính tổng tiền đồng nhất |
| **Adapter** | `PaymentGatewayAdapter` | Wrap API của Payment Gateway bên ngoài (Stripe/VNPay) vào interface `IPaymentService` chuẩn của hệ thống |

### BP — Behavioral Patterns

| Pattern | Áp dụng vào | Mô tả |
|---------|------------|-------|
| **State** | `OrderStateMachine` | Quản lý trạng thái Order: Pending → Paid → Shipped → Delivered → Cancelled. Mỗi state tự xử lý transition hợp lệ |
| **Iterator** | `CartItemIterator`, `POItemIterator` | Duyệt qua items của Cart / PO để tính tổng, validate, export |
| **Command** | `CheckoutCommand`, `CancelOrderCommand` | Đóng gói từng action (Checkout, Cancel, Return) thành object — hỗ trợ undo, logging, queue |

### Mapping class diagram (final)

```
OrderServiceFacade (Facade)
  └─ uses OrderBuilder (Builder)
       └─ creates Order
            ├─ OrderStateMachine (State)
            ├─ CartItemIterator (Iterator)  ← Composite: Cart
            └─ CheckoutCommand (Command)
                 ├─ InventoryService.Reserve()
                 ├─ PaymentGatewayAdapter (Adapter)  ← wraps IPaymentService
                 └─ DbConnectionManager.getInstance() (Singleton)

OrderItemFactory / POItemFactory (Factory Method)
  └─ creates OrderItem / POItem
```

---

## 8. API Microservices (C# — 3+ APIs)

### AuthService (SSO)

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/auth/login` | Đăng nhập, trả về JWT |
| POST | `/auth/logout` | Vô hiệu hóa token |
| GET | `/auth/me` | Thông tin user hiện tại |
| POST | `/auth/refresh` | Làm mới JWT |

### OrderService

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/orders` | Danh sách orders (filter by status, customer) |
| GET | `/orders/{id}` | Chi tiết order |
| POST | `/orders` | Tạo order mới |
| PATCH | `/orders/{id}/status` | Cập nhật trạng thái |
| POST | `/orders/{id}/cancel` | Hủy order |
| GET | `/orders/{id}/items` | Danh sách items của order |

### InventoryService

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/inventory` | Danh sách tồn kho |
| GET | `/inventory/{productId}` | Tồn kho của 1 sản phẩm |
| POST | `/inventory/reserve` | Giữ hàng khi checkout |
| POST | `/inventory/release` | Giải phóng hàng (nếu thanh toán thất bại) |
| POST | `/inventory/adjust` | Điều chỉnh tồn kho thủ công |
| GET | `/inventory/low-stock` | Danh sách sản phẩm dưới ngưỡng tái đặt |

### StatisticalReport (bonus API)

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/reports/sales` | Báo cáo doanh thu (theo ngày/tháng) |
| GET | `/reports/inventory` | Báo cáo tồn kho |
| GET | `/reports/top-products` | Top sản phẩm bán chạy |

---

## 9. Web Frontend — Các chức năng cốt lõi

Theo yêu cầu `Readme.md`:

| Chức năng | Route | Mô tả |
|-----------|-------|-------|
| **Login** | `POST /login` | Gọi AuthService, lưu JWT vào session/cookie |
| **Managing Users** | `GET/POST /admin/users` | CRUD users, phân quyền Role |
| **Show Object-Information** | `GET /products/:id`, `/orders/:id` | Hiển thị chi tiết Product, Order, Customer |
| **Search/Find** | `GET /search?q=...` | Tìm kiếm sản phẩm, đơn hàng |

---

## 10. Cấu trúc thư mục dự án

```
BookStore/
├── web/                          # Component 1: Web Frontend
│   ├── src/
│   │   ├── controllers/          # MVC Controllers
│   │   │   ├── AuthController
│   │   │   ├── ProductController
│   │   │   ├── OrderController
│   │   │   └── AdminController
│   │   ├── views/                # Templates / ViewModels
│   │   ├── services/             # HTTP clients gọi Microservices
│   │   │   └── OrderServiceClient
│   │   ├── patterns/
│   │   │   ├── Facade/           # OrderServiceFacade
│   │   │   ├── Composite/        # ShoppingCart
│   │   │   └── Command/          # CheckoutCommand
│   │   └── app.ts / app.py
│   ├── package.json / requirements.txt
│   └── README.md
│
├── services/                     # Component 2: Microservices C#
│   ├── AuthService/
│   │   ├── Controllers/
│   │   ├── Models/
│   │   ├── Patterns/
│   │   │   └── Singleton/        # DbConnectionManager
│   │   └── AuthService.csproj
│   ├── OrderService/
│   │   ├── Controllers/
│   │   ├── Models/
│   │   ├── Patterns/
│   │   │   ├── Builder/          # OrderBuilder
│   │   │   ├── State/            # OrderStateMachine
│   │   │   ├── Factory/          # OrderItemFactory
│   │   │   └── Iterator/         # CartItemIterator
│   │   └── OrderService.csproj
│   ├── InventoryService/
│   │   ├── Controllers/
│   │   ├── Models/
│   │   ├── Patterns/
│   │   │   └── Adapter/          # PaymentGatewayAdapter
│   │   └── InventoryService.csproj
│   └── ReportService/
│       └── ReportService.csproj
│
├── database/
│   ├── migrations/               # SQL migration files
│   ├── seeds/                    # Sample data
│   └── schema.sql                # Full schema từ ERD
│
├── docs/
│   ├── AD/                       # Problem description, diagrams
│   ├── patterns/                 # 2 detail diagrams per pattern
│   └── manual/                   # Hướng dẫn cài đặt
│
└── PROJECT.md                    # File này
```

---

## 11. Kế hoạch thực thi

| Tuần | Việc cần làm | Output |
|------|-------------|--------|
| 1–2 | ✅ Use Case, Class Diagram (1st), ERD, Sequence Diagrams | File .mdj |
| 3–4 | Class Diagram final (apply patterns), AD diagrams | Updated .mdj + diagrams |
| 5–7 | Web Frontend: Login, Search, Product/Order views | Web source code |
| 6–9 | C# Microservices: Auth, Order, Inventory, Report APIs | Services source code |
| 9–10 | Tích hợp Web ↔ Services, test các luồng chính | Working system |
| 11 | PPTx, ZIP code, Guide/Manual | Final submission |

---

## 12. Checklist nộp bài

- [ ] PPTx: Problem description, System diagram, Class diagram (1st & final), 2 detail diagrams/pattern
- [ ] Source code ZIP: web/ + services/ + database/
- [ ] Guide/Manual: tools cần cài, lệnh build, lệnh run, config
- [ ] 5+ Design Patterns implemented (≥1 CP, ≥1 SP, ≥1 BP)
- [ ] 3-Tier architecture rõ ràng (Presentation / Application / Data)
- [ ] 3+ Microservice APIs (Auth, Order, Inventory)
- [ ] 4 chức năng cốt lõi: Login, Managing Users, Show Object-Info, Search
