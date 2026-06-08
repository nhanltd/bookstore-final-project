# Tài liệu Hướng dẫn Kiểm thử Hệ thống (TESTING.md)

Tài liệu này cung cấp các kịch bản kiểm thử toàn diện cho hệ thống **BookStore System**, chia làm 2 phần:
1. **Kiểm thử API (Backend Microservices):** Các câu lệnh `curl` chi tiết cho từng endpoint để test độc lập.
2. **Kiểm thử Chức năng (End-to-End UI):** Các bước kiểm thử trực quan trên giao diện ứng dụng React.

---

## PHẦN 1: KIỂM THỬ API (BACKEND MICROSERVICES)

Bạn có thể chạy các lệnh `curl` này trên PowerShell hoặc Terminal để kiểm tra hoạt động trực tiếp của các dịch vụ C# (Hãy chắc chắn rằng các service đã được bật và SQL Server đang chạy).

### 1.1. AuthService (Cổng 5001)

#### Test Case 1: Đăng nhập nhận JWT Token (POST)
* **Lệnh chạy:**
  ```bash
  curl -X POST http://localhost:5001/auth/login \
       -H "Content-Type: application/json" \
       -d "{\"username\": \"admin\", \"password\": \"password123\"}"
  ```
* **Kết quả kỳ vọng (JSON):** Nhận được token JWT và thông tin user:
  ```json
  {
    "token": "eyJhbGciOi...",
    "user": {
      "userId": 1,
      "username": "admin",
      "fullName": "Nguyen Tri Admin",
      "role": "Admin",
      "email": "admin@bookstore.com"
    }
  }
  ```
*(Ghi chú: copy đoạn token này để thực hiện các test case sau).*

#### Test Case 2: Kiểm tra thông tin phiên đăng nhập hiện tại (GET)
* **Lệnh chạy:** (Thay `<YOUR_TOKEN>` bằng chuỗi token nhận được ở trên)
  ```bash
  curl -X GET http://localhost:5001/auth/me \
       -H "Authorization: Bearer <YOUR_TOKEN>"
  ```
* **Kết quả kỳ vọng:** Trả về thông tin chi tiết của user hiện tại.

#### Test Case 3: Lấy danh sách nhân viên (GET - Dành cho Admin)
* **Lệnh chạy:**
  ```bash
  curl -X GET http://localhost:5001/auth/users
  ```
* **Kết quả kỳ vọng:** Danh sách tất cả 4 tài khoản nhân viên đã được hạt giống (seed) trong CSDL.

---

### 1.2. OrderService (Cổng 5002)

#### Test Case 4: Đặt hàng mới (POST)
* **Lệnh chạy:**
  ```bash
  curl -X POST http://localhost:5002/orders \
       -H "Content-Type: application/json" \
       -d "{\"customerId\": 1, \"shippingAddress\": \"123 Nguyen Hue, Quan 1, TPHCM\", \"items\": [{\"productId\": 2, \"quantity\": 1}, {\"productId\": 5, \"quantity\": 2}]}"
  ```
* **Cơ chế hoạt động:** Gọi qua `OrderBuilder` và `OrderItemFactory` để tính tiền và tự giữ (reserve) tồn kho tương ứng của các Product ID `2` và `5`.
* **Kết quả kỳ vọng:**
  ```json
  {
    "message": "Order created successfully",
    "orderId": 1,
    "total": 1010000.00
  }
  ```

#### Test Case 5: Cập nhật trạng thái đơn hàng - Thanh toán (PATCH)
* **Lệnh chạy:** (Thay `{id}` bằng `orderId` thực tế vừa tạo ở Test Case 4, ví dụ: `1`)
  ```bash
  curl -X PATCH http://localhost:5002/orders/1/status \
       -H "Content-Type: application/json" \
       -d "{\"action\": \"pay\"}"
  ```
* **Cơ chế hoạt động:** `OrderStateMachine` tiếp nhận hành động `pay` chuyển trạng thái đơn hàng sang `Paid`, đồng thời giải phóng lượng tồn kho đang giữ (`ReservedQuantity` giảm về 0) và trừ chính thức vào kho.
* **Kết quả kỳ vọng:**
  ```json
  {
    "message": "Order status updated to Paid",
    "status": "Paid"
  }
  ```

#### Test Case 6: Kiểm thử chuyển trạng thái không hợp lệ (Lỗi mong muốn)
* **Lệnh chạy:** Đơn hàng vừa đổi sang `Paid` ở Test Case 5, ta cố tình gọi hành động `deliver` (giao hàng) trước khi gọi `ship` (vận chuyển):
  ```bash
  curl -X PATCH http://localhost:5002/orders/1/status \
       -H "Content-Type: application/json" \
       -d "{\"action\": \"deliver\"}"
  ```
* **Kết quả kỳ vọng:** Trả về lỗi `BadRequest` vì vi phạm luồng chuyển đổi trạng thái của State Pattern:
  ```json
  {
    "message": "Cannot deliver an order before it is shipped."
  }
  ```

---

### 1.3. InventoryService (Cổng 5003)

#### Test Case 7: Lấy trạng thái kho hàng hiện tại (GET)
* **Lệnh chạy:**
  ```bash
  curl -X GET http://localhost:5003/inventory
  ```
* **Kết quả kỳ vọng:** Danh sách toàn bộ sách, số lượng tồn kho khả dụng (`quantityOnHand`) và số lượng đang giữ (`reservedQuantity`).

#### Test Case 8: Kiểm thử API Adapter Thanh toán Mock Stripe (POST)
* **Lệnh chạy:**
  ```bash
  curl -X POST http://localhost:5003/inventory/pay-order \
       -H "Content-Type: application/json" \
       -d "{\"amount\": 1200000, \"reference\": \"ORD-1\"}"
  ```
* **Cơ chế hoạt động:** Chuyển đổi số tiền VND sang USD và gọi mock Stripe API qua `PaymentGatewayAdapter`.
* **Kết quả kỳ vọng:**
  ```json
  {
    "success": true,
    "transactionId": "CH_MOCK...",
    "message": "Payment processed successfully via Stripe Adapter"
  }
  ```

---

### 1.4. ReportService (Cổng 5004)

#### Test Case 9: Lấy thống kê doanh thu bán hàng 30 ngày (GET)
* **Lệnh chạy:**
  ```bash
  curl -X GET http://localhost:5004/reports/sales
  ```
* **Kết quả kỳ vọng:** Tổng doanh thu, tổng số đơn hàng và biểu đồ chuỗi ngày doanh thu thực tế.

---

## PHẦN 2: KIỂM THỬ CHỨC NĂNG (END-TO-END UI)

Thực hiện các bước kiểm thử trực tiếp trên giao diện [http://localhost:3000](http://localhost:3000).

### Kịch bản 1: Mua hàng, Thanh toán và Theo dõi Đơn hàng (Khách hàng)
1. **Bước 1:** Vào trang chủ, nhấp nút **Details** trên cuốn sách *"Clean Code"*. Xác nhận hộp thoại thông tin sách hiện ra đầy đủ (Mô tả, SKU, Tồn kho khả dụng là `4`, trạng thái `Low Stock`). Nhấn nút tắt `X`.
2. **Bước 2:** Nhấn nút dấu cộng **`+`** trên cuốn sách *"Designing Data-Intensive Applications"* và *"Clean Code"* để thêm vào giỏ.
3. **Bước 3:** Vào menu **Cart**. Kiểm tra xem tổng tiền giỏ hàng hiển thị đúng chưa. Thay đổi số lượng cuốn *"Clean Code"* lên 2. Nhấn **Checkout**.
4. **Bước 4:** Tại trang thanh toán, nhập địa chỉ nhận hàng bất kỳ. Nhấn **Place Order & Pay**.
5. **Bước 5:** Xác nhận trình duyệt tự động chuyển về trang **Orders**. Đơn hàng mới lập tức xuất hiện ở cột trái với trạng thái ban đầu là `Paid` (Do sau khi gửi đơn thành công, hệ thống tự động chạy lệnh thanh toán qua Stripe Adapter thành công).
6. **Bước 6:** Nhấp vào đơn hàng vừa tạo, kiểm tra xem biểu đồ tiến trình (timeline) có hiển thị nút tròn tích sáng ở 2 bước `Pending` và `Paid` hay chưa.

### Kịch bản 2: Vận chuyển đơn hàng (Nhân viên thủ kho / Shipper)
1. **Bước 1:** Nhấp **Login** và đăng nhập tài khoản:
   * **Username:** `clerk` | **Password:** `password123`
2. **Bước 2:** Vào trang **Orders**, nhấp vào đơn hàng `Paid` vừa tạo ở Kịch bản 1.
3. **Bước 3:** Tại bảng điều khiển trạng thái (Workflow Controls), nhấp vào nút **Ship Package**.
4. **Bước 4:** Xác nhận trạng thái đơn hàng lập tức cập nhật sang `Shipped`. Bảng biểu đồ tiến trình tự động tích sáng đến mốc `Shipped`. Đồng thời, nút **Ship Package** biến mất và nút **Confirm Delivery** xuất hiện.
5. **Bước 5:** Nhấn **Confirm Delivery**. Xác nhận đơn hàng đổi sang trạng thái cuối cùng là `Delivered`. Mọi nút điều khiển biến mất (luồng State Pattern hoàn tất thành công).

### Kịch bản 3: Huỷ đơn hàng và tự động hoàn trả kho
1. **Bước 1:** Đăng nhập lại với tài khoản khách hàng hoặc nhân viên bất kỳ.
2. **Bước 2:** Đặt mua 1 cuốn sách *"Dune"* (Số lượng tồn kho ban đầu là `25`).
3. **Bước 3:** Kiểm tra trang **Inventory** (Bằng tài khoản `clerk`), thấy số lượng tồn kho giảm xuống `24` và Reserved Stock tăng lên `1`.
4. **Bước 4:** Quay lại trang **Orders** (Bằng tài khoản `clerk`), nhấp vào đơn hàng mới tạo (trạng thái đang là `Pending` hoặc `Paid`). Nhấn nút **Cancel Order**.
5. **Bước 5:** Đơn hàng lập tức cập nhật trạng thái `Cancelled` màu đỏ.
6. **Bước 6:** Quay lại trang **Inventory** kiểm tra. Xác nhận lượng tồn kho khả dụng của *"Dune"* đã tự động tăng lại thành `25` và Reserved Stock giảm về `0` (Kiểm thử cơ chế rollback của State/Command pattern thành công!).

---

## PHẦN 3: KIỂM THỬ CHẾ ĐỘ NGOẠI TUYẾN (STANDALONE FALLBACK)

Đây là tính năng an toàn để kiểm thử giao diện React ngay cả khi không có kết nối cơ sở dữ liệu hoặc Backend C# bị tắt.

1. **Bước 1:** Tắt tất cả các microservices C# đang chạy trong các terminal.
2. **Bước 2:** Mở trình duyệt F5 lại trang [http://localhost:3000](http://localhost:3000).
3. **Bước 3:** Nhấn `F12` chọn thẻ `Console`. Bạn sẽ thấy các dòng cảnh báo màu vàng dạng:
   ```text
   InventoryService offline, using mock inventory fallback.
   ```
4. **Bước 4:** Thực hiện tất cả các Kịch bản mua hàng, đổi vai trò tài khoản (`admin`, `manager`, `clerk` với mật khẩu `password123`), điều chỉnh kho hàng, xem biểu đồ doanh thu.
5. **Bước 5:** Mọi dữ liệu sửa đổi sẽ được ghi vào bộ nhớ trình duyệt `localStorage`. Đảm bảo ứng dụng vẫn chạy mượt mà, trực quan và đầy đủ 100% chức năng như khi chạy thật.
