# Kể Chuyện Theo Tranh — Sách Tranh Tương Tác Cho Bé

Ứng dụng sách tranh tương tác giúp trẻ **3–8 tuổi** rèn luyện kỹ năng quan sát, tư duy sắp xếp cốt truyện và phát triển ngôn ngữ kể chuyện hoàn toàn offline.

## Tính năng nổi bật

- **20 bộ tranh truyện (80 khung tranh minh họa AI riêng biệt)** thuộc **6 thể loại mầm non**: *Cổ tích Việt Nam*, *Cảm xúc & Lễ phép*, *Tình bạn & Chia sẻ*, *Thiên nhiên kỳ diệu*, *Nề nếp & Kiên trì*, *Phiêu lưu vui nhộn* kèm giọng đọc tiếng Việt **VieNeu-TTS offline**.
- **3 chế độ học & chơi:**
  1. **Xem tranh & Nghe kể:** xem ảnh minh họa AI, chạm vào các nút gợi ý tương tác để nghe gợi ý vui, bật/tắt chữ (*Ẩn chữ để bé tự kể*), từ vựng nổi bật và câu hỏi gợi mở.
  2. **Xếp tranh đúng thứ tự:** xáo trộn 4 khung tranh để bé sắp xếp lại đúng trình tự `1 → 4` và nhận sao thưởng.
  3. **Bé tự kể & Sáng tạo:** viết lời kể riêng của bé cho từng tranh hoặc **thu âm giọng kể trực tiếp** (MediaRecorder) và phát lại.
- **In sách cho bố mẹ đọc cùng bé (Ctrl+P hoặc nút 🖨️ In):** in bộ tranh ra giấy khổ A4/A5 để bố mẹ cùng bé đọc trên giấy, không cần nhìn màn hình. Bản in phỏng theo cách in của **Truyện Tranh Cổ Tích**: trang giấy trắng, ảnh minh họa tràn hết chiều ngang trang (mọi ảnh cùng tỉ lệ 16:9), chữ kể in ngay bên dưới bằng font **Andika** dành cho trẻ em, màu nâu đậm, chữ cái đầu lớn màu đỏ (drop cap), dưới nữa là gợi ý 💬 và từ vựng #. Có **4 kiểu in**: **1 tờ A4 ngang — cả truyện tranh** (mặc định: cả truyện gọn trong 1 tờ A4 ngang, lưới tối đa **2 cột × 3 hàng = 6 khung/tờ**, bìa + các tranh + trang cuối, **chữ kể in đè lên tranh**; truyện dài hơn 6 khung tự chia sang tờ A4 tiếp theo), **1 tờ A4 đứng — cả truyện tranh** (lưới **1 cột × 2 hàng = 2 khung/tờ**),, **2 trang A5/tờ** — ghép 2 trang A5 cạnh nhau trên **1 tờ A4 ngang** rồi cắt đôi (2-up) — và **gấp A4 thành sách A5 (booklet)** (in 2 mặt, lật cạnh ngắn, gấp đôi tờ A4). Bản in có trang bìa, đánh số trang `Trang 1/M`, và lời nhắn "Cùng bé kể lại" ở cuối. Nếu bé đã viết lời kể riêng (chế độ *Bé tự kể*) thì bản in dùng lời kể của bé.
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
