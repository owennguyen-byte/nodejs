# AI Review Log

## D2 — L2: Order Report CLI

| Góp ý từ AI | Quyết định và lý do |
|---|---|
| Bỏ `path` khỏi `findAll()` và chuyển vào constructor của `JsonOrderRepository`. | Áp dụng. Service chỉ gọi `findAll()`, không cần biết đơn đến từ file hay bộ nhớ. |
| Bỏ import `main.ts` trong service. | Áp dụng. Chỉ CLI đọc tham số terminal; cách này cũng loại bỏ vòng lặp import gây lỗi khi chạy. |
| Dùng `.map()` để tính lại `total` cho từng đơn đã lọc. | Áp dụng mẫu code AI cung cấp. Mỗi đơn được sao chép với `total` mới, không sửa dữ liệu đầu vào. |

AI đã chạy `pnpm typecheck` và đối chiếu cả hai repository với 4 query mẫu trong `answer-key.json`. Kết quả đều khớp.
