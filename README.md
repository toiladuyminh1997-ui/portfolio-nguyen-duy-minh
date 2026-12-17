# Nguyễn Duy Minh — Portfolio (2019 – 2023)

Trang portfolio một trang, dựng theo tinh thần davincii.com: nền thạch cao tối có đèn rọi (WebGL),
chữ serif có từ in nghiêng, logo tên xoay 3D, các tác phẩm là những lá bài tarot rút ra khi cuộn.
Nội dung và hình ảnh lấy từ 2 file CV `E:\cv\cv 3d_Folder 0\cv 3d.ai` và `E:\cv\cv 2d_Folder 0\cv 2d-002.ai`.

## Xem trang

- Mở thẳng `index.html` bằng Chrome/Edge (chạy được cả khi không có mạng), hoặc
- `python -m http.server 8765` trong thư mục này rồi vào http://127.0.0.1:8765/

Đường dẫn trong trang: `#all-works` (toàn bộ 37 tác phẩm), `#w-<slug>` (một tác phẩm, ví dụ `#w-samurai`).

## Các phần

| Phần | Nội dung |
|---|---|
| Hero | "Where *Stories* Take *Form*", quả cầu kính + hình học Vitruvius |
| Who am *I?* | chân dung, giới thiệu, học vấn, liên hệ |
| Five *Crafts* | con mắt mở ra khi cuộn, đồng tử đổi theo 5 lĩnh vực (minh hoạ bìa mục trong CV) |
| The *Toolkit* | 7 huy chương phần mềm, mỗi cái một khối đa diện xoay (kiểu bản vẽ của Leonardo) |
| Every Work, a *Card* Drawn | 12 lá bài tác phẩm chọn lọc bay lên xếp chồng theo cuộn |
| The *Journey* | dòng chữ lớn chạy ngang: các nơi đã làm |
| *Minh's* Chronicle | nền giấy cát, bảng năm 2019 → ∞, ảnh giải thưởng và sở thích |
| Draw the *Next* Card | liên hệ |

## Sửa nội dung

- Thông tin dự án (tên, mô tả, trang trong CV, vị trí ảnh bìa): `tools/projects.json`, rồi chạy
  `python tools/extract.py` (tất cả, ~7 phút) hoặc `python tools/extract.py samurai wineco` (vài dự án).
  Script ghi ảnh vào `img/w/<slug>/` và dữ liệu vào `js/data.js`.
- 12 lá bài trên trang chủ: mảng `FEATURED` trong `js/app.js`.
- Biên niên, công cụ, chữ chạy ngang, mô tả 5 lĩnh vực: các mảng `CHRON`, `TOOLS`, `MQ`, `CRAFT_TXT` trong `js/app.js`.
- Texture thạch cao: `python tools/texture.py` (ghi `img/plaster.webp` và `js/plaster.js`).
- Chụp thử: `python tools/shot.py http://127.0.0.1:8765/index.html out 1440 900 "y=0" "#works@0.4" "hash=#all-works"`
  (trong Git Bash đặt `MSYS_NO_PATHCONV=1` để không bị đổi đường dẫn).

## Ghi chú

- Số điện thoại, địa chỉ nhà và ngày sinh trong CV **không** đưa lên web; chỉ có email và Instagram.
- Đã sửa lỗi chính tả từ CV: Adepta Sororetas → Sororitas, Caraphact → Cataphract, Higabana → Higanbana,
  Degisn → Design, "kinhd oanh" → kinh doanh, "Khacsh" → Khách.
- Font Noto Serif Display + Inter (Google Fonts, lưu sẵn trong `fonts/`, có bộ ký tự tiếng Việt).
- Không dùng lại font, ảnh hay texture nào của davincii.com; chỉ tham khảo bố cục và cảm giác.
