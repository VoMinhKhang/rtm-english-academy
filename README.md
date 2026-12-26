# RTM ENGLISH ACADEMY

**Listen. Speak. Practice. Improve.** Gia sư tiếng Anh AI cho người Việt làm RTM, Sales, Distribution và Sales Operations.

Ngôn ngữ hướng dẫn là tiếng Việt, ngôn ngữ thực hành là tiếng Anh.

---

## 1. Chạy ứng dụng (không cần cài thêm phần mềm)

1. Mở thư mục `RTM_English_Academy`, nhấp đúp **`start.bat`**.
   - Lần đầu, file `.env` được tạo tự động từ `.env.example`.
   - Server PowerShell khởi động, trình duyệt tự mở `http://localhost:8787`.
2. Dùng **Chrome hoặc Microsoft Edge**. Khi app hỏi quyền **Microphone**, chọn *Cho phép*.
3. Dừng server: đóng cửa sổ đen hoặc nhấn `Ctrl+C`.

Đổi cổng (nếu 8787 bị chiếm):

```powershell
powershell -ExecutionPolicy Bypass -File server.ps1 -Port 8790
```

> Phải mở app qua `http://localhost:...`. Mở trực tiếp file `index.html` thì microphone và API không hoạt động.

---

## 1b. Học trên điện thoại (bản online)

Link: **https://vominhkhang.github.io/rtm-english-academy/** (mở bằng Chrome trên Android hoặc Safari trên iPhone).

Lần đầu mở:
1. Vào **Settings**.
2. Dán **Gemini API key** vào ô tương ứng (lấy tại https://aistudio.google.com/apikey).
   - Key chỉ lưu trên điện thoại đó và chỉ gửi tới Google.
   - Không dùng trên máy dùng chung.
3. Cho phép quyền **Microphone** khi trình duyệt hỏi.

Bản online khác bản trên máy tính:
- **AI đọc và nhận diện giọng nói**: dùng tính năng có sẵn của trình duyệt.
- **Ghi âm**: trên điện thoại, app chỉ nhận diện giọng nói, không lưu file ghi âm để nghe lại.
- **Tiến độ học**: lưu riêng trên từng thiết bị, không đồng bộ với máy tính.
- **Chấm điểm phát âm**: không có trên bản online, vì cần server để giữ key Azure.

## 2a. Dùng MIỄN PHÍ (khuyên dùng)

| Chức năng | Cách miễn phí | Cần làm |
|---|---|---|
| AI đọc (TTS) | Giọng đọc của trình duyệt. **Microsoft Edge** có giọng "Natural" khá tự nhiên | Không cần key, mở app bằng Edge |
| AI nghe (STT) | Nhận diện giọng nói của Chrome/Edge | Không cần key |
| AI hội thoại & sửa lỗi (LLM) | **Google Gemini – gói miễn phí** | Lấy key tại https://aistudio.google.com/apikey (đăng nhập Google, không cần thẻ) và điền `GEMINI_API_KEY=` trong `.env` |
| AI chấm phát âm | **Azure Speech gói F0 miễn phí** (giới hạn số giờ âm thanh mỗi tháng) | Không bắt buộc. Đăng ký Azure thường phải xác minh thẻ, nhưng gói F0 không tính phí |

Lưu ý khi dùng gói miễn phí:
- Có giới hạn số lượt gọi mỗi phút và mỗi ngày. Vượt giới hạn thì app báo lỗi và tạm dùng bộ quy tắc ngoại tuyến.
- Với gói miễn phí, Google có thể dùng dữ liệu gửi lên để cải thiện sản phẩm. Không nên nhập thông tin nội bộ nhạy cảm của công ty vào hội thoại.
- Để trống `OPENAI_API_KEY` và `ANTHROPIC_API_KEY` để chắc chắn không phát sinh phí.

## 2. Cấu hình API (file `.env`)

Mở `.env` bằng Notepad và điền key bạn có. Server đọc lại `.env` ở mỗi lần gọi, nên **không cần khởi động lại**. Sau khi sửa, vào **Settings → Kiểm tra lại cấu hình server**.

| Chức năng | Biến cấu hình | Dịch vụ | Khi CHƯA cấu hình |
|---|---|---|---|
| **TTS – AI đọc** | `OPENAI_API_KEY` | OpenAI `gpt-4o-mini-tts` (giọng Mỹ/Anh qua chỉ dẫn, nam/nữ) | Dùng giọng đọc có sẵn của trình duyệt (âm thanh thật, chất lượng tùy máy) |
| **STT – AI nghe** | `OPENAI_API_KEY` hoặc `AZURE_SPEECH_KEY` | OpenAI `gpt-4o-transcribe` / Azure Speech-to-Text | Dùng nhận diện của Chrome/Edge (trình duyệt gửi âm thanh tới Google/Microsoft) |
| **LLM – AI hiểu, hội thoại, sửa lỗi** | `ANTHROPIC_API_KEY` (ưu tiên) hoặc `OPENAI_API_KEY` | Claude `claude-opus-5-5` / OpenAI `gpt-4o-mini` | **Chưa hoạt động thật**: hội thoại theo kịch bản có sẵn, sửa lỗi bằng bộ quy tắc ngoại tuyến (giới hạn) |
| **Speech Assessment – AI chấm phát âm** | `AZURE_SPEECH_KEY` + `AZURE_SPEECH_REGION` | Azure Pronunciation Assessment | **Không chấm điểm phát âm**. Văn bản nhận diện KHÔNG được dùng thay điểm phát âm |

Cách lấy key:
- **Claude**: tạo API key tại https://platform.claude.com → điền `ANTHROPIC_API_KEY`.
- **OpenAI**: https://platform.openai.com/api-keys → điền `OPENAI_API_KEY`.
- **Azure Speech**: Azure Portal → tạo resource *Speech* (gói F0 miễn phí có giới hạn) → *Keys and Endpoint* → điền `AZURE_SPEECH_KEY` và `AZURE_SPEECH_REGION` (ví dụ `southeastasia`).

Tùy chọn khác trong `.env`:
- `LLM_PROVIDER=auto | anthropic | openai`
- `ANTHROPIC_EFFORT=low` để hội thoại nhanh. Phần đánh giá cuối phiên tự dùng `medium`.
- `ANTHROPIC_FALLBACKS=default`: nếu bộ lọc an toàn từ chối, máy chủ Anthropic tự chuyển sang mô hình dự phòng. Đặt `none` để tắt.

Xác nhận trạng thái: góc phải màn hình có 4 nhãn **TTS · STT · LLM · Pronunciation**.
- Xanh: dịch vụ AI thật.
- Vàng: chạy bằng tính năng của trình duyệt.
- Gạch ngang: chưa hoạt động.

Dashboard và Settings ghi rõ chức năng nào chưa hoạt động thật.

---

## 3. Kiến trúc & bảo mật

```
Trình duyệt (public/)                     server.ps1 (localhost)                 Dịch vụ AI
 ├─ Recorder: micro → WAV 16 kHz  ──POST──▶ /api/stt            ──▶ OpenAI STT / Azure STT
 │                                ──POST──▶ /api/pronunciation  ──▶ Azure Pronunciation Assessment
 ├─ Speaker: phát âm thanh        ◀──mp3─── /api/tts            ──▶ OpenAI TTS (cache: data/tts-cache)
 ├─ Phân tích lỗi, hội thoại      ──POST──▶ /api/llm            ──▶ Claude / OpenAI
 └─ Tiến độ học                   ──GET/POST▶ /api/progress     ──▶ data/users/<mã>.json
```

- 4 chức năng tách riêng: **TTS** (AI đọc), **STT** (AI nghe), **LLM** (AI hiểu/sửa lỗi), **Speech Assessment** (AI chấm phát âm).
- API Key chỉ nằm trong `.env` trên máy. Trình duyệt không bao giờ nhận key.
- Server chỉ nhận yêu cầu từ chính app (`localhost`), để website khác không dùng được key của bạn.
- Âm thanh chỉ được gửi đi khi người học tự bấm nút micro. Không tự động ghi âm.
- Bản ghi âm chỉ giữ trong bộ nhớ trình duyệt trong phiên, không lưu ra đĩa.
- Lịch sử học tập lưu ở 2 nơi: `data/users/<mã người học>.json` và trình duyệt. Có thể xuất JSON hoặc xóa trong **Learning Progress**.
- Nhiều người học: đổi "Mã người học" trong Settings. Mỗi mã có file tiến độ riêng, nên mở rộng sang đăng nhập được.
- Có xử lý lỗi khi API mất kết nối:
  - TTS lỗi thì chuyển sang giọng trình duyệt.
  - LLM lỗi thì chuyển sang bộ quy tắc ngoại tuyến.
  - Mỗi trường hợp đều có thông báo.
- Có trạng thái Loading / Recording / Processing / Speaking trên thanh đầu trang.

Cấu trúc thư mục:

```
RTM_English_Academy/
  start.bat, server.ps1, .env.example, README.md
  public/index.html, css/app.css
  public/js/core.js        # TTS, ghi âm, STT, Azure, LLM, so khớp, quy tắc, tiến độ
  public/js/components.js  # SentenceCard, SpeakingLoop (vòng lặp cốt lõi), Conversation, Quiz
  public/js/views.js       # 11 màn hình + Daily Practice + Module
  public/js/content.js     # 10 module, 6 bài nghe, 30 roleplay, chủ đề, đề kiểm tra, lộ trình 90 ngày
  data/                    # tiến độ người học, cache âm thanh TTS (tự tạo)
```

---

## 4. Vòng lặp học cốt lõi (AI Speaking Coach)

**AI READ → USER LISTENS → USER SPEAKS → AI LISTENS → AI CORRECTS → AI READS AGAIN → USER REPEATS**

Thử tình huống nghiệm thu:
1. Vào **AI Speaking Coach**, tab *Tình huống cốt lõi*.
2. Nhấn **Listen to AI**. AI đọc mẫu *"I am responsible for managing 500 outlets."*
3. Nhấn micro, cố tình nói sai: *"I responsible manage 500 outlet."* Nhấn micro lần nữa để dừng.
4. AI hiển thị bảng: Câu mẫu, Câu nhận diện, Lỗi ngữ pháp, Lỗi phát âm, Câu đúng. AI giải thích bằng tiếng Việt:
   - thiếu "am";
   - sau "responsible for" phải dùng V-ing;
   - "outlet" phải thêm "s".
5. AI **tự đọc lại câu đúng**. Bạn nói lại và xem mục **Các lần nói** để thấy tiến bộ.

---

## 5. Tình trạng nghiệm thu (theo mục XIII)

| # | Tiêu chí | Trạng thái |
|---|---|---|
| 1 | AI đọc câu tiếng Anh bằng âm thanh | Có: OpenAI TTS, hoặc giọng trình duyệt khi chưa có key |
| 2 | Nghe và phát lại (câu, từng từ, 0.5x–1.5x) | Có |
| 3 | Thu âm bằng microphone | Có (Web Audio, WAV 16 kHz). **Cần bạn thử trên máy có micro** |
| 4 | Chuyển giọng nói thành văn bản | Có: OpenAI/Azure, hoặc Chrome/Edge. **Cần thử với micro thật** |
| 5 | Phân tích & sửa lỗi ngữ pháp | Đầy đủ khi có LLM. Khi chưa có, bộ quy tắc ngoại tuyến xử lý được các lỗi mẫu (đã kiểm thử) |
| 6 | Chỉ ra từ/âm cần cải thiện | Chỉ khi có Azure Pronunciation Assessment (điểm từng từ, âm vị, fluency, prosody) |
| 7 | AI đọc lại câu đã sửa | Có (tự động, có thể tắt trong Settings) |
| 8 | Người học nói lại | Có (Try Again, so sánh các lần) |
| 9 | Hội thoại nhiều lượt | Đầy đủ khi có LLM. Khi chưa có, chạy theo kịch bản câu hỏi |
| 10 | AI đóng vai ASM, SS, NPP | 30 tình huống roleplay. Đóng vai tự nhiên cần LLM |
| 11 | Lịch sử học tập | Có: câu đã nói, lỗi đã mắc/đã sửa, từ phát âm yếu, phiên hội thoại |
| 12 | Đánh giá tiến bộ | Có: dashboard, biểu đồ tuần/tháng, kiểm tra đầu vào/đầu ra, tiến bộ giữa các lần nói |

---

## 6. Giới hạn đã biết (cần lưu ý)

- **Speech-to-Text có thể tự sửa câu sai** (ví dụ nghe "outlet" thành "outlets"). App đã yêu cầu dịch vụ chép nguyên văn, nhưng không đảm bảo 100%. Nếu thấy câu nhận diện bị "đúng hộ", hãy dùng ô gõ tay để kiểm tra ngữ pháp.
- **Prosody**: Azure chấm ngữ điệu, trọng âm và nhịp chung trong một điểm, không tách riêng từng tiêu chí.
- **Highlight từ đang đọc**:
  - Giọng trình duyệt: highlight đồng bộ theo từng từ.
  - OpenAI TTS: highlight chỉ là **ước lượng** theo độ dài ký tự, vì API không trả mốc thời gian từng từ.
- **Giọng Anh/Mỹ của OpenAI**: điều khiển bằng chỉ dẫn (instructions) cho mô hình, không phải giọng cố định.
- Server PowerShell xử lý **tuần tự từng yêu cầu**, phù hợp 1 người học trên máy cá nhân. Triển khai nhiều người dùng thì nên chuyển backend sang Node.js hoặc Python với cùng các endpoint.
- **Voice API thời gian thực** (hội thoại hai chiều độ trễ thấp) chưa tích hợp. Kiến trúc đã tách sẵn các endpoint để bổ sung sau.
- Câu ví dụ trong bài học là **mẫu câu ngôn ngữ**, không phải số liệu kinh doanh thực tế.

## 7. Chi phí tham khảo

- TTS có cache: mỗi câu chỉ gọi API một lần.
- STT và Azure tính theo thời lượng âm thanh.
- LLM tính theo token.

Xem bảng giá hiện hành trên trang của từng nhà cung cấp.

## Cách đếm ngày học

- Học ngày nào tính ngày đó. Một ngày được tính khi có ít nhất một hoạt động học: nói hoặc gõ một câu để AI phân tích, làm bài nghe/kiểm tra, hoặc ôn thẻ từ. Chỉ mở app thì không tính.
- Lộ trình 90 ngày đi theo số ngày đã học, không theo lịch. Nghỉ bao lâu cũng học tiếp đúng ngày đang dừng.
- Đủ 5 phần của bài luyện thì ngày đó được đánh dấu hoàn thành trên Lộ trình.
- Lộ trình có nút "Học lại từ ngày 1". Từ đã thuộc, lỗi đã lưu và lịch ngày học vẫn giữ nguyên.
