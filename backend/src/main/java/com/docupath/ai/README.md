# Module AI — README triển khai & thay thế nhà cung cấp

Tài liệu này dành cho người hoặc AI agent tiếp theo được giao **đổi nhà cung cấp LLM, đổi model hoặc thay cách gọi AI** cho DocuPath. Mục tiêu là thay phần kết nối nhà cung cấp mà không làm thay đổi hành vi nghiệp vụ, dữ liệu đã lưu hay hợp đồng API với frontend.

> **Nguồn sự thật:** mã nguồn trong thư mục này và các service được liệt kê bên dưới. Nếu tài liệu và mã nguồn khác nhau, hãy làm theo mã nguồn, sau đó cập nhật lại tài liệu trong cùng commit. Tài liệu được đối chiếu với nhánh `main` tại commit `4cebae2`.

## 1. Phạm vi và các nguyên tắc bất biến

- Toàn bộ lời gọi AI nằm ở **backend** (Java 21, Spring Boot 3.3.10). Frontend chỉ gọi REST API của backend; không được đưa API key hoặc SDK nhà cung cấp xuống frontend.
- Có **ba luồng** đang dùng AI: sinh lộ trình học (`roadmap`), sinh bài kiểm tra (`quiz`, gồm trắc nghiệm và tự luận ngắn), và tạo bài đọc tiếng Anh (`english`). Không có dịch vụ AI nào khác trong repository.
- Module AI cung cấp văn bản JSON thô. **Backend chịu trách nhiệm parse, kiểm tra, chuẩn hóa, lưu DB và chấm điểm.** Không được tin tưởng đầu ra của model hoặc chuyển việc chấm điểm sang AI.
- Hợp đồng của `LlmClient`, cấu trúc JSON mà từng luồng yêu cầu, các DTO công khai và cấu trúc dữ liệu đã lưu là phần cần giữ ổn định. Đổi provider không đồng nghĩa với đổi các phần này.
- Khi sinh câu hỏi, **danh sách đoạn văn gửi cho AI và danh sách dùng để kiểm tra trích dẫn phải là cùng một danh sách**. `DocumentContext.containsQuote` là lớp bảo đảm câu hỏi có căn cứ trong tài liệu.
- Hiện tại không có retry tự động, streaming, cache phản hồi, tool calling hay vector database. Nếu bổ sung, phải giữ giới hạn thời gian và không làm hỏng các bất biến ở trên.

## 2. Bản đồ mã nguồn

| Vai trò | Tệp |
| :--- | :--- |
| Cổng giao tiếp duy nhất với LLM | [LlmClient.java](LlmClient.java) |
| Cài đặt mặc định cho API tương thích OpenAI | [OpenAiCompatibleLlmClient.java](OpenAiCompatibleLlmClient.java) |
| Bóc JSON an toàn khỏi phản hồi model | [AiJsonParser.java](AiJsonParser.java) |
| Prompt hệ thống và prompt người dùng | [AiPromptTemplates.java](AiPromptTemplates.java) |
| Chia đoạn, lấy mẫu tài liệu, tìm đoạn theo chương, kiểm tra trích dẫn | [DocumentContext.java](DocumentContext.java) |
| Cấu hình `app.ai.*` | [application.yml](../../../../resources/application.yml) |
| Biến môi trường mẫu | [.env.example](../../../../../../../.env.example) |
| Sinh lộ trình, kiểm tra và lưu kết quả AI | [RoadmapService.java](../roadmap/RoadmapService.java) |
| Sinh câu hỏi, kiểm tra từng câu, chấm điểm, lưu bài làm | [QuizService.java](../quiz/QuizService.java) |
| Tạo bài đọc tiếng Anh | [EnglishController.java](../english/EnglishController.java) |

Các controller (`RoadmapController`, `QuizController`, `EnglishController`) và frontend **không phụ thuộc trực tiếp vào nhà cung cấp AI**.

## 3. Hợp đồng của module AI

### 3.1. `LlmClient`

```java
public interface LlmClient {
    String completeJson(String systemPrompt, String userPrompt);
}
```

Đây là functional interface, được inject vào các service. Một implementation mới phải:

- Đồng bộ: nhận hai prompt và trả về **chuỗi nội dung cuối cùng của assistant** cho một lần gọi.
- Trả JSON thô (hoặc văn bản chứa JSON); không tự lưu DB, không gọi service nghiệp vụ, không trả về DTO đã parse.
- Nếu nhà cung cấp tách riêng phần suy luận nội bộ và nội dung trả lời, chỉ trả phần nội dung cuối cùng.
- Báo lỗi bằng `ApiException` với HTTP status phù hợp (xem bảng lỗi ở mục 5), không trả `null` hoặc chuỗi rỗng để lỗi lọt sang lớp nghiệp vụ.
- Không ghi API key, prompt chứa tài liệu hoặc nội dung tài liệu vào log.

Hiện chỉ có một bean `LlmClient` là `OpenAiCompatibleLlmClient` (`@Service`). Nếu thêm implementation thứ hai, phải bảo đảm Spring chỉ chọn đúng một bean tại mỗi thời điểm (xem mục 8).

### 3.2. `OpenAiCompatibleLlmClient` — implementation mặc định

Cấu hình được đọc qua các property sau:

| Property Spring | Biến môi trường | Giá trị mặc định trong `application.yml` |
| :--- | :--- | :--- |
| `app.ai.base-url` | `AI_API_URL` | `https://generativelanguage.googleapis.com/v1beta/openai` |
| `app.ai.api-key` | `AI_API_KEY` | rỗng |
| `app.ai.model` | `AI_MODEL` | `gemini-3.5-flash-lite` |

- Spring đọc biến môi trường, đồng thời import tùy chọn file `.env` / `../.env` (xem `spring.config.import`). `.env` bị ignore và **không được commit**; chỉ commit `.env.example` với giá trị giả.
- `normalizeBaseUrl` trim khoảng trắng và dấu `/` cuối; bỏ hậu tố `/chat/completions` nếu người dùng dán nguyên URL đầy đủ; nếu URL chỉ là `https://generativelanguage.googleapis.com` thì tự thêm `/v1beta/openai`.
- Request thực tế:

```http
POST {baseUrl}/chat/completions
Authorization: Bearer {AI_API_KEY}
Content-Type: application/json
Accept: application/json
```

```json
{
  "model": "<AI_MODEL>",
  "temperature": 0.3,
  "response_format": { "type": "json_object" },
  "messages": [
    { "role": "system", "content": "<systemPrompt>" },
    { "role": "user", "content": "<userPrompt>" }
  ]
}
```

- Kết nối timeout **10 giây**, đọc timeout **60 giây**, không retry.
- Đọc kết quả tại `choices[0].message.content`. Phản hồi không có `choices`, `choices` rỗng hoặc thiếu `message.content` bị coi là không hợp lệ (`502`).
- API key rỗng hoặc bắt đầu bằng `replace_with_` bị từ chối **tại thời điểm gọi** với `503`, không phải lúc khởi động ứng dụng.
- **Lưu ý tương thích:** client luôn gửi `response_format: {"type":"json_object"}` và dùng `Authorization: Bearer`. Nhà cung cấp mới phải hỗ trợ thực tế hai điểm này; nếu không, cần sửa trong implementation mới thay vì bỏ kiểm tra/parse JSON ở lớp nghiệp vụ.

### 3.3. `AiJsonParser`

- Bóc JSON khỏi văn bản thô: xử lý code fence bắt đầu bằng ```` ``` ````, sau đó lấy từ ký tự `{` đầu tiên đến ký tự `}` cuối cùng.
- Deserialize bằng Jackson vào record đích. Phản hồi rỗng, không tìm thấy object hoặc JSON lỗi cú pháp đều trả `502` với thông báo tiếng Việt.
- Parser **chỉ kiểm tra hình thức**. Ví dụ field bị thiếu thành `null`, sai số lượng đáp án, trích dẫn không có trong tài liệu… được các service kiểm tra ở mục 4. Không được thay các bước kiểm tra nghiệp vụ bằng việc chỉ dựa vào parser.
- Không dùng parser này cho định dạng khác JSON object (ví dụ mảng JSON thuần sẽ bị từ chối).

### 3.4. `DocumentContext` — chọn ngữ cảnh gửi cho AI

Đây là logic thuần Java, không gọi mạng. Provider mới **không cần biết** chi tiết chia đoạn, nhưng phải dùng lại kết quả của nó thay vì tự cắt ngắn tài liệu trong client.

- Tài liệu được chia thành các đoạn tối đa khoảng `3.000` ký tự (`CHUNK_SIZE`), ưu tiên cắt tại xuống dòng, sau đó tại khoảng trắng và tránh cắt đôi surrogate pair.
- `overview(text)`: lấy mẫu đều tối đa **9 đoạn**, luôn gồm đoạn đầu và đoạn cuối. Đây là ngữ cảnh của roadmap, quiz toàn tài liệu và bài đọc tiếng Anh. Với tài liệu dài, nội dung ở giữa có thể không được gửi.
- `forChapter(text, title, topics)`: dùng cho quiz theo một chương.
  1. Tìm heading dạng `Chương`/`Chuong`/`Chapter`/`Phần`/`Phan`/`Part` + số hoặc số La Mã, so khớp tiêu đề sau khi chuẩn hóa chữ thường, bỏ dấu tiếng Việt. Nếu khớp, lấy các đoạn trong phạm vi chương đó (tối đa 9 đoạn).
  2. Nếu không khớp heading, chấm điểm từng đoạn theo từ khóa của tiêu đề và `keyTopics`, chọn tối đa **4 đoạn** có điểm cao nhất rồi sắp xếp lại theo thứ tự tài liệu.
  3. Không tìm thấy đoạn phù hợp: trả danh sách rỗng; `QuizService` trả `422`.
- `containsQuote(passages, citation)`: chuẩn hóa Unicode NFC và gộp mọi khoảng trắng thành một khoảng trắng, sau đó kiểm tra `citation` là chuỗi con của **một** passage. Không bỏ qua khác biệt chữ hoa/thường hay dấu; trích dẫn phải gần như nguyên văn.
- Giới hạn hiện tại: roadmap dùng tối đa ~27.000 ký tự nguồn (9 × 3.000), quiz theo chương tối đa ~12.000 ký tự nguồn (4 × 3.000), chưa kể prompt và output. Chọn model phải đủ context; nếu giảm các hằng số này thì phải cân nhắc lại độ phủ và cập nhật kiểm thử/bài kiểm tra.

### 3.5. `AiPromptTemplates`

- Chứa prompt của roadmap và quiz (hai biến thể trắc nghiệm/tự luận). `EnglishController` hiện đặt prompt tiếng Anh trực tiếp trong controller, không dùng lớp này.
- Prompt yêu cầu model trả **một JSON object** đúng schema. Prompt lộ trình và trắc nghiệm yêu cầu tiếng Việt, trừ khi tài liệu nguồn thuần ngôn ngữ khác; prompt tự luận ngắn yêu cầu câu hỏi tiếng Việt. Các prompt được viết trung lập với nhà cung cấp; không chèn tên model/SDK vào đây.
- Các đoạn nguồn được ngăn cách bằng `\n\n[Next source passage]\n\n`. Prompt ghi rõ các đoạn có thể bỏ qua phần xen giữa và yêu cầu trích dẫn nguyên văn từ một đoạn nguồn.
- Khi đổi provider chỉ nên sửa prompt nếu provider mới thực sự cần (ví dụ không hỗ trợ JSON mode), và phải giữ nguyên các ràng buộc ngữ nghĩa, schema cùng các quy tắc trích dẫn. Nếu sửa prompt, cập nhật tài liệu này và kiểm thử lại các luồng bị ảnh hưởng.

## 4. Ba luồng nghiệp vụ và đầu ra AI

Tất cả endpoint dưới đây yêu cầu JWT (`Authorization: Bearer <token>`) và chỉ thao tác trên tài nguyên thuộc người dùng đang đăng nhập.

### 4.1. Sinh lộ trình học — `POST /api/roadmaps/generate`

**Request** (201 khi thành công):

```json
{
  "documentId": "<uuid>",
  "targetLevel": "INTERMEDIATE"
}
```

`targetLevel` không bắt buộc, tối đa 50 ký tự; rỗng thì dùng `INTERMEDIATE`. Tài liệu phải thuộc người dùng, có `status = EXTRACTED` và `extractedText` khác rỗng, nếu không trả `400`.

**Luồng:** `RoadmapService.generate` gọi `LlmClient.completeJson` **đúng một lần** với `roadmapSystemPrompt()` và `roadmapUserPrompt(tên tài liệu, targetLevel, extractedText)`. Prompt tự lấy mẫu bằng `DocumentContext.overview`. Parse vào `GeneratedRoadmapPayload`, sau đó chuẩn hóa và lưu.

**Schema AI phải trả** (các field đều có thể bị thiếu về mặt kỹ thuật; service sẽ fallback như dưới):

```json
{
  "title": "Tiêu đề ngắn gọn của lộ trình",
  "summary": "2-3 câu mô tả kết quả học viên đạt được",
  "totalEstimatedHours": 12.5,
  "modules": [
    {
      "orderIndex": 1,
      "title": "Tên chương/module",
      "description": "Mục tiêu và hướng dẫn học",
      "keyTopics": ["Chủ đề 1", "Chủ đề 2"],
      "estimatedHours": 2.5
    }
  ]
}
```

Prompt yêu cầu 3–10 module, mỗi module 2–6 chủ đề, thời lượng dương và sắp xếp theo tài liệu. **Backend chỉ bắt buộc `modules` khác rỗng**; không cưỡng chế số lượng module/chủ đề. Cụ thể:

- Thiếu `modules` hoặc mảng rỗng → `502`, không lưu gì.
- `title` rỗng → `"Lộ trình học: " + tên tài liệu gốc`; cắt tối đa 255 ký tự. `summary` null → chuỗi rỗng.
- `orderIndex` do AI trả **bị bỏ qua**; thứ tự các phần tử trong mảng `modules` quyết định thứ tự chương. Backend đánh số lại từ 1.
- Module không có tiêu đề → `"Chương N"`; tiêu đề cắt tối đa 255 ký tự; `description` null → rỗng; `keyTopics` null → mảng rỗng, bỏ phần tử null/rỗng, trim các chủ đề còn lại.
- `estimatedHours` null hoặc ≤ 0 → `1.5`; nếu dương thì làm tròn 1 chữ số thập phân. Tổng giờ của các module được cộng từ giá trị **sau chuẩn hóa**.
- `totalEstimatedHours` null hoặc ≤ 0 → dùng tổng giờ vừa cộng; nếu dương thì làm tròn 1 chữ số thập phân. Không kiểm tra tổng AI trả có khớp tổng các module hay không.

Kết quả được lưu vào `roadmaps` và `roadmap_modules` (`keyTopics` lưu dưới dạng chuỗi JSON trong cột TEXT), trả về `RoadmapDetailResponse` với `id`, tiến độ 0%, danh sách module… Các thao tác xem, tick hoàn thành, xuất PDF/DOCX và xóa **không gọi AI**; chúng đọc dữ liệu đã lưu.

### 4.2. Sinh bài kiểm tra — `POST /api/quizzes/generate`

**Request** (201 khi thành công):

```json
{
  "documentId": "<uuid>",
  "moduleId": "<uuid hoặc bỏ trống>",
  "numQuestions": 10,
  "shortAnswer": false
}
```

- `documentId` bắt buộc. Tài liệu phải thuộc người dùng, đã `EXTRACTED` và có văn bản.
- `numQuestions` không bắt buộc, mặc định `5`, chỉ chấp nhận `1..50`.
- `shortAnswer` mặc định `false` (trắc nghiệm). Khi `true`, sinh câu hỏi tự luận ngắn.
- `moduleId` không bắt buộc. Nếu có, module phải thuộc người dùng và phải thuộc đúng tài liệu đã chọn (nếu không `400`/`404`). Ngữ cảnh khi đó là tiêu đề module + `keyTopics`, các đoạn lấy bằng `DocumentContext.forChapter(...)`; không tìm được đoạn phù hợp → `422`.

**Trắc nghiệm — schema AI (`shortAnswer = false`):**

```json
{
  "title": "Tiêu đề bài kiểm tra",
  "questions": [
    {
      "question": "Nội dung câu hỏi",
      "options": ["Đáp án A", "Đáp án B", "Đáp án C", "Đáp án D"],
      "correctIndex": 0,
      "explanation": "Vì sao đáp án đúng",
      "citation": "Trích dẫn nguyên văn từ đúng một đoạn nguồn"
    }
  ]
}
```

Prompt yêu cầu: đúng 4 phương án phân biệt, `correctIndex` trong `0..3`, không nhúng nhãn `A.` vào nội dung phương án, lời giải thích và trích dẫn lấy trực tiếp từ tài liệu, trích dẫn không thêm dấu ngoặc kép/dấu ba chấm/tham chiếu mục, nội dung tiếng Việt trừ khi nguồn thuần ngôn ngữ khác.

**Tự luận ngắn — schema AI (`shortAnswer = true`):**

```json
{
  "title": "Tiêu đề bài kiểm tra",
  "questions": [
    {
      "question": "Câu hỏi có đáp án ngắn, rõ ràng",
      "acceptedAnswers": ["Đáp án chuẩn", "Biến thể tương đương"],
      "explanation": "Vì sao đáp án đúng",
      "citation": "Trích dẫn nguyên văn từ đúng một đoạn nguồn"
    }
  ]
}
```

Prompt yêu cầu câu trả lời ngắn, không mơ hồ; nên có các cách viết tương đương trong `acceptedAnswers` và đặt đáp án chuẩn đầu tiên; không đưa lựa chọn hoặc lộ đáp án trong câu hỏi; trích dẫn nguyên văn từ một đoạn nguồn. Không có `options` hay `correctIndex` cho câu tự luận.

**Sinh theo lô:**

- Mỗi lần gọi AI chỉ yêu cầu tối đa 10 câu. Với `N` câu cần, `maxCalls = ceil(N / 10) + 1` (ví dụ 50 câu → tối đa 6 lần gọi); mỗi lô xin `min(10, số câu còn thiếu)`.
- Các lần sau dùng cùng ngữ cảnh; nếu đã có câu được chấp nhận, prompt được nối thêm danh sách câu đó với yêu cầu không lặp lại.
- `title` lấy từ phản hồi đầu tiên có tiêu đề khác null; nếu cuối cùng vẫn rỗng/null thì fallback `"Trắc nghiệm: "` hoặc `"Tự luận: "` + tên chương (nếu có) hoặc tên tài liệu. Tiêu đề cắt tối đa 255 ký tự.
- Phản hồi từng lô được parse rồi lọc từng câu. Câu không hợp lệ **bị bỏ qua**, không làm hỏng cả lô; các lô sau có thể sinh bù. Nếu sau `maxCalls` vẫn không đủ `N` câu hợp lệ → `502` (thông báo AI không tạo đủ câu hỏi hợp lệ) và **không lưu quiz** vì quiz chỉ được lưu sau vòng lặp, khi đã đủ câu.
- Không có retry cho một lần gọi lỗi; vòng lặp tối đa `maxCalls` là cơ chế sinh bù ở mức nghiệp vụ.

**Điều kiện một câu được chấp nhận:**

- Với mọi câu: `question` khác rỗng sau khi trim; không trùng câu hỏi đã nhận (so sánh `equalsIgnoreCase` trên chuỗi đã trim); `citation` không rỗng và `DocumentContext.containsQuote(passages, citation)` phải đúng. Thiếu hoặc trích dẫn bịa/không nằm trong passage nguồn → loại câu.
- Trắc nghiệm: `options` phải có đúng 4 phần tử, tất cả khác rỗng; sau trim, 4 phương án phải phân biệt không phân biệt hoa/thường; `correctIndex` khác null và nằm trong `0..3`. Thiếu/sai bất kỳ điều kiện nào → loại câu. `explanation` null được đổi thành rỗng; `citation` được trim.
- Tự luận: `acceptedAnswers` phải khác null; lọc bỏ null/rỗng và giá trị có độ dài ban đầu > 500 ký tự, sau đó `strip()` và loại trùng (so sánh phân biệt hoa/thường ở bước lưu). Nếu danh sách còn rỗng → loại câu. Câu tự luận được lưu với `options = []`, `correctIndex = -1`, `acceptedAnswers` là danh sách đã lọc; `explanation` null → rỗng. `QuizQuestion.written()` được suy ra từ `acceptedAnswers` khác rỗng.

**Dữ liệu trả về khi sinh / lấy quiz:** `QuizDetailResponse.questions` chỉ gồm `index`, `question`, `options`; **không lộ** `correctIndex`, `explanation`, `citation`, `acceptedAnswers`. Không thay đổi điều này khi đổi provider. Các field này chỉ xuất hiện trong kết quả sau khi nộp bài hoặc trong file xuất có đáp án.

**Chấm điểm hoàn toàn bằng code, không gọi AI:**

- `POST /api/quizzes/{id}/submit` nhận `answers` là map khóa `index` (JSON key dạng chuỗi `"0"`, `"1"`…) → câu trả lời. Không có câu trả lời nào thì câu đó sai.
- Trắc nghiệm: so sánh **chính xác** chuỗi câu trả lời với `Integer.toString(correctIndex)`; không chấp nhận chữ cái phương án thay cho chỉ số.
- Tự luận: chuẩn hóa NFC, `strip()`, gộp khoảng trắng; so sánh không phân biệt hoa/thường với một trong các `acceptedAnswers`. Không chấm mờ/ngữ nghĩa.
- Điểm = số câu đúng; phần trăm = `round(score * 100.0 / total)`, total ≤ 0 thì 0. Lịch sử làm bài lưu `QuizAttempt`; xem lại lịch sử, xuất đề/đáp án đều không gọi AI.

### 4.3. Tạo bài đọc tiếng Anh — `POST /api/english/documents/{id}`

- Endpoint xác thực, lấy tài liệu thuộc người dùng. Văn bản rỗng → `400`.
- Gọi `LlmClient.completeJson` **đúng một lần** với system prompt viết trực tiếp trong controller và user prompt là `String.join("\n\n", DocumentContext.overview(extractedText))`. Prompt yêu cầu đoạn tiếng Anh 60–100 từ dựa trên nguồn, bản dịch tiếng Việt và 8 từ/cụm từ tiếng Anh khác nhau kèm nghĩa tiếng Việt khác nhau; nguồn chỉ được coi là dữ liệu.
- Schema AI phải trả:

```json
{
  "english": "Đoạn văn tiếng Anh",
  "vietnamese": "Bản dịch tiếng Việt",
  "words": [
    { "term": "ticket", "meaning": "vé" }
  ]
}
```

- Validate: `english`, `vietnamese` phải khác rỗng; `words` khác null. Với từng từ, bỏ qua từ null hoặc `term`/`meaning` rỗng; `term` sau trim, chuyển chữ thường phải là chuỗi con của `english` chữ thường; `term` và `meaning` (chữ thường) phải chưa xuất hiện. Giữ nguyên chữ hoa/thường gốc của từ hợp lệ. Không yêu cầu đúng 8 từ; chỉ cần ≥ 4 từ hợp lệ, nếu ít hơn → `502` `"AI chưa tạo đủ bài đọc và 4 từ riêng biệt. Hãy thử lại."`.
- Kết quả trả về trực tiếp cho client (HTTP 200), **không lưu DB**.

## 5. Hợp đồng lỗi

| Tình huống | Nơi phát hiện | HTTP |
| :--- | :--- | :--- |
| `AI_API_KEY` rỗng hoặc còn placeholder `replace_with_…` | `OpenAiCompatibleLlmClient` | `503` |
| Nhà cung cấp trả HTTP non-2xx | `OpenAiCompatibleLlmClient` | `502` (log mã lỗi và body phản hồi) |
| Không kết nối được / quá thời gian kết nối hoặc đọc | `OpenAiCompatibleLlmClient` | `504` |
| Phản hồi thiếu `choices` / `choices[0].message.content` | `OpenAiCompatibleLlmClient` | `502` |
| Phản hồi rỗng, không có JSON object, JSON sai cú pháp | `AiJsonParser` | `502` |
| Lộ trình không có module; quiz không đủ câu hợp lệ sau tối đa số lần gọi; bài tiếng Anh không đủ từ | Service tương ứng | `502` |
| Không tìm thấy đoạn tài liệu phù hợp với module quiz | `QuizService` | `422` |
| Tài liệu không thuộc người dùng / module không thuộc người dùng | Service | `404` |
| Tài liệu chưa `EXTRACTED`/chưa có văn bản; module không thuộc tài liệu; request sai validation | Service/Controller | `400` |

Mọi lỗi được `GlobalExceptionHandler` trả về body `ApiError {timestamp, status, error, message, path}`. Provider mới phải tiếp tục ném `ApiException` với các status tương đương; không để lộ stack trace, API key hay chi tiết nội bộ nhà cung cấp ra thông báo cho người dùng.

> `RoadmapService.generate` và `QuizService.generate` đang `@Transactional` và gọi AI bên trong transaction. Cân nhắc khi thêm retry/async hoặc thay đổi timeout: có thể giữ kết nối DB lâu, đặc biệt quiz 50 câu gọi tuần tự tối đa 6 lần.

## 6. Dữ liệu đã lưu và tương thích ngược

- **Roadmap:** entity `Roadmap` (`roadmaps`) và `RoadmapModule` (`roadmap_modules`). `keyTopics` được serialize thành JSON vào cột TEXT; `estimatedHours`/`totalEstimatedHours` là số thực; `orderIndex`, `completed` được backend gán/quản lý. Đổi provider không được làm đổi tên field, kiểu dữ liệu hay ý nghĩa các cột này.
- **Quiz:** entity `Quiz` lưu toàn bộ `List<QuizQuestion>` vào cột JSON `quizzes.questions_json`. Mỗi phần tử có dạng:

```json
{
  "index": 0,
  "question": "...",
  "options": ["...", "...", "...", "..."],
  "correctIndex": 0,
  "explanation": "...",
  "citation": "...",
  "acceptedAnswers": null
}
```

Với câu tự luận, `options` là `[]`, `correctIndex` là `-1`, `acceptedAnswers` là mảng không rỗng. `index` do backend gán tuần tự từ 0 theo thứ tự câu được chấp nhận; đây cũng là khóa trong `SubmitQuizRequest.answers`. Các `QuizAttempt` đã lưu tham chiếu tới quiz và chứa đáp án người dùng đã nhập.

- **Bài đọc tiếng Anh:** không lưu phía server.
- Chỉ thay adapter/provider thì **không cần migration DB**. Nếu buộc phải đổi cấu trúc `QuizQuestion`, DTO công khai hoặc field lưu trữ, phải có kế hoạch đọc tương thích dữ liệu cũ (Migration/backfill hoặc xử lý cả hai định dạng) và kiểm thử với dữ liệu cũ; không tự ý đổi tên field.
- Không đưa thông tin nội bộ của provider (tên model, raw response, token usage…) vào DTO công khai hoặc cột DB nếu chưa có yêu cầu và thiết kế rõ ràng.

## 7. Khi nào chỉ cần đổi cấu hình?

Nếu vẫn dùng **cùng giao thức tương thích OpenAI** như implementation mặc định:

- cùng kiểu xác thực `Authorization: Bearer <key>`;
- cùng endpoint `POST {baseUrl}/chat/completions`;
- nhận `messages` system/user và `response_format: {"type":"json_object"}`;
- model đủ context cho prompt (ước lượng phần nguồn tối đa ~27.000 ký tự + hướng dẫn + JSON đầu ra);
- chất lượng tiếng Việt, khả năng tuân thủ JSON và trích dẫn nguyên văn đạt yêu cầu;

thì chỉ cần đổi `AI_API_URL`, `AI_API_KEY`, `AI_MODEL` trong `.env`/môi trường triển khai (hoặc đổi default trong `application.yml` nếu muốn đổi mặc định cho mọi môi trường). `AI_API_URL` có thể là base URL (ví dụ `https://api.openai.com/v1`) hoặc URL đầy đủ kết thúc bằng `/chat/completions`. Không cần sửa `RoadmapService`, `QuizService`, `EnglishController` hay frontend.

Nếu provider mới khác authentication, request/response, không hỗ trợ JSON mode, hoặc cần SDK riêng → làm theo mục 8. Không cố nhồi nhà cung cấp không tương thích vào `OpenAiCompatibleLlmClient` bằng các nhánh `if` rải rác; hãy tạo adapter riêng.

## 8. Quy trình đổi sang provider khác

### Bước 1 — Chọn cách chọn implementation

Hiện `OpenAiCompatibleLlmClient` là `@Service` duy nhất. Khi thêm adapter mới, **không được để hai bean `LlmClient` cùng active** (Spring sẽ báo lỗi inject không duy nhất).

Cách khuyến nghị nếu muốn giữ khả năng quay lại provider cũ: thêm property chọn provider (ví dụ `app.ai.provider` → env `AI_PROVIDER`, mặc định `openai-compatible`), rồi đặt điều kiện bean cho cả hai implementation:

```java
// OpenAiCompatibleLlmClient
@Service
@ConditionalOnProperty(name = "app.ai.provider", havingValue = "openai-compatible", matchIfMissing = true)
public class OpenAiCompatibleLlmClient implements LlmClient { /* giữ nguyên */ }

// Adapter mới, ví dụ trong package com.docupath.ai
@Service
@ConditionalOnProperty(name = "app.ai.provider", havingValue = "ten-provider")
public class TenProviderLlmClient implements LlmClient { /* ... */ }
```

Thêm `app.ai.provider: ${AI_PROVIDER:openai-compatible}` vào `application.yml`; nếu adapter mới cần biến cấu hình riêng (endpoint, key, model, project id, region…), thêm property tương ứng vào `application.yml` và placeholder vào `.env.example`, đồng thời cập nhật tài liệu README gốc. Không đưa giá trị bí mật thật vào repository.

### Bước 2 — Viết adapter mới

- Cài `LlmClient.completeJson(systemPrompt, userPrompt)` đúng hợp đồng ở mục 3.1. Chỉ adapter này được biết SDK/API của provider.
- Đọc key từ cấu hình server. Không hardcode, không đưa xuống frontend, không ghi log. Không gọi mạng trong constructor/khởi động nếu không cần; kiểm tra key rỗng giống client hiện tại để trả lỗi rõ ràng.
- Gửi đủ hai prompt, giữ thời gian chờ hữu hạn (hiện tại 10s kết nối/60s đọc) và xử lý lỗi theo bảng mục 5. Nếu SDK ném exception riêng, bắt và chuyển thành `ApiException` thích hợp; không nuốt lỗi rồi trả chuỗi rỗng.
- Yêu cầu JSON object theo đúng schema của từng luồng. Nếu provider tách phần suy luận khỏi câu trả lời, chỉ lấy nội dung cuối; nếu output bị cắt do giới hạn token, tăng giới hạn output hoặc xử lý lỗi rõ ràng thay vì trả JSON dở dang được coi là thành công.
- Không tự cắt ngắn/thay đổi nội dung `systemPrompt`/`userPrompt` theo cách làm mất đoạn nguồn hoặc quy tắc trích dẫn. Nếu provider không nhận role system riêng, hãy ghép prompt ở adapter nhưng giữ nguyên nội dung và thứ tự ngữ cảnh.
- Nếu provider không có JSON mode: vẫn có thể dựa vào hướng dẫn “chỉ trả JSON” + `AiJsonParser`, nhưng phải kiểm thử và cân nhắc retry có giới hạn khi JSON lỗi. Không nới lỏng việc kiểm tra trích dẫn hay bỏ qua câu sai để “cho qua” model yếu.
- Temperature/seed/thinking level… là chi tiết của adapter; mặc định hiện tại `temperature = 0.3`. Nếu đổi, ghi lại và chạy lại các kiểm thử chất lượng đầu ra.

### Bước 3 — Giữ nguyên lớp nghiệp vụ

Không sửa `RoadmapService`, `QuizService`, `EnglishController`, DTO, entity, database schema cho một thay đổi chỉ liên quan provider. Chúng phụ thuộc `LlmClient`, `AiJsonParser`, `DocumentContext`, `AiPromptTemplates` và các kiểm tra nội bộ — hãy giữ các bất biến ở mục 1 và 4. Nếu bắt buộc sửa (ví dụ provider mới cần metadata bổ sung), thay đổi phải tương thích ngược và có kiểm thử bổ sung.

### Bước 4 — Kiểm thử

1. **Kiểm thử adapter mới** (thêm test cạnh adapter): URL/header/body đúng; trả nội dung từ phản hồi thành công; key thiếu → `503`; HTTP non-2xx → `502`; lỗi mạng/timeout → `504`; phản hồi thiếu trường → `502`; không làm lộ key trong message/log. Có thể dùng `MockRestServiceServer`, MockWebServer hoặc inject `RestClient` để test mà không cần gọi mạng thật.
2. **Chạy bộ kiểm thử backend** — các test hiện có mock `LlmClient` bằng `@MockBean` hoặc lambda, nên chúng bảo vệ hợp đồng nghiệp vụ, không kiểm tra provider thật. Tối thiểu chạy các test liên quan (mỗi khối lệnh bên dưới chạy từ thư mục gốc repository):

```powershell
cd backend
.\mvnw.cmd "-Dtest=AiJsonParserTest,DocumentContextTest,RoadmapControllerTest,QuizControllerTest,EnglishControllerTest" test
.\mvnw.cmd test
```

   `RoadmapControllerTest` kiểm tra sinh lộ trình, quyền sở hữu, tick tiến độ, xuất PDF/DOCX, xóa. `QuizControllerTest` kiểm tra trắc nghiệm/tự luận, chấm điểm, lịch sử, xuất file, sinh đủ 50 câu theo lô, loại câu thiếu đáp án, trích dẫn ngoài chương bị loại và sinh bù, không lưu quiz dở dang. `EnglishControllerTest` kiểm tra lọc từ và chống trùng nghĩa. `AiJsonParserTest`/`DocumentContextTest` kiểm tra bóc JSON, chuẩn hóa base URL, lấy mẫu đoạn và trích dẫn. Bộ test chuyển đổi tài liệu có thể cần LibreOffice (xem README gốc).
3. **Build frontend** vì DTO/response phải không đổi:

```powershell
cd frontend
npm run build
```

4. **Smoke test với provider thật** (không chạy tự động, cần API key và quota): cấu hình key qua `.env`, khởi động backend/frontend, thử lần lượt:
   - upload một PDF hoặc DOCX có nội dung tiếng Việt (không dùng tài liệu nhạy cảm khi thử provider ngoài);
   - tạo lộ trình, kiểm tra đủ chương/tiến độ, tick một chương, xuất PDF & DOCX;
   - tạo quiz trắc nghiệm ≥ 2 câu và 50 câu nếu cần kiểm tra lô, nộp bài, xem lịch sử, xuất có/không đáp án; xác nhận `correctIndex/citation/explanation` không xuất hiện trong response tạo quiz;
   - tạo quiz tự luận ngắn, nộp biến thể đáp án và kiểm tra chấm đúng/sai;
   - tạo quiz theo một `moduleId` của lộ trình vừa sinh;
   - gọi tạo bài đọc tiếng Anh cho tài liệu có nội dung tiếng Anh, kiểm tra ≥ 4 từ và nghĩa khác nhau;
   - thử cấu hình key sai/rỗng để xác nhận thông báo lỗi thân thiện, không lộ key.
5. **Cập nhật tài liệu:** nếu thêm biến môi trường, provider hoặc thay đổi hợp đồng, cập nhật file này, `README.md` gốc (mục cấu hình AI) và `.env.example` trong cùng thay đổi.

### Bước 5 — Triển khai và quay lui

- Giữ adapter cũ còn hoạt động cho tới khi adapter mới vượt qua kiểm thử. Khi dùng cơ chế `app.ai.provider`, có thể quay lui bằng cách đổi biến môi trường về `openai-compatible` (và cấu hình key/model cũ), không cần sửa code hay rollback DB.
- Đổi provider thay đổi nơi nhận trích đoạn tài liệu của người dùng. Trước khi dùng provider ngoài, xác nhận chính sách dữ liệu/quyền riêng tư phù hợp; không gửi dữ liệu nhạy cảm trong smoke test.
- Sau khi triển khai, theo dõi tỷ lệ `502`/`504` (provider lỗi, JSON hỏng, không đủ câu) và độ trễ. Model mới có thể chậm/quota khác, đặc biệt với quiz 50 câu gọi tuần tự nhiều lô.

## 9. Checklist chấp nhận trước khi merge/đổi provider

- [ ] Có đúng một bean `LlmClient` active; app khởi động được, không inject nhầm.
- [ ] Không có API key bí mật, `.env` hay dữ liệu tài liệu thật trong commit/log.
- [ ] Adapter mới trả đúng chuỗi nội dung assistant và xử lý lỗi theo bảng HTTP; có test cho các nhánh lỗi chính.
- [ ] Không sửa schema/DTO/tên field đã lưu; roadmap cũ, quiz cũ và lịch sử làm bài vẫn đọc được.
- [ ] Roadmap vẫn lưu đúng module, keyTopics, thời lượng, tiến độ; không phụ thuộc `orderIndex` AI trả.
- [ ] Quiz trắc nghiệm: đủ 4 phương án phân biệt, `correctIndex` hợp lệ, citation khớp passage; câu sai bị loại và sinh bù đúng tối đa số lần; không lưu quiz thiếu câu.
- [ ] Quiz tự luận vẫn ẩn đáp án khi sinh, chấp nhận biến thể và chấm không phân biệt hoa/thường/khoảng trắng; không chuyển chấm điểm sang AI.
- [ ] English vẫn lọc từ có trong bài, phân biệt nghĩa và yêu cầu tối thiểu 4 từ.
- [ ] Test liên quan pass, build frontend pass, smoke test provider thật đã thực hiện và ghi lại nếu chưa chạy được vì thiếu key/quota.
- [ ] Cấu hình và tài liệu (README này, README gốc, `.env.example`) được cập nhật; commit thông điệp rõ ràng, không gom thay đổi ngoài phạm vi.

## 10. Những điều không được làm

- Không gọi API provider trực tiếp từ controller/service nghiệp vụ hoặc frontend; luôn đi qua `LlmClient`.
- Không hardcode API key/model endpoint bí mật, không commit `.env`, không log key.
- Không bỏ `DocumentContext.containsQuote` hay nới lỏng điều kiện câu hỏi để model yếu hơn “đỡ bị loại”.
- Không trả quiz dở dang/thiếu câu như thành công; không trả `correctIndex`, `acceptedAnswers`, `citation` trong response tạo quiz.
- Không đổi kiểu dữ liệu/cột JSON đã lưu mà không có phương án tương thích ngược.
- Không phụ thuộc vào việc model luôn tuân thủ prompt: mọi ràng buộc quan trọng vẫn phải được backend kiểm tra.

## 11. Giới hạn đã biết của thiết kế hiện tại

- Không gửi toàn bộ tài liệu dài cho AI; roadmap/quiz toàn tài liệu/bài tiếng Anh dùng mẫu tối đa 9 đoạn, quiz theo chương tối đa 4 đoạn. Chất lượng phụ thuộc việc model có đủ thông tin trong các đoạn mẫu; đây là chủ ý giới hạn context.
- Tìm chương bằng heading là so khớp chuỗi chuẩn hóa; nếu không khớp sẽ rơi về tìm theo từ khóa, có thể không tìm thấy nội dung hoặc lấy thiếu đoạn. Trả `422` là hành vi đúng hiện tại, không phải lỗi provider.
- Trích dẫn phải gần nguyên văn (chỉ chuẩn hóa NFC và khoảng trắng). Provider hay diễn giải lại lời văn sẽ làm câu bị loại; sửa bằng cách chọn/viết prompt phù hợp, không nới kiểm tra.
- Không kiểm tra số module/chủ đề theo đúng con số prompt yêu cầu; không bảo đảm `totalEstimatedHours` của AI bằng tổng các module (backend chỉ fallback khi tổng AI không dương).
- Không có retry, fallback nhiều provider, streaming, cache, theo dõi token/chi phí hay chấm điểm ngữ nghĩa. Request sinh quiz có thể gọi provider tuần tự nhiều lần, nên độ trễ và lỗi một lô ảnh hưởng toàn request.
- Nội dung trích xuất từ tài liệu được gửi cho nhà cung cấp AI. Prompt có yêu cầu coi nguồn là dữ liệu nhưng backend không thực hiện lọc prompt injection chuyên sâu; trích dẫn được kiểm tra lại là lớp bảo vệ chính. Cân nhắc kỹ khi đổi provider hoặc xử lý tài liệu không tin cậy.
- `OpenAiCompatibleLlmClient` log body phản hồi khi provider trả HTTP lỗi để chẩn đoán. Khi viết adapter mới, tránh log prompt, tài liệu, API key hoặc header xác thực; chỉ log thông tin lỗi cần thiết.
