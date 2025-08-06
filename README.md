# Ứng dụng Quản lý Khu Trọ PWA

Ứng dụng Quản lý Khu Trọ là một Progressive Web Application (PWA) được xây dựng bằng Next.js và React, giúp chủ trọ dễ dàng quản lý các phòng trọ, hóa đơn, và thông tin người thuê. Ứng dụng được thiết kế ưu tiên trải nghiệm di động, có khả năng hoạt động offline và đồng bộ dữ liệu với Firebase Firestore khi có kết nối mạng.

## ✨ Tính năng nổi bật

*   **Quản lý phòng trọ**: Thêm, sửa, xóa thông tin phòng (tên phòng, giá phòng, giá điện, giá nước, số người ở, tên người thuê).
*   **Quản lý hóa đơn**:
    *   Tạo hóa đơn mới dựa trên thông tin phòng và chỉ số điện nước.
    *   Tự động tính toán tiền điện, tiền nước và tổng số tiền.
    *   Xem, sửa, xóa hóa đơn.
    *   Lọc hóa đơn theo trạng thái (đã thanh toán/chưa thanh toán) và theo tháng.
    *   Xem chi tiết hóa đơn với giao diện thân thiện, có thể xuất thành ảnh hoặc in.
*   **Hoạt động Offline (PWA)**:
    *   Dữ liệu được lưu trữ cục bộ bằng IndexedDB, cho phép sử dụng ứng dụng ngay cả khi không có kết nối internet.
    *   Các thay đổi offline sẽ được tự động đồng bộ lên Firebase khi có mạng trở lại.
*   **Đồng bộ dữ liệu với Firebase**: Tích hợp Firebase Firestore để lưu trữ và đồng bộ dữ liệu trên đám mây, đảm bảo an toàn và khả năng truy cập từ nhiều thiết bị.
*   **Xác thực đơn giản**: Màn hình đăng nhập bằng mật khẩu để bảo vệ dữ liệu.
*   **Cấu hình linh hoạt**:
    *   Thay đổi mật khẩu đăng nhập.
    *   Cấu hình Firebase trực tiếp trong ứng dụng.
    *   Đồng bộ dữ liệu thủ công.
    *   Xuất và nhập dữ liệu (JSON) để sao lưu/khôi phục.
    *   Xóa toàn bộ dữ liệu ứng dụng.
*   **Giao diện thân thiện với di động**: Thiết kế responsive, tối ưu cho các thiết bị di động với thanh điều hướng dưới cùng.
*   **Thông báo**: Sử dụng `react-toast` để hiển thị thông báo cho người dùng.

## 🛠️ Công nghệ sử dụng

*   **Frontend**: Next.js (App Router), React.js
*   **Styling**: Tailwind CSS, shadcn/ui
*   **Database**: Firebase Firestore (online), IndexedDB (offline)
*   **State Management**: React Context API, `useReducer`
*   **PWA**: Service Worker, Manifest
*   **Utilities**: `html2canvas` (xuất hóa đơn thành ảnh), `lucide-react` (icons)

## 🚀 Cài đặt và Chạy ứng dụng

Để chạy ứng dụng này trên máy cục bộ của bạn, hãy làm theo các bước sau:

1.  **Clone repository:**
    \`\`\`bash
    git clone <địa chỉ repo của bạn>
    cd boarding-house-manager
    \`\`\`

2.  **Cài đặt dependencies:**
    Sử dụng `bun` (được khuyến nghị) hoặc `npm`/`yarn`:
    \`\`\`bash
    bun install
    # hoặc
    npm install
    # hoặc
    yarn install
    \`\`\`

3.  **Cấu hình Firebase (Tùy chọn):**
    Ứng dụng có thể hoạt động offline mà không cần Firebase. Tuy nhiên, để đồng bộ dữ liệu lên đám mây, bạn cần cấu hình Firebase.
    *   Tạo một dự án Firebase mới tại [Firebase Console](https://console.firebase.google.com/).
    *   Thêm một ứng dụng web vào dự án của bạn.
    *   Lấy cấu hình Firebase (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId).
    *   Bạn có thể thêm các biến môi trường này vào file `.env.local` (chỉ cho phát triển cục bộ) hoặc cấu hình trực tiếp trong ứng dụng qua màn hình `Cấu hình` (Settings) sau khi đăng nhập.

    Ví dụ `.env.local`:
    \`\`\`
    NEXT_PUBLIC_FIREBASE_API_KEY="YOUR_API_KEY"
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="YOUR_AUTH_DOMAIN"
    NEXT_PUBLIC_FIREBASE_PROJECT_ID="YOUR_PROJECT_ID"
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="YOUR_STORAGE_BUCKET"
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="YOUR_MESSAGING_SENDER_ID"
    NEXT_PUBLIC_FIREBASE_APP_ID="YOUR_APP_ID"
    \`\`\`
    **Lưu ý**: Các biến môi trường này phải được tiền tố `NEXT_PUBLIC_` để có thể truy cập trên client-side.

4.  **Chạy ứng dụng:**
    \`\`\`bash
    bun run dev
    # hoặc
    npm run dev
    # hoặc
    yarn dev
    \`\`\`
    Ứng dụng sẽ chạy trên `http://localhost:3000`.

## 💡 Hướng dẫn sử dụng

1.  **Đăng nhập**: Khi truy cập ứng dụng lần đầu, bạn sẽ thấy màn hình đăng nhập.
    *   **Mật khẩu mặc định**: `123123`
    *   Bạn có thể thay đổi mật khẩu này trong phần `Cấu hình` (Settings) sau khi đăng nhập.

2.  **Điều hướng**: Sử dụng thanh điều hướng ở dưới cùng màn hình để chuyển đổi giữa các tab:
    *   **Phòng trọ**: Quản lý thông tin các phòng.
    *   **Hóa đơn**: Quản lý các hóa đơn tiền phòng.
    *   **Cấu hình**: Cài đặt ứng dụng, đồng bộ, sao lưu/khôi phục dữ liệu.

3.  **Thêm/Sửa/Xóa**:
    *   Trong các tab `Phòng trọ` và `Hóa đơn`, bạn có thể sử dụng nút `Thêm mới` hoặc các biểu tượng `Sửa` (bút chì) và `Xóa` (thùng rác) để quản lý dữ liệu.

4.  **Hoạt động Offline**:
    *   Khi không có mạng, ứng dụng sẽ hiển thị thông báo "Đang hoạt động offline". Mọi thay đổi bạn thực hiện sẽ được lưu vào IndexedDB.
    *   Khi có mạng trở lại, ứng dụng sẽ tự động cố gắng đồng bộ các thay đổi đang chờ xử lý lên Firebase. Bạn cũng có thể đồng bộ thủ công trong phần `Cấu hình`.

5.  **Cấu hình Firebase**:
    *   Trong tab `Cấu hình`, cuộn xuống phần "Cấu hình Firebase".
    *   Nhập các thông tin cấu hình Firebase của bạn và nhấn `Lưu cấu hình Firebase`.
    *   **Quan trọng**: Sau khi lưu, bạn cần tải lại trang (refresh) để cấu hình có hiệu lực.

6.  **Sao lưu & Khôi phục**:
    *   Trong tab `Cấu hình`, bạn có thể `Xuất dữ liệu` để tải về một file JSON chứa tất cả phòng và hóa đơn của bạn.
    *   Tính năng `Nhập dữ liệu` cho phép bạn tải lên file JSON đã xuất để khôi phục dữ liệu (tính năng này sẽ ghi đè dữ liệu hiện có).

7.  **Xóa tất cả dữ liệu**:
    *   Trong phần "Vùng nguy hiểm" của tab `Cấu hình`, bạn có thể xóa toàn bộ dữ liệu ứng dụng (bao gồm cả dữ liệu trong IndexedDB và localStorage). Hành động này không thể hoàn tác.

## 🤝 Đóng góp

Đóng góp của bạn luôn được chào đón! Nếu bạn muốn cải thiện ứng dụng này, vui lòng:

1.  Fork repository.
2.  Tạo một branch mới (`git checkout -b feature/AmazingFeature`).
3.  Thực hiện các thay đổi của bạn.
4.  Commit các thay đổi (`git commit -m 'Add some AmazingFeature'`).
5.  Push lên branch (`git push origin feature/AmazingFeature`).
6.  Mở một Pull Request.

## 📄 Giấy phép

Dự án này được cấp phép theo giấy phép MIT. Xem file `LICENSE` để biết thêm chi tiết.
