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
    SocialLinks.astro  icon Zalo / điện thoại / Facebook (link: src/data/contact.ts)
    Lines.astro      tiện ích: mảng chuỗi → các dòng ngắt <br>
    home/
      HomePage.astro     ghép trang chủ (dùng chung vi/en)
      HeroScene.astro    canvas WebGL
      FeaturedProjects.astro dải 3 dự án nổi bật + nút cuộn (dữ liệu: src/data/projects.ts)
      SectionIntro.astro     section 2 "Về Việt Sơn": heading, logo khách hàng, cột mốc
      SectionCapabilities.astro section 3 "Dịch vụ": tiêu đề + 4 thẻ dịch vụ lần lượt mở theo scroll (Figma 404:22519)
      Section4.astro          section 4: ảnh toàn màn hình phủ tối 60% nằm dưới cuối section 3 (Figma 404:20633), nội dung chờ design
  scripts/
    gsap-setup.js    đăng ký plugin GSAP một lần, tạo ScrollSmoother, khoá/mở cuộn
    site.js          chuyển động chung: mở/đóng menu, intro, logo thu nhỏ, ẩn rail khi cuộn
    home.js          riêng trang chủ: ảnh nổi bật, chuyển cảnh bậc thang lên section 2, khởi động cảnh 3D
    section2.js      hiệu ứng section 2: heading reveal (revealText), cột trái sticky, số chạy, logo
    section3.js      section 3: trồi lên nhanh hơn trang, pin, các thẻ trượt lên theo scroll và lần lượt mở (thẻ trước gập thành thanh 80px)
    section4.js      section 4: pin trong lúc section 3 cuộn đi, ảnh trôi lên chậm (parallax)
    scene/
      config.js      mọi thông số chỉnh được của cảnh 3D (màu, kích thước, thời gian, mốc scroll, camera)
      hero-scene.js  dựng cảnh Three.js và vòng render (tòa nhà, tháp cẩu, preloader, camera theo scroll)
      export-panel.js  bảng xuất ảnh PNG của cảnh 3D (mở trang với ?export)
  data/
    navigation.ts    menu: đường dẫn + nhãn vi/en (một nguồn cho rail và menu)
    projects.ts      dự án nổi bật
    contact.ts       link Zalo / hotline / Facebook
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
- **Màu chỉ lấy từ biến.** Bộ biến `--color-*` trong `src/styles/global.css` trùng tên với Figma variables (collection "Color", ví dụ `color/text/heading` → `--color-text-heading`). Không viết mã màu trực tiếp trong CSS; đổi màu thì sửa giá trị biến (và Figma). Ngoại lệ: màu riêng của logo, logo khách hàng, icon Zalo / điện thoại / Facebook, và cảnh 3D (`scene/config.js`, `--scene-sky`).
- **Tôn trọng `prefers-reduced-motion`.** Khi bật: không cuộn mượt, không preloader, chuyển động gần như tức thì.

## Đa ngôn ngữ

- Tiếng Việt là mặc định, nằm ở `/`; tiếng Anh nằm ở `/en/` (cấu hình `i18n` trong `astro.config.mjs`).
- Chuỗi giao diện: `src/i18n/index.ts`. Menu: `src/data/navigation.ts`.
- Trang mới: tạo cặp `src/pages/<slug-vi>.astro` và `src/pages/en/<slug-en>.astro`, nội dung dùng chung đặt trong `src/components/`.

## Thêm section từ thiết kế

1. Tạo component trong `src/components/home/` (hoặc thư mục theo trang).
2. Đặt nó sau `section.s2` trong `HomePage.astro`. Section nền sáng thêm `data-theme="light"` để logo tự đổi sang màu primary.
3. Chữ đưa vào `i18n` hoặc file data theo ngôn ngữ, không viết cứng trong component.
4. Chuyển động: viết trong `src/scripts/`, import từ `gsap-setup.js`. Heading dùng lại hiệu ứng có sẵn bằng `data-heading` (xem bảng dưới).

### Hook chuyển động (data-attribute → script phụ trách)

| Hook | Script | Tác dụng |
|---|---|---|
| `data-heading` | section2.js `revealText` | khối màu primary quét vào/ra rồi chữ lộ từ trái (kiểu edifis.ca) |
| `data-theme="light"` | site.js | logo chuyển màu primary khi section nền sáng phủ góc logo |
| `data-s2-sticky` | section2.js | cột trái section 2 đứng yên (ScrollTrigger pin, không dùng `position: sticky`) |
| `data-count`, `data-thousands` | section2.js `countUp` | số đếm từ 0, chạy 1 lần khi vào màn hình |
| `data-s2-stairs`, `data-s2-copy`, `data-s2-fade` | section2.js | lưới logo, đoạn mô tả, phần tử hiện dần |
| `data-s3` | section3.js | section 3 nối sau section 2. Màn rộng: `.s3-rise` trồi lên nhanh hơn trang; thẻ 1 mở sẵn; khi danh sách lên tới 96px thì `.s3-inner` pin (bên trong section để trigger màu logo phủ cả đoạn pin), mỗi thẻ sau trượt lên và mở ra, thẻ trên gập thành thanh 80px (nhịp như edifis.ca: 1,5 màn cuộn mỗi thẻ, power2.out). Thẻ (403:18414): ảnh chiếm phần còn lại, cột chữ 8 cột; tên (xuống dòng theo `s3.nameN` trong i18n) + mô tả cạnh nhau, giữ nguyên khi đóng; mỗi lần thẻ mở, chữ từng dòng (rồi mô tả) trượt ra từ trái trong mặt nạ (chỉ chữ, không khối nền). Khi ảnh thu nhỏ, tên/mô tả/nút giữ đáy ngang đáy ảnh cho tới khi khoảng cách dưới số thứ tự còn `MIN_GAP` (64px), sau đó đứng yên và mép card + divider đè lên. Đóng: ảnh 3 cột (card cao bằng ảnh). Thanh gập 80px ở 1920 (co theo màn), chỉ còn số + một phần ảnh, gạch 20%. Mobile cũng chạy chuỗi này (số → ảnh → chữ; thẻ đóng = số + dải ảnh). Click (chuột) hoặc Tab tới thẻ đang đóng → cuộn tới chỗ thẻ đó mở; nút "Xem chi tiết" là link trùng nên `tabindex=-1` + `aria-hidden`. Chữ (tên, mô tả) trượt ra một lần, khi lần đầu lộ ra lúc cuộn xuống (cuộn ngược không trượt). Layout luôn là "tất cả mở" (reduced motion giữ nguyên), các trạng thái vẽ chỉ bằng transform (mép dưới của thẻ là mặt nạ transform: `.s3-clip` dịch lên, `.s3-in` dịch xuống bằng nhau, overflow hidden), chỉ ghi lại thẻ nào thay đổi; chiều cao section cắt bớt bằng margin âm đo lúc refreshInit. Heading `data-s3-heading` dùng revealText, icon ↙ vẽ lại liên tục (CSS, dừng khi ra khỏi màn), các gạch chân trượt ra khi lần đầu hiện (IntersectionObserver). Thẻ là link tới dịch vụ; khấc ảnh hiện khi hover ảnh hoặc nút; nút chỉ đổi màu khi hover chính nó |
| `data-s4` | section4.js | section 4 nằm dưới màn cuối của section 3 (`margin-top: -100vh`), pin 1 màn trong lúc section 3 cuộn đi; ảnh trôi từ `yPercent: 9` về 0. Không có bậc giữa section 3 và 4 |
| `.s2-steps` | home.js | 5 cột bậc thang đều chạy trước section (parallax: 2 cột ngoài ít, cột giữa nhiều nhất), khép thành mép thẳng khi đỉnh section chạm đỉnh màn hình; nội dung đi sau một nhịp (`--s2-pad-top`) |
| `data-feat-in`, `#fp`, `#sdown` | home.js, site.js | dải dự án nổi bật và nút cuộn ở hero |
| `data-pn-item`, `data-open-menu` | site.js | mục trong menu, nút mở menu |

### Hiệu năng cuộn (đừng phá vỡ)

- Chỉ animate `transform` / `opacity` khi cuộn. Không đổi `clip-path`, `filter`, kích thước của khối lớn theo từng frame (gây vẽ lại cả vùng).
- Cảnh 3D chạy trên `gsap.ticker` (cùng nhịp ScrollSmoother), chỉ render khi có thay đổi, bóng đổ chỉ cập nhật khi cẩu/dầm chuyển động, dừng khi mở menu hoặc khi bị section 2 che hết; độ phân giải tối đa 1.5x.
- Không đọc layout (`offsetHeight`, `getBoundingClientRect`) trong callback cuộn; đọc một lần trong `onRefresh`.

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
| Độ dài cuộn | `.track` cao 520vh; section 2 bắt đầu lên khi tháp cẩu đã ẩn (`margin-top: -70vh`), mép trên bậc thang 5 cột |
| Mở menu | cảnh 3D và toàn bộ nội dung trang trượt sang trái, lớp phủ tối 20% + blur 8px |
| Logo | rộng 50vw, thu về cao 48px trong 800px cuộn đầu; trên section nền sáng đổi sang màu primary |
| Hover nút | hiệu ứng wipe (lớp màu quét trái → phải), icon xoá nét và vẽ lại |
| Nút viền | class dùng chung `.btn wipe` + `svg.btn-arrow` (hero-ui.css, Figma Button 362:1985), dùng ở section 2 và 3 |
| Chất liệu | mở trang: chất liệu gốc + ảnh dự án góc trái; bắt đầu scroll: ảnh trượt xuống ẩn đi, chất liệu sáng dần đều (đến gần lúc lắp thanh thép) sang bản sáng hơn (ánh sáng môi trường, thép mờ, lưới mặt đất) |

## Deploy (Vercel)

1. Vào vercel.com → **Add New… → Project** → chọn repo này.
2. Framework preset: **Astro** (tự nhận). Build command `npm run build`, output `dist`.
3. Mỗi lần push lên `main` sẽ deploy production; mỗi pull request có link preview.
4. Gắn tên miền `vietson.vn` trong **Settings → Domains**.

## Quy trình Git

- `main`: bản chạy thật (production Vercel), luôn build được (CI trong `.github/workflows/ci.yml`).
- Làm tính năng mới trên nhánh `feat/<tên>` (đang dùng: `feat/projects`). Mỗi lần push nhánh có link preview Vercel riêng; duyệt xong thì merge vào `main`.

## Việc còn lại

- [ ] Section 4: nội dung chờ thiết kế (hiện chỉ có ảnh nền).
- [ ] Font BT Steinhart (heading, số liệu): cần file woff2 + giấy phép web để thêm `@font-face`; hiện dùng Be Vietnam Pro thay thế.
- [ ] Ảnh dự án nổi bật: thay bằng ảnh gốc độ phân giải cao (bản hiện tại 345px), cân nhắc dùng `astro:assets` để tối ưu ảnh.
- [ ] Các trang con trong menu (`/ve-viet-son`, `/linh-vuc-hoat-dong`, …) chưa có, hiện sẽ ra trang 404.

## Bảo vệ mã nguồn

- Bản quyền: xem `LICENSE` (độc quyền, không cấp phép sử dụng lại).
- Bản build: chỉ có mã đã nén, không có source map, kèm dòng bản quyền ở đầu file JS.
- Bảng xuất ảnh `?export` tắt hoàn toàn ở bản chính.
- Canvas 3D chặn chuột phải và kéo-thả ảnh.
- Lưu ý: mọi thứ chạy trên trình duyệt đều có thể bị xem bằng công cụ dev; các biện pháp trên chỉ làm khó việc sao chép. Repo GitHub nên để **Private**.
