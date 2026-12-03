# Việt Sơn — Website

Website của Việt Sơn (tổng thầu EPC, kết cấu thép, logistics), dựng bằng **Astro**, nền 3D **Three.js** và chuyển động **GSAP** (ScrollTrigger + ScrollSmoother).

Thiết kế: Figma `[Web] Việt Sơn`, file key `fpEPVYD1AwuSLVel6dZ2wq`.

## Yêu cầu

- Node.js 20.3 trở lên (khuyên dùng 22, xem `.nvmrc`)
- npm

## Chạy dự án

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # build tĩnh ra dist/
npm run preview   # xem bản build
```

## Cấu trúc

```
public/
  assets/            logo, icon, ảnh (phục vụ nguyên trạng tại /assets/...)
  favicon.svg
src/
  pages/
    index.astro      trang chủ tiếng Việt  (/)
    en/index.astro   trang chủ tiếng Anh   (/en/)
    404.astro
  layouts/
    BaseLayout.astro khung trang: <head>, logo, rail, menu, vùng cuộn mượt
  components/
    Logo.astro       logo cố định góc trên trái
    Rail.astro       thanh menu dọc bên phải
    MenuPanel.astro  các panel khi mở menu
    Lines.astro      tiện ích: mảng chuỗi → các dòng ngắt <br>
    home/
      HomePage.astro     ghép trang chủ (dùng chung vi/en)
      HeroScene.astro    canvas WebGL
      FeaturedProjects.astro dải 3 dự án nổi bật + nút cuộn (dữ liệu: src/data/projects.ts)
  scripts/
    gsap-setup.js    đăng ký plugin GSAP một lần, tạo ScrollSmoother, khoá/mở cuộn
    site.js          chuyển động chung: mở/đóng menu, intro, logo thu nhỏ, ẩn rail khi cuộn
    home.js          riêng trang chủ: ảnh nổi bật, khởi động cảnh 3D
    scene/
      config.js      mọi thông số chỉnh được của cảnh 3D (màu, kích thước, thời gian, mốc scroll, camera)
      hero-scene.js  dựng cảnh Three.js và vòng render (tòa nhà, tháp cẩu, preloader, camera theo scroll)
      export-panel.js  bảng xuất ảnh PNG của cảnh 3D (mở trang với ?export)
  data/
    navigation.ts    menu: đường dẫn + nhãn vi/en (một nguồn cho rail và menu)
  i18n/
    index.ts         chuỗi giao diện vi/en và hàm tiện ích
  styles/
    global.css       token màu, reset, ẩn thanh cuộn
    hero-ui.css      giao diện cố định (logo, rail, menu, ảnh nổi bật)
docs/
  hero-3d.md         cách cảnh 3D hoạt động, dành cho người làm 3D
```

## Quy tắc quan trọng

- **Phần tử `position: fixed` phải nằm ngoài `#smooth-wrapper`.** ScrollSmoother dịch chuyển vùng nội dung bằng transform, phần tử fixed bên trong sẽ bị cuộn theo. Trong trang, đưa chúng vào `slot="fixed"` của `BaseLayout`.
- **Chỉ đăng ký plugin GSAP trong `gsap-setup.js`.** Script khác import `gsap`, `ScrollTrigger` từ file này và gọi `getSmoother()` trước khi tạo ScrollTrigger.
- **Kích thước theo Figma.** Giao diện cố định dùng số px của Figma nhân với `--k` (`min(1px, 100vh / 1148)`), nên tự thu nhỏ đúng tỉ lệ trên màn hình thấp hơn frame thiết kế 1148px.
- **Tôn trọng `prefers-reduced-motion`.** Khi bật: không cuộn mượt, không preloader, chuyển động gần như tức thì.

## Đa ngôn ngữ

- Tiếng Việt là mặc định, nằm ở `/`; tiếng Anh nằm ở `/en/` (cấu hình `i18n` trong `astro.config.mjs`).
- Chuỗi giao diện: `src/i18n/index.ts`. Menu: `src/data/navigation.ts`.
- Trang mới: tạo cặp `src/pages/<slug-vi>.astro` và `src/pages/en/<slug-en>.astro`, nội dung dùng chung đặt trong `src/components/`.

## Thêm section từ thiết kế

1. Tạo component trong `src/components/home/` (hoặc thư mục theo trang).
2. Đặt nó sau `section.s2` trong `HomePage.astro` (thay placeholder section 2 khi có thiết kế).
3. Chữ đưa vào `i18n` hoặc file data theo ngôn ngữ, không viết cứng trong component.
4. Chuyển động: viết trong `src/scripts/`, import từ `gsap-setup.js`.

## Hero 3D — thông số đã chốt

Chi tiết kỹ thuật: [`docs/hero-3d.md`](docs/hero-3d.md). Muốn chỉnh màu, tốc độ, mốc scroll: sửa `src/scripts/scene/config.js`.

**Xuất ảnh 3D làm asset UI:** chỉ chạy khi `npm run dev` hoặc trên link preview Vercel (không có ở bản chính). Mở trang chủ với `?export` (ví dụ `https://<tên-miền>/?export`), chọn kích thước, nền trong suốt, ẩn tháp cẩu rồi bấm từng cảnh hoặc "Export all".

| Mục | Giá trị |
|---|---|
| Màu trời / nền | `#02172A` |
| Thép / tháp cẩu | `#4f7298` / `#5a7ca4`, đèn chính nhẹ + đổ bóng |
| Thanh dầm cuối | chuyển `#59B956` khi lắp vào, nhạt dần về màu thép khi móc cẩu nhả |
| Preloader | khung tự lắp ~3.4s, khoá cuộn trong lúc chạy |
| Tháp cẩu khi nghỉ | cần song song màn hình, đối trọng bên trái |
| Độ dài cuộn | `.track` cao 520vh; section 2 bắt đầu lên khi tháp cẩu đã ẩn (`margin-top: -70vh`) |
| Mở menu | cảnh 3D trượt sang trái; đóng menu: panel rơi tự do |
| Logo | rộng 50vw, thu về cao 64px trong 800px cuộn đầu |
| Hover nút | hiệu ứng wipe (lớp màu quét trái → phải), icon xoá nét và vẽ lại |
| Chất liệu | mở trang: chất liệu gốc + ảnh dự án góc trái; bắt đầu scroll: ảnh trượt xuống ẩn đi, chất liệu sáng dần đều (đến gần lúc lắp thanh thép) sang bản sáng hơn (ánh sáng môi trường, thép mờ, lưới mặt đất) |

## Deploy (Vercel)

1. Vào vercel.com → **Add New… → Project** → chọn repo này.
2. Framework preset: **Astro** (tự nhận). Build command `npm run build`, output `dist`.
3. Mỗi lần push lên `main` sẽ deploy production; mỗi pull request có link preview.
4. Gắn tên miền `vietson.vn` trong **Settings → Domains**.

## Quy trình Git

- `main`: bản chạy thật, luôn build được (CI trong `.github/workflows/ci.yml`).
- Làm tính năng mới trên nhánh `feat/<tên>`, mở pull request vào `main`.

## Việc còn lại

- [ ] Section 2 trở đi: chờ thiết kế.
- [ ] Ảnh dự án nổi bật: thay bằng ảnh gốc độ phân giải cao (bản hiện tại 345px), cân nhắc dùng `astro:assets` để tối ưu ảnh.
- [ ] Các trang con trong menu (`/ve-viet-son`, `/linh-vuc-hoat-dong`, …) chưa có, hiện sẽ ra trang 404.
- [ ] Commit `package-lock.json` sau lần `npm install` đầu tiên.

## Bảo vệ mã nguồn

- Bản quyền: xem `LICENSE` (độc quyền, không cấp phép sử dụng lại).
- Bản build: chỉ có mã đã nén, không có source map, kèm dòng bản quyền ở đầu file JS.
- Bảng xuất ảnh `?export` tắt hoàn toàn ở bản chính.
- Canvas 3D chặn chuột phải và kéo-thả ảnh.
- Lưu ý: mọi thứ chạy trên trình duyệt đều có thể bị xem bằng công cụ dev; các biện pháp trên chỉ làm khó việc sao chép. Repo GitHub nên để **Private**.
