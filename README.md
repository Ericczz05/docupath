# DocuPath

DocuPath biến tài liệu PDF và Word thành lộ trình học, bài trắc nghiệm và bài luyện tiếng Anh. Người học có thể tiếp tục bài đang làm, tra từ theo tài liệu và ôn lại những từ đến hạn.

[Chạy trên máy cá nhân](#chạy-trên-máy-cá-nhân) · [Học tiếng Anh](#học-tiếng-anh) · [Dịch tài liệu](#dịch-tài-liệu) · [Kiểm thử](#kiểm-thử)

## Tính năng

| Khu vực | Người dùng có thể làm gì? |
| --- | --- |
| Tài liệu | Tải lên, trích xuất văn bản, tải xuống và xóa PDF hoặc DOCX. Chuyển đổi PDF ↔ DOCX và dịch Việt ↔ Anh. |
| Lộ trình | Tạo lộ trình theo chương, đánh dấu nội dung đã học, theo dõi tiến độ và xuất PDF hoặc DOCX. |
| Trắc nghiệm | Tạo đề từ tài liệu, nộp bài, xem điểm, giải thích, trích dẫn và lịch sử làm bài. |
| Tiếng Anh | Luyện với 600 câu có sẵn hoặc tạo nhiều bài học từ tài liệu cá nhân. Tra cứu từ và ôn tập cách quãng. |
| Tài khoản | Quản lý hồ sơ cá nhân, đổi hoặc đặt lại mật khẩu qua email và đăng xuất mọi thiết bị. |

## Học tiếng Anh

### Học độc lập

Chọn một trong 12 chủ đề từ A1 đến B2. Mỗi chủ đề có 50 câu. Nút **Câu khác ngẫu nhiên** giữ nguyên chủ đề và tránh lặp ngay câu vừa học.

- **Nghe chép chính tả** dùng 1.200 tệp MP3 tạo sẵn bằng Kokoro TTS. Chọn giọng Heart hoặc Michael và điều chỉnh tốc độ nghe.
- **Chọn nghĩa đúng** cho phép luyện liên tục. Khi hết lượt từ, ứng dụng xáo lại bộ từ.
- **Điền từ còn thiếu** và **Sắp xếp câu** hỗ trợ luyện theo câu. Có thể kéo thả hoặc bấm từng từ để ghép câu theo gợi ý tiếng Việt.

### Từ tài liệu

1. Tải PDF hoặc DOCX lên mục **Tài liệu** và chờ trích xuất văn bản thành công.
2. Mở **Học tiếng Anh → Từ tài liệu**, chọn tài liệu và số bài muốn tạo, từ 1 đến 12 bài mỗi lần. Bấm **Tạo bài học bằng AI**.
3. Chọn một bài hoặc bấm **Tiếp tục học**. Mỗi bài có ba dạng luyện tập gồm chọn nghĩa, điền từ và sắp xếp câu.
4. Bấm **Ôn tập hôm nay** để xem các thẻ đến hạn. Khi tạo thêm bài, ứng dụng giữ lại bài cũ và lịch ôn.

Chọn **Đổi tài liệu** để chuyển giữa các tài liệu đã trích xuất. Bảng tổng quan hiển thị số bài, số từ và số thẻ đến hạn của tài liệu đang chọn. Khi trả lời đúng, tiến độ được lưu tự động.

Tiến độ mỗi bài là tỷ lệ bài tập đã trả lời đúng. Mỗi từ hoặc câu chỉ được tính một lần trong từng dạng bài. Tiến độ tài liệu là trung bình phần trăm của các bài nên có thể giảm khi thêm bài mới.

### Sổ tay

Tab **Sổ tay** tổng hợp từ vựng theo tài liệu đang chọn. Tìm theo từ tiếng Anh hoặc nghĩa tiếng Việt, lọc **Chỉ từ cần ôn** và xem thời điểm ôn tiếp theo. Mở **Ôn tập hôm nay** để xem nghĩa và tự đánh giá, giúp ứng dụng lên lịch ôn tiếp theo.

| Mức đánh giá | Chưa nhớ | Khó | Nhớ | Dễ |
| --- | --- | --- | --- | --- |
| Lần ôn đầu tiên | 10 phút | 1 ngày | 3 ngày | 7 ngày |

Các lần tiếp theo điều chỉnh theo mức ghi nhớ. Chọn **Chưa nhớ** để đưa thẻ về mốc 10 phút. Bài học, tiến độ và lịch ôn được lưu theo tài khoản và tài liệu. Xóa tài liệu cũng xóa bộ bài tiếng Anh gắn với tài liệu đó.

## Kiến trúc

```mermaid
flowchart TD
    U["Người học"] --> FE["React / TypeScript"]
    FE --> BE["Spring Boot"]
    BE --> DB[("PostgreSQL")]
    BE --> S3[("MinIO")]
    BE -->|"Dịch local"| NLLB["FastAPI / NLLB-200"]
    NLLB --> V[("Docker volume: translation_models")]
    BE -->|"Tạo bài, quiz, lộ trình hoặc dịch Gemini"| AI["Gemini API"]
    BE --> MAIL["SMTP / Mailpit khi chạy local"]
```

Frontend gọi API Spring Boot. Backend lưu dữ liệu ứng dụng trong PostgreSQL và tệp trong MinIO. Dịch tài liệu mặc định chạy qua NLLB-200 trong Docker. Gemini phục vụ tạo nội dung và có thể được chọn cho dịch tài liệu qua cấu hình.

| Thành phần | Công nghệ và vai trò |
| --- | --- |
| [Frontend](frontend/) | React 18, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query và Axios |
| [Backend](backend/) | Java 21, Spring Boot 3.3, Spring Security, JWT, Spring Data JPA, PDFBox và Apache POI |
| [Dịch cục bộ](translation-service/) | Python, FastAPI, CTranslate2 và NLLB-200 distilled 600M INT8 chạy trên CPU |
| [Hạ tầng](docker-compose.yml) | PostgreSQL 16 lưu dữ liệu ứng dụng, MinIO lưu tệp, Mailpit nhận email thử nghiệm |
| AI tạo nội dung | Gemini qua API tương thích OpenAI tạo lộ trình, trắc nghiệm và bài tiếng Anh từ tài liệu |

## Chạy trên máy cá nhân

Cần Git, Docker với Docker Compose, JDK 21 và Node.js 24 kèm npm. Dự án có sẵn Maven Wrapper. Các lệnh dưới đây dùng PowerShell. Trên macOS hoặc Linux, dùng `./mvnw` thay cho `.\mvnw.cmd`.

### 1. Cấu hình

```powershell
git clone https://github.com/Ericczz05/docupath.git
cd docupath
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Điền cấu hình vào tệp `.env` ở thư mục gốc theo [các biến mẫu](.env.example). Giữ tệp này ngoài Git.

| Biến | Cách thiết lập |
| --- | --- |
| `POSTGRES_PASSWORD`, `MINIO_ROOT_PASSWORD` | Thay giá trị mẫu bằng mật khẩu riêng. Mật khẩu MinIO cần ít nhất 8 ký tự. |
| `JWT_SECRET` | Dùng chuỗi bí mật ngẫu nhiên ít nhất 32 byte. |
| `TRANSLATION_PROVIDER` | Mặc định là `local`. Chọn `gemini` nếu muốn dịch qua API. |
| `AI_API_KEY`, `AI_MODEL`, `AI_API_URL` | Cấu hình dịch vụ AI để tạo nội dung từ tài liệu hoặc dịch qua Gemini. Học độc lập và dịch bằng NLLB không cần khóa API. |

### 2. Khởi động hạ tầng

```powershell
docker compose --profile local-mail up -d --build
docker compose ps
```

Docker Compose chạy các dịch vụ hạ tầng và dịch cục bộ. Chạy backend và frontend riêng ở hai cửa sổ terminal, mỗi cửa sổ bắt đầu từ thư mục gốc.

| Dịch vụ | Địa chỉ mặc định |
| --- | --- |
| PostgreSQL | `localhost:5432`, cơ sở dữ liệu `docupath` |
| MinIO | [Console](http://localhost:9001) · API tại `localhost:9000`, bucket `docupath-files` |
| Mailpit | [Hộp thư thử nghiệm](http://localhost:8025) để lấy liên kết đặt lại mật khẩu |
| NLLB | [Kiểm tra trạng thái](http://127.0.0.1:8091/health) khi dùng chế độ local |

Có thể bỏ `--profile local-mail` nếu không cần thử email. Khi dùng máy chủ thư khác, cấu hình SMTP theo [application.yml](backend/src/main/resources/application.yml).

### 3. Chạy backend

Chuyển Word sang PDF và kiểm thử chức năng này cần LibreOffice Writer. Thêm `soffice` vào PATH hoặc đặt biến môi trường hệ thống `LIBREOFFICE_PATH` trỏ đến tệp thực thi trước khi chạy backend.

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

API mặc định ở `http://localhost:8080/api`. Mở [Swagger UI](http://localhost:8080/swagger-ui.html) để xem endpoint, tham số và cấu trúc phản hồi.

### 4. Chạy frontend

```powershell
cd frontend
npm ci
npm run dev
```

Mở [DocuPath](http://localhost:5173), đăng ký tài khoản rồi chọn **Học tiếng Anh** để thử ngay với câu có sẵn. Nếu đổi cổng backend, đặt `VITE_API_BASE_URL` trong `frontend/.env.local` hoặc môi trường chạy Vite. Khi đổi địa chỉ frontend, cập nhật `CORS_ALLOWED_ORIGINS` và `FRONTEND_URL` của backend.

## Dịch tài liệu

Trong **Tài liệu → Dịch tài liệu giữ bố cục**, chọn chiều dịch và tệp. Ứng dụng cố giữ bảng, ảnh và bố cục gốc. Độ dài bản dịch có thể làm thay đổi cách xuống dòng. PDF chỉ chứa ảnh cần được nhận dạng chữ trước.

- **Local** tải khoảng 635 MB dữ liệu mô hình từ Hugging Face ở lần chạy đầu. Docker lưu model trong volume `translation_models`. Khi volume còn nguyên, các lần sau có thể dịch ngoại tuyến. Xem tiến độ bằng `docker compose logs -f translation`.
- **Gemini** gửi văn bản cần dịch đến dịch vụ AI đã cấu hình. Để chuyển chế độ, sửa `TRANSLATION_PROVIDER` trong `.env`, chạy `docker compose up -d translation` tại thư mục gốc rồi khởi động lại backend.

Chế độ local chỉ áp dụng cho dịch tệp. Tạo lộ trình, đề trắc nghiệm và bài tiếng Anh vẫn gửi trích đoạn tài liệu đến dịch vụ AI. Hãy cân nhắc nội dung trước khi dùng các chức năng này.

Tệp tải lên để học hoặc dịch tối đa 15 MB. Chức năng chuyển đổi nhanh PDF ↔ DOCX nhận tệp tối đa 500 MB. Dịch tệp giới hạn 150.000 ký tự văn bản cần xử lý.

Xem [hướng dẫn dịch cục bộ](translation-service/README.md) để biết chi tiết về bộ nhớ đệm và giấy phép phi thương mại CC BY-NC 4.0 của NLLB-200.

## CI và đóng gói

[GitHub Actions CI](.github/workflows/ci.yml) chạy khi push hoặc mở pull request vào `main`. Quy trình kiểm thử Spring Boot, chạy bài kiểm tra câu và build frontend, biên dịch Python, build image dịch và kiểm tra Docker Compose.

Sau khi CI thành công trên một lần push vào `main`, [quy trình đóng gói](.github/workflows/package.yml) tạo artifact Docker của dịch vụ dịch, lưu trong 7 ngày. Tải tệp `translation-image.tar` từ mục Actions và dùng `docker load -i translation-image.tar` để nhập image vào Docker.

Image không chứa model NLLB. Model được tải vào volume khi chạy dịch vụ lần đầu. Quy trình hiện tạo artifact tải xuống cho dịch vụ dịch và chưa triển khai ứng dụng lên máy chủ.

## Kiểm thử

Chạy từng nhóm lệnh từ thư mục gốc sau khi cài đặt các phụ thuộc.

**Backend** dùng H2 ở chế độ tương thích PostgreSQL. Lệnh thứ hai chạy thêm kiểm thử dịch PDF và DOCX bằng model thật khi NLLB đã sẵn sàng.

```powershell
cd backend
.\mvnw.cmd test
.\mvnw.cmd "-Dtest.nllb=true" test
```

**Frontend** kiểm tra dữ liệu câu, gợi ý tiếng Việt và thao tác sắp xếp từ. Bước build kiểm tra TypeScript trước khi đóng gói bằng Vite.

```powershell
cd frontend
node --test tests/sentenceQuestions.test.mjs
npm run build
```

Để dừng các dịch vụ Docker và giữ dữ liệu, chạy `docker compose --profile local-mail down` ở thư mục gốc. Tránh thêm `-v` nếu cần giữ dữ liệu PostgreSQL, tệp MinIO và model đã tải.
