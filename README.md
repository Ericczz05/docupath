# DocuPath

Nền tảng web học tập tích hợp AI cho phép tải lên tài liệu học tập (**PDF**, **Word `.docx`**), tự động sinh **Lộ trình học tập (Learning Roadmap)** theo chương, tạo **Bài thi trắc nghiệm (Quiz)** kèm giải thích & trích dẫn từ tài liệu, và **Chuyển đổi / Xuất định dạng PDF ↔ Word**.

## Tech Stack

- **Hạ tầng local (`docker-compose.yml`):** PostgreSQL 16 + MinIO-compatible S3 (`pgsty/silo` + `pgsty/mc` tự tạo bucket `docupath-files`).
- **Backend (`backend/`):** Java 21, Spring Boot 3.3.10 (Maven Wrapper), Spring Web (`RestClient`), Spring Data JPA, Spring Security (JWT Stateless), Validation, Lombok, MinIO SDK, Apache PDFBox 3, Apache POI 5, Springdoc OpenAPI/Swagger.
- **Frontend (`frontend/`):** React 18, TypeScript (`strict`), Vite, Tailwind CSS v3, React Router v6, Axios, TanStack Query, Lucide React.

## Cấu trúc dự án

```text
docupath/
├── docker-compose.yml       # PostgreSQL 16 + S3/MinIO + init bucket
├── .env.example             # Mẫu biến môi trường (không commit .env)
├── backend/
│   └── src/main/java/com/docupath/
│       ├── auth/            # Register, Login, /me, JWT Filter, SecurityFilterChain
│       ├── document/        # Upload/List/Download/Delete MinIO, validate & trích xuất PDF/DOCX
│       ├── converter/       # Chuyển đổi PDF <-> DOCX & xuất PDF/DOCX hỗ trợ Unicode tiếng Việt
│       ├── ai/              # RestClient gọi Gemini / OpenAI-compatible API & parse JSON an toàn
│       ├── roadmap/         # Sinh lộ trình, danh sách/chi tiết, tick tiến độ %, xuất PDF/DOCX
│       ├── quiz/            # Sinh trắc nghiệm, chấm điểm, lịch sử làm bài, xuất PDF/DOCX
│       └── common/          # GlobalExceptionHandler, CORS, MinIO, OpenAPI/Swagger
└── frontend/
    └── src/
        ├── components/      # AppLayout (Sidebar trái responsive + vùng làm việc)
        ├── features/        # auth, documents, roadmaps, quizzes
        ├── lib/             # Axios JWT interceptor, download/format helpers
        └── pages/           # /login, /register, /documents, /roadmaps/:id, /quizzes/:id
```

## Thiết lập & Chạy local

### 1. Cấu hình biến môi trường

```powershell
Copy-Item .env.example .env
```

Cập nhật các giá trị trong `.env`:
- `POSTGRES_PASSWORD`, `MINIO_ROOT_PASSWORD` (≥ 8 ký tự), `JWT_SECRET` (≥ 32 ký tự).
- `AI_API_KEY`: API key Gemini (mặc định dùng endpoint OpenAI-compatible `https://generativelanguage.googleapis.com/v1beta/openai` với `AI_MODEL=gemini-3.5-flash-lite`) hoặc bất kỳ OpenAI-compatible API nào.

### 2. Khởi chạy PostgreSQL & MinIO (Kiri / Docker)

```powershell
docker compose up -d
```

- PostgreSQL: `localhost:5432` (database `docupath`)
- MinIO S3 API: `http://localhost:9000` | Console: `http://localhost:9001` (bucket `docupath-files`)

### 3. Chạy Backend (Spring Boot)

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

- API Base URL: `http://localhost:8080/api`
- Swagger UI: `http://localhost:8080/swagger-ui.html`

### 4. Chạy Frontend (React + Vite)

```powershell
cd frontend
npm install
npm run dev
```

- Web App: `http://localhost:5173`

## Kiểm thử

```powershell
# Backend unit & integration tests (H2 chế độ PostgreSQL)
cd backend
.\mvnw.cmd test

# Frontend TypeScript check & production build
cd frontend
npm run build
```

## API Chính

| Nhóm | Endpoint | Mô tả |
| :--- | :--- | :--- |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` | Đăng ký, đăng nhập JWT & lấy thông tin người dùng |
| **Documents** | `POST /api/documents/upload`, `GET /api/documents`, `GET /api/documents/{id}/download`, `DELETE /api/documents/{id}` | Quản lý tài liệu PDF/DOCX (≤ 15MB, kiểm tra đuôi/MIME/magic bytes) |
| **Converter** | `POST /api/converter/pdf-to-docx`, `POST /api/converter/docx-to-pdf` | Chuyển đổi PDF ↔ DOCX (nhận file upload hoặc `documentId`) |
| **Roadmap** | `POST /api/roadmaps/generate`, `GET /api/roadmaps`, `GET /api/roadmaps/{id}`, `PATCH /api/roadmaps/modules/{moduleId}/toggle`, `GET /api/roadmaps/{id}/export?format=pdf\|docx` | Sinh lộ trình học AI, tick hoàn thành chương & tính `%` tiến độ |
| **Quiz** | `POST /api/quizzes/generate`, `GET /api/quizzes`, `GET /api/quizzes/{id}`, `POST /api/quizzes/{id}/submit`, `GET /api/quizzes/{id}/export?format=pdf\|docx` | Sinh trắc nghiệm, chấm điểm có giải thích + trích dẫn, xuất PDF/DOCX |
