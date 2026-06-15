# Hướng dẫn Khởi chạy & Sử dụng Hệ thống BookStore System

Tài liệu này hướng dẫn chi tiết cách chạy dự án và cách kiểm thử toàn bộ các chức năng của hệ thống **BookStore System** (bao gồm React Frontend và C# Microservices).

---

## ⚡ KHỞI CHẠY NHANH NHẤT (KHUYÊN DÙNG)

Để thuận tiện nhất cho việc chạy thử và thuyết trình, tôi đã viết sẵn 1 file kịch bản tự động **`run_all.bat`** tại thư mục gốc. Bạn chỉ cần:

* **Double-click vào file [run_all.bat](file:///c:/Users/nhan/workplace/hsu/sa/final-project/run_all.bat)** tại thư mục gốc của project.
* File script sẽ tự động thực hiện:
  1. Khởi tạo và nạp dữ liệu mẫu vào SQL Server Express.
  2. Biên dịch toàn bộ các Microservices C#.
  3. Mở các cửa sổ terminal riêng biệt để chạy 4 Microservices Backend (Port 5001-5004).
  4. Mở cửa sổ terminal chạy React Frontend (Port 3000).
  5. Đợi 5 giây để hệ thống sẵn sàng và **tự động mở trình duyệt** truy cập: [http://localhost:3000](http://localhost:3000).

*(Lưu ý: Vui lòng không tắt các cửa sổ terminal vừa tự động mở lên trong quá trình kiểm thử).*

---

## 1. Chuẩn bị Cơ sở dữ liệu (SQL Server)

Hệ thống sử dụng database **SQL Server Express** đã được cấu hình và kiểm tra hoạt động trên máy của bạn.

Mở terminal (PowerShell hoặc Command Prompt) tại thư mục gốc của project và chạy các lệnh sau để khởi tạo và nạp dữ liệu:

1. **Khởi tạo cấu trúc bảng (11 bảng):**
   ```powershell
   sqlcmd -S localhost\SQLEXPRESS -E -i database/schema.sql
   ```

2. **Nạp dữ liệu mẫu (Sách, nhân viên, khách hàng):**
   ```powershell
   sqlcmd -S localhost\SQLEXPRESS -E -i database/seed.sql
   ```

---

## 2. Khởi chạy C# Microservices (Backend)

Các dịch vụ backend chạy trên nền tảng .NET 8/10.

1. **Di chuyển vào thư mục dịch vụ:**
   ```powershell
   cd services
   ```

2. **Biên dịch toàn bộ solution:**
   ```powershell
   dotnet build BookStore.slnx
   ```

3. **Mở 4 terminal độc lập để chạy song song 4 microservice:**
   * **AuthService (Port 5001):**
     ```powershell
     cd AuthService
     dotnet run
     ```
   * **OrderService (Port 5002):**
     ```powershell
     cd ../OrderService
     dotnet run
     ```
   * **InventoryService (Port 5003):**
     ```powershell
     cd ../InventoryService
     dotnet run
     ```
   * **ReportService (Port 5004):**
     ```powershell
     cd ../ReportService
     dotnet run
     ```

---

## 3. Khởi chạy React.js Frontend

1. **Mở một terminal mới và di chuyển vào thư mục web:**
   ```powershell
   cd web
   ```

2. **Cài đặt thư viện phụ thuộc (nếu chưa cài):**
   ```powershell
   npm install
   ```

3. **Khởi chạy Vite Development Server (Port 3000):**
   ```powershell
   npm run dev
   ```

4. **Truy cập ứng dụng:**
   Mở trình duyệt và truy cập: [http://localhost:3000](http://localhost:3000)

---

## 4. Kịch bản Kiểm thử & Sử dụng Hệ thống (Testing Guide)

Hệ thống có cơ chế phân quyền giao diện động (Dynamic Role-based UI) dựa trên tài khoản đăng nhập. Tất cả các tài khoản mặc định dưới đây đều có mật khẩu là: **`password123`**

### Kịch bản 1: Mua hàng Online & Theo dõi đơn hàng (Dành cho khách hàng)
1. Truy cập [http://localhost:3000](http://localhost:3000). Giao diện ban đầu hiển thị **Book Catalog** (Danh mục sách).
2. Sử dụng thanh tìm kiếm ở góc phải để tìm sách theo tên (ví dụ: gõ "Clean Code") hoặc lọc sách theo danh mục (Computer Science, Sci-Fi Novels,...).
3. Nhấp vào nút **Details** ở mỗi cuốn sách để xem thông tin chi tiết (Mô tả, Tồn kho thực tế, SKU).
4. Thêm vài cuốn sách vào giỏ hàng bằng cách nhấn biểu tượng dấu cộng **`+`**.
5. Nhấp vào biểu tượng Giỏ hàng ở thanh điều hướng trên cùng để chuyển đến trang **Cart**.
6. Tại trang giỏ hàng:
   * Có thể tăng/giảm số lượng hoặc xoá sách khỏi giỏ.
   * Xem tổng số tiền (được tính toán tự động qua mẫu **Composite Pattern**).
   * Nhấn **Checkout** để sang trang thanh toán.
7. Tại trang Checkout:
   * Nhập địa chỉ giao hàng và nhấn **Place Order & Pay**.
   * Hệ thống sẽ tự động thực hiện giao dịch: Kiểm kho -> Giữ hàng -> Gọi Stripe Adapter thanh toán mock -> Tạo đơn hàng.
   * Khi thành công, bạn sẽ tự động được chuyển hướng sang trang quản lý đơn hàng.

### Kịch bản 2: Quản trị viên quản lý nhân viên (Vai trò: Admin)
1. Nhấp nút **Login** trên thanh điều hướng, đăng nhập với tài khoản:
   * **Username:** `admin` | **Password:** `password123`
2. Sau khi đăng nhập, menu trên cùng xuất hiện thêm nút **Admin Panel**. Nhấp vào đó để mở giao diện quản lý.
3. Giao diện hiển thị danh sách tất cả các nhân viên trong hệ thống (Username, tên đầy đủ, Email, vai trò, thời gian đăng nhập cuối).
4. **Tạo tài khoản mới:**
   * Tại form bên phải, điền thông tin nhân viên mới (Ví dụ: username `stafftest`, chọn Role là `Clerk` hoặc `Manager`, nhập email và mật khẩu).
   * Nhấn **Create User**.
   * Nhân viên mới sẽ lập tức xuất hiện trong bảng danh sách bên trái.
5. **Xoá tài khoản:** Nhấp biểu tượng thùng rác màu đỏ cạnh nhân viên để xoá (Lưu ý: tài khoản gốc `admin` không thể bị xoá để bảo vệ hệ thống).

### Kịch bản 3: Quản lý kho hàng & Cảnh báo tồn kho (Vai trò: Clerk / Manager)
1. Đăng nhập với tài khoản:
   * **Username:** `clerk` (hoặc `manager`, `admin`) | **Password:** `password123`
2. Nhấp chọn menu **Inventory** trên thanh điều hướng.
3. Giao diện hiển thị chi tiết lượng tồn kho khả dụng (Stock on Hand), lượng hàng đang được giữ cho các đơn hàng chưa thanh toán (Reserved Stock) và Ngưỡng tái đặt hàng (Reorder Threshold).
4. **Cảnh báo tồn kho:** Những sách có số lượng tồn kho bằng hoặc thấp hơn ngưỡng threshold sẽ tự động hiển thị trạng thái **Low Stock** màu vàng hoặc **No Stock** màu đỏ.
5. **Điều chỉnh kho (Stock Check):**
   * Nhấp chọn biểu tượng cây bút chỉnh sửa (Edit) ở cuốn sách bất kỳ.
   * Thay đổi số lượng thực tế (Ví dụ: tăng lượng tồn lên `50` hoặc đổi ngưỡng Reorder Threshold).
   * Nhấn **Save Stock Changes**. Số lượng và cảnh báo sẽ lập tức được cập nhật trực tiếp xuống CSDL.

### Kịch bản 4: Xem báo cáo phân tích kinh doanh (Vai trò: Manager)
1. Đăng nhập với tài khoản:
   * **Username:** `manager` | **Password:** `password123`
2. Nhấp chọn menu **Dashboard** trên thanh điều hướng.
3. Giao diện hiển thị các chỉ số kinh doanh quan trọng (KPIs):
   * **Total Revenue:** Tổng doanh thu (không tính đơn hàng đã huỷ).
   * **Total Orders:** Tổng số đơn hàng trong hệ thống.
   * **Total Stock:** Tổng lượng sách trong kho.
   * **Low Stock Alert:** Số đầu sách đang cạn hàng cần nhập thêm.
4. **Biểu đồ doanh thu:** Biểu đồ dạng cột (Bar Chart) biểu diễn trực quan doanh thu bán sách hàng ngày trong vòng 30 ngày gần nhất. Rê chuột vào cột để xem số tiền chi tiết.
5. **Top sách bán chạy:** Danh sách top 5 đầu sách bán chạy nhất xếp hạng từ cao xuống thấp theo doanh thu và số bản đã bán.

### Kịch bản 5: Chuyển đổi trạng thái đơn hàng (Vai trò: Nhân viên bán hàng / Shipper)
1. Đăng nhập với tài khoản nhân viên bất kỳ (Ví dụ: `cashier`, `clerk`, `manager`) hoặc khách hàng.
2. Chọn menu **Orders**. Nhấp chọn một đơn hàng ở cột bên trái để hiển thị thông tin chi tiết.
3. Tại phần chi tiết đơn hàng:
   * **Quy trình trạng thái (State Pattern):** Một thanh timeline hiển thị trạng thái đơn hàng: `Pending` (Đang chờ) -> `Paid` (Đã thanh toán) -> `Shipped` (Đã giao đối tác vận chuyển) -> `Delivered` (Đã nhận hàng).
   * **Điều khiển trạng thái:** Hệ thống cung cấp các nút bấm thay đổi trạng thái tự động dựa trên vị trí hiện tại của đơn hàng:
     * Nhấn **Confirm Payment** để chuyển trạng thái từ `Pending` sang `Paid`.
     * Nhấn **Ship Package** để chuyển trạng thái sang `Shipped` (Đồng thời cập nhật thông tin vận chuyển).
     * Nhấn **Confirm Delivery** để hoàn thành đơn hàng chuyển sang `Delivered`.
     * Nhấn **Cancel Order** (chỉ khả dụng khi đơn hàng chưa giao đi) để huỷ đơn. Khi nhấn huỷ, hệ thống sẽ tự động hoàn trả số lượng sách đang bị giữ trong kho về lại số lượng tồn kho khả dụng ban đầu.

---

## 5. Danh sách vị trí các Design Patterns trong code

Khi báo cáo hoặc thuyết trình đồ án, bạn có thể chỉ ra các file chứa Design Patterns như sau:

* **Singleton:** [DbConnectionManager.cs](file:///c:/Users/nhan/workplace/hsu/sa/final-project/services/BookStore.Shared/Patterns/Singleton/DbConnectionManager.cs) (Backend)
* **Factory Method:** [OrderItemFactory.cs](file:///c:/Users/nhan/workplace/hsu/sa/final-project/services/OrderService/Patterns/Factory/OrderItemFactory.cs) (Backend)
* **Builder:** [OrderBuilder.cs](file:///c:/Users/nhan/workplace/hsu/sa/final-project/services/OrderService/Patterns/Builder/OrderBuilder.cs) (Backend)
* **Adapter:** [PaymentGatewayAdapter.cs](file:///c:/Users/nhan/workplace/hsu/sa/final-project/services/InventoryService/Patterns/Adapter/PaymentGatewayAdapter.cs) (Backend)
* **Composite:** [ShoppingCart.ts](file:///c:/Users/nhan/workplace/hsu/sa/final-project/web/src/patterns/Composite/ShoppingCart.ts) (Frontend)
* **Facade:** [OrderServiceFacade.ts](file:///c:/Users/nhan/workplace/hsu/sa/final-project/web/src/patterns/Facade/OrderServiceFacade.ts) (Frontend)
* **State:** [OrderStateMachine.cs](file:///c:/Users/nhan/workplace/hsu/sa/final-project/services/OrderService/Patterns/State/OrderStateMachine.cs) (Backend)
* **Iterator:** [CartItemIterator.ts](file:///c:/Users/nhan/workplace/hsu/sa/final-project/web/src/patterns/Iterator/CartItemIterator.ts) (Frontend)
* **Command:** [Command.ts](file:///c:/Users/nhan/workplace/hsu/sa/final-project/web/src/patterns/Command/Command.ts) (Frontend)
