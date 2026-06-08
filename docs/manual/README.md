# BookStore System — Hướng dẫn cài đặt & vận hành

Tài liệu này hướng dẫn cách cấu hình cơ sở dữ liệu, biên dịch và chạy hệ thống **BookStore System** (bao gồm React Frontend và 4 C# Microservices).

---

## 1. Thành phần và Cổng kết nối (Port Allocations)

Hệ thống hoạt động theo mô hình Client-Server chia làm 3 lớp (3-Tier):
* **Web Frontend (React.js):** `http://localhost:3000`
* **AuthService (C# Web API):** `http://localhost:5001`
* **OrderService (C# Web API):** `http://localhost:5002`
* **InventoryService (C# Web API):** `http://localhost:5003`
* **ReportService (C# Web API):** `http://localhost:5004`
* **Cơ sở dữ liệu (SQL Server Express):** `localhost\SQLEXPRESS` (Database: `BookStore`)

---

## 2. Chuẩn bị Cơ sở dữ liệu (Database Setup)

Cơ sở dữ liệu được thiết kế gồm 11 bảng đúng theo ERD yêu cầu. Sử dụng `sqlcmd` hoặc SSMS để khởi tạo và nạp dữ liệu mẫu.

1. **Khởi tạo Schema (11 bảng):**
   ```bash
   sqlcmd -S localhost\SQLEXPRESS -E -i database/schema.sql
   ```

2. **Nạp dữ liệu mẫu (Seeding):**
   ```bash
   sqlcmd -S localhost\SQLEXPRESS -E -i database/seed.sql
   ```

*Sau khi chạy, database `BookStore` sẽ được khởi tạo với dữ liệu về sách, kho hàng, khách hàng và 4 tài khoản nhân viên mặc định.*

---

## 3. Khởi chạy C# Microservices (.NET SDK 8+)

Cả 5 dự án C# nằm trong thư mục `services/` được quản lý chung qua solution `BookStore.slnx`.

1. **Di chuyển vào thư mục dịch vụ:**
   ```bash
   cd services
   ```

2. **Biên dịch toàn bộ hệ thống:**
   ```bash
   dotnet build BookStore.slnx
   ```

3. **Chạy từng dịch vụ riêng biệt:**
   * **AuthService:**
     ```bash
     cd AuthService
     dotnet run
     ```
   * **OrderService:**
     ```bash
     cd ../OrderService
     dotnet run
     ```
   * **InventoryService:**
     ```bash
     cd ../InventoryService
     dotnet run
     ```
   * **ReportService:**
     ```bash
     cd ../ReportService
     dotnet run
     ```

*Lưu ý: Có thể mở nhiều terminal để chạy song song cả 4 service.*

---

## 4. Khởi chạy React Web Frontend

Mã nguồn frontend sử dụng React.js, TypeScript và Vite nằm trong thư mục `web/`.

1. **Di chuyển vào thư mục web:**
   ```bash
   cd web
   ```

2. **Cài đặt các thư viện phụ thuộc:**
   ```bash
   npm install
   ```

3. **Chạy ứng dụng ở chế độ Development (Port 3000):**
   ```bash
   npm run dev
   ```

4. **Truy cập hệ thống:**
   Mở trình duyệt và truy cập: `http://localhost:3000`

---

## 5. Tài khoản Đăng nhập (Mock Credentials)

Tất cả tài khoản dưới đây đều sử dụng mật khẩu mặc định: `password123`

| Username | Vai trò | Chức năng kiểm thử |
|----------|---------|---------------------|
| `admin` | **Admin** | Quản lý người dùng (Thêm/Xoá tài khoản staff) |
| `manager` | **Manager** | Xem báo cáo Doanh thu, Tồn kho & Quản lý kho hàng |
| `clerk` | **Clerk** | Điều chỉnh tồn kho, kiểm kho, xem cảnh báo tồn kho thấp |
| `cashier` | **Cashier** | Xem danh sách đơn hàng, duyệt thay đổi trạng thái |

---

## 6. Sơ đồ ánh xạ các Design Patterns (9 Patterns Implemented)

Hệ thống đã triển khai vượt mức yêu cầu với **9 mẫu thiết kế** ở cả Backend và Frontend:

### Creational (Backend)
1. **Singleton Pattern (`DbConnectionManager.cs`):** Quản lý chuỗi kết nối duy nhất đến database SQL Server Express tại dự án `BookStore.Shared`.
2. **Factory Method Pattern (`OrderItemFactory.cs`):** Khởi tạo đối tượng `OrderItem` dạng thường hoặc áp dụng chiết khấu 10% (Discounted) dựa trên loại khách hàng tại `OrderService`.
3. **Builder Pattern (`OrderBuilder.cs`):** Từng bước xây dựng đơn hàng hoàn chỉnh (Customer, Address, Items) và tự động tính tổng tiền tại `OrderService`.

### Structural
4. **Adapter Pattern (`PaymentGatewayAdapter.cs`):** Wrap API thanh toán Stripe bên ngoài vào cổng `IPaymentService` chung của hệ thống tại `InventoryService`.
5. **Composite Pattern (`ShoppingCart.ts`):** Quản lý cấu trúc giỏ hàng phân cấp gồm nhiều `CartItem` (leaf) và `ShoppingCart` (composite) implement chung một interface `CartComponent` tại Frontend.
6. **Facade Pattern (`OrderServiceFacade.ts`):** Cung cấp API đơn giản `placeOrder` gom các bước (kiểm tra kho, giữ hàng, thanh toán qua Adapter, tạo đơn hàng) tại Frontend.

### Behavioral
7. **State Pattern (`OrderStateMachine.cs`):** Quản lý luồng vòng đời đơn hàng: `Pending` -> `Paid` -> `Shipped` -> `Delivered` (hoặc `Cancelled` hoàn kho) tại `OrderService`.
8. **Iterator Pattern (`CartItemIterator.ts`):** Duyệt qua danh sách giỏ hàng Composite để lấy thông tin SKU/Số lượng tại Frontend.
9. **Command Pattern (`Command.ts`):** Đóng gói tác vụ `CheckoutCommand` và `CancelOrderCommand` thành các đối tượng hành động có khả năng thực thi độc lập và rollback tại Frontend.
