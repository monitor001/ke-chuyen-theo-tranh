# Kể Chuyện Theo Tranh — Sách Tranh Tương Tác Cho Bé

Ứng dụng sách tranh tương tác giúp trẻ **3–8 tuổi** rèn luyện kỹ năng quan sát, tư duy sắp xếp cốt truyện và phát triển ngôn ngữ kể chuyện hoàn toàn offline.

## Tính năng nổi bật

- **20 bộ tranh truyện (80 khung tranh minh họa AI riêng biệt)** thuộc **6 thể loại mầm non**: *Cổ tích Việt Nam*, *Cảm xúc & Lễ phép*, *Tình bạn & Chia sẻ*, *Thiên nhiên kỳ diệu*, *Nề nếp & Kiên trì*, *Phiêu lưu vui nhộn* kèm giọng đọc tiếng Việt **VieNeu-TTS offline**.
- **3 chế độ học & chơi:**
  1. **Xem tranh & Nghe kể:** xem ảnh minh họa AI, chạm vào các nút gợi ý tương tác để nghe gợi ý vui, bật/tắt chữ (*Ẩn chữ để bé tự kể*), từ vựng nổi bật và câu hỏi gợi mở.
  2. **Xếp tranh đúng thứ tự:** xáo trộn 4 khung tranh để bé sắp xếp lại đúng trình tự `1 → 4` và nhận sao thưởng.
  3. **Bé tự kể & Sáng tạo:** viết lời kể riêng của bé cho từng tranh hoặc **thu âm giọng kể trực tiếp** (MediaRecorder) và phát lại.
- **Đồng bộ tiến độ:** lưu trạng thái hoàn thành & sao vào `localStorage` (`ke-chuyen-theo-tranh-v1`) để đồng bộ với **Siêu App Bé Học**.

## Chạy thử trên máy tính

```bash
node serve.mjs
# Mở http://127.0.0.1:5182/
```

## Tạo lại ảnh minh họa

```bash
node scripts/generate-frame-images-ai.mjs
```

Script dùng DeepSeek để viết prompt tiếng Anh theo từng khung và FLUX-1-schnell qua DeepInfra để tạo ảnh. Ảnh lưu trong `assets/images/`; nếu thiếu ảnh, ứng dụng tự quay về tranh SVG cũ.
