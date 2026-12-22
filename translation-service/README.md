# Dịch tài liệu Việt ↔ Anh

Spring Boot đọc PDF và DOCX, gửi từng lô văn bản đến dịch vụ dịch rồi ghi bản dịch vào bố cục gốc. PDF scan cần được nhận dạng chữ trước. Cấu hình dịch độc lập với tính năng tạo quiz và lộ trình học.

## Chạy trên máy cá nhân

Từ thư mục gốc, tạo `.env` theo `.env.example` nếu chưa có và điền cấu hình của dự án. Mặc định là `TRANSLATION_PROVIDER=local`.

```sh
docker compose up -d --build
docker compose logs -f translation
```

Docker chạy các dịch vụ hạ tầng và NLLB. Khởi động backend và frontend riêng theo README của dự án. Khi `http://127.0.0.1:8091/health` trả về `{"status":"ready"}`, mở **Tài liệu → Dịch tài liệu giữ bố cục**.

Lần đầu cần Internet để tải khoảng 635 MB vào volume `translation_models`. Các lần sau có thể dịch offline bằng CPU nếu volume còn nguyên. Tránh `docker compose down -v` vì thao tác này còn xóa volume PostgreSQL và MinIO. Không đưa model hoặc `.env` lên Git.

## Chuyển dịch vụ

Đặt `TRANSLATION_PROVIDER=gemini` trong `.env` và cấu hình `AI_API_KEY`, `AI_MODEL`, `AI_API_URL`. Chạy `docker compose up -d translation` rồi khởi động lại Spring Boot. Container dịch local sẽ thoát bình thường và bỏ qua tải model. Gemini nhận phần văn bản cần dịch.

Để quay lại, đặt `TRANSLATION_PROVIDER=local` rồi chạy lại hai bước trên. Nếu dịch vụ local gặp lỗi, backend báo lỗi và không tự gửi nội dung sang Gemini. Khi backend chạy trong cùng mạng Docker, đặt `TRANSLATION_LOCAL_URL=http://translation:8091`.

## Kiểm thử và giấy phép

Khi NLLB đã sẵn sàng, chạy `./mvnw -Dtest.nllb=true test` trong thư mục `backend` để kiểm thử với DOCX và PDF mẫu. Trên PowerShell dùng `.\mvnw.cmd "-Dtest.nllb=true" test`.

Dự án dùng [bản INT8 cho CTranslate2](https://huggingface.co/Adom4600/nllb-200-distilled-600M-ct2-int8) từ [NLLB-200 distilled 600M của Meta](https://huggingface.co/facebook/nllb-200-distilled-600M), giấy phép [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). Chỉ dùng cho mục đích phi thương mại. Kiểm tra lại thuật ngữ và nội dung quan trọng trong bản dịch.
