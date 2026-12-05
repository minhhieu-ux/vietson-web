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
      Section4.astro          section 4: nền trong suốt = canvas 3D của hero, tấm trắng có ô cửa bậc + tiêu đề section 5 (Figma 441:41389)
      Section5.astro          section 5: ảnh dự án toàn màn hình xếp chồng (trượt lên) + hộp Info trắng (dữ liệu featuredProjects, trường cover)
      Section6.astro          section 6: vùng xám, chờ design
  scripts/
    gsap-setup.js    đăng ký plugin GSAP một lần, tạo ScrollSmoother, khoá/mở cuộn
    site.js          chuyển động chung: mở/đóng menu, intro, logo thu nhỏ, ẩn logo khi cuộn xuống
    home.js          riêng trang chủ: ảnh nổi bật, chuyển cảnh bậc thang lên section 2, khởi động cảnh 3D
    section2.js      hiệu ứng section 2: heading reveal (revealText), cột trái sticky, số chạy, logo
    section3.js      section 3: trồi lên nhanh hơn trang, pin, các thẻ xếp chồng: thẻ trên cùng gập thành thanh, ảnh nhỏ dần
    section4.js      section 4: pin, preloader 3D chạy lại theo scroll, tấm trắng khép lại thành ô cửa
    view-cursor.js   con trỏ "Xem chi tiết" đi theo chuột (card dự án ở hero, ảnh section 5)
    section5.js      section 5: pin, ảnh kế trượt lên đè ảnh trước, đổi dự án + khấc hộp Info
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
- **Kích thước theo Figma.** Giao diện cố định dùng số px của Figma nhân với `--k` (`min(--u, 100vh / 1148)`), nên tự thu nhỏ đúng tỉ lệ trên màn hình thấp hơn frame thiết kế 1148px.
- **Grid (Figma 450:48495):** 12 cột, gutter 16, lề trái 20 (`--pad`, cũng là inset logo), lề phải 20 tới rail (`--pad-r`), vùng nội dung 1820 ở 1920, cột 137; `--span5` (749, cột 8–12), `--span6` (902), `--col8` (vị trí cột 8) trong hero-ui.css.
- **Viewport chính = màn hình trừ rail:** `main { margin-right: var(--rail) }` (hero-ui.css), nên các section, ảnh, video tràn viền dừng ở mép rail và căn giữa trong vùng này; section không cộng rail vào padding nữa. Cảnh 3D: canvas vẫn full màn, nhưng camera (`applyView`, view offset) dồn khung hình về vùng bên trái rail, chạy dần khi rail hiện sau preloader (sự kiện `vs:rail-in`, site.js).
- **Rail (Figma Menu 459:50063):** rộng 60 (`--rail`, chỉ scale theo chiều rộng như grid, để cột luôn khớp Figma dù màn cao bao nhiêu; nút menu 60, burger 40 × 16, ô EN / Zalo / điện thoại / Facebook vuông 60, icon 24, CTA 255 bằng khối CTA của panel mở, chữ trên mũi tên dưới (space-between)); panel mở 606 = 546 + cột phải 60 (logo 140 × 32 trong hàng 60, link cao 80, Dịch vụ 181, hàng giờ 60 thụt 60, CTA 255 rộng 446 + 60, mũi tên 60, X 32). MENU / ĐÓNG dùng body/md. Chỉ Default và Open (không thu gọn khi cuộn); stroke trái chỉ hiện cạnh section nền trắng (class `.rail-edge` trên section). Mũi tên CTA vẽ một lần khi rail vào; mở menu thì xoá đi và mũi tên lớn của panel vẽ lại, đóng thì ngược lại.
- **Logo:** thu nhỏ trong 800px đầu, sau đó cuộn xuống thì trượt ẩn, cuộn lên thì hiện lại.
- **Màn rộng hơn 1920 (2K, 4K).** `--u` = 1px tới 1920, lớn dần theo chiều rộng phía trên; cỡ chữ (`--fs-*`), lề `--pad`, gutter `--gut`, rail, logo khi thu nhỏ và các offset dính (section 2: 136, section 3: 96) đều nhân theo, nên màn lớn giữ đúng tỉ lệ 1920. Dưới 1920 không đổi. Cỡ chữ không còn trần ở giá trị Figma.
- **Line-height body (Figma):** xl 120%, lg / md / sm 130% (`--lh-body-*` trong global.css).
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
| `data-s3` | section3.js | section 3 nối sau section 2 (Figma 426:36903, card 426:36719 Default / Scale). Màn rộng: `.s3-rise` trồi lên nhanh hơn trang; khi danh sách lên tới 96px thì `.s3-inner` pin (bên trong section để trigger màu logo phủ cả đoạn pin) 0,6 màn cuộn cho mỗi thẻ (gần nhịp cuộn tự nhiên; power2.out: gập nhanh lúc đầu rồi chậm dần): thẻ trên cùng đứng yên và gập thành thanh (tên + nút giữa một hàng 60px hoặc cao bằng 2 dòng tên, + 48 + gạch; ảnh co từ góc trên trái còn 3 / 4 / 5 cột, bị cắt theo thanh), các thẻ dưới đi lên theo scroll; xong thẻ đó thì thẻ kế dính dưới thanh và gập tiếp; thẻ cuối luôn mở rồi section cuộn tiếp. Thẻ mở: ảnh 4:3 chiếm phần còn lại, 16, cột chữ 6 cột: tên (H4) + mô tả (body/md, 3 cột) ở trên, số (Display 20%) + nút ở dưới. Khi gập: tên vào giữa hàng, số + nút đi lên (nút vào giữa hàng), mô tả và số mờ dần. Layout luôn là "tất cả mở" (reduced motion và màn ≤900 giữ nguyên), các trạng thái vẽ chỉ bằng transform (mặt nạ: `.s3-clip` dịch lên, `.s3-in` dịch xuống bằng nhau, overflow hidden); chiều cao section cắt bớt bằng margin âm đo lúc refreshInit. Click hoặc Tab tới thẻ đã gập → cuộn về chỗ thẻ đó còn mở; nút "Xem chi tiết" là link trùng nên `tabindex=-1` + `aria-hidden`. Tên, mô tả trượt ra từ trái một lần khi thẻ lần đầu lộ ra lúc cuộn xuống. Heading `data-s3-heading` dùng revealText, icon ↙ vẽ lại liên tục (CSS), các gạch trượt ra khi lần đầu hiện; gạch chia thẻ kiểu lamalama.com: nền đậm 20%, vạch đậm chạy từ trái theo tiến độ gập của thẻ phía trên. Ảnh trong card trôi parallax trong khung ở mọi khổ màn. Khấc ảnh hiện khi hover ảnh hoặc nút (thẻ đã gập: khấc ở góc trên trái, cao nửa thanh) |
| `data-s4` | section4.js | section 4 nằm dưới màn cuối của section 3 (`margin-top: -100vh`), nền là video toàn màn (`public/assets/section4.mp4`, chưa có thì hiện poster `section4.jpg`; chỉ phát khi section trên màn). Pin 2,5 màn: 1,5 màn đầu (màn đầu section 3 cuộn đi) giữ video; video parallax: trôi lên 0,3 màn trong lúc section 3 cuộn đi (chậm hơn section 3), thêm 0,15 màn lúc ô cửa thu nhỏ (video cao hơn màn 45vh); 1 màn tiếp tấm trắng `.s4-sheet` khép lại (clip-path `path(evenodd)` tính bằng JS): ô cửa là 4 ô bình hành của logo (Figma 445:42321, 572 × 464 ở 1920), khe ngang chỉnh mỏng bằng khe chéo; cả logo (kể cả khe) thu nhỏ như một hình, kiểu preymaker.com/capabilities: lúc đầu phóng to tới mức màn hình nằm gọn trong ô trên phải, tâm phóng là điểm giữa ô đó (đứng yên trên màn), nên phần trắng tràn vào từ các khe phía dưới trái trước rồi mới tới xung quanh; tỉ lệ đổi theo cấp số nhân với scroll (nhịp đều, theo tốc độ cuộn), không mờ dần; co dần về giữa màn, lề trên dưới bằng nhau (Figma 447:42629 màn 1). Hết pin là cuộn tiếp luôn: ô cửa đi lên, cụm tiêu đề section 5 (`.s4-intro`, Figma 462:51482: nền trắng, ngay dưới màn tấm trắng, tagline cách 160, cột 1; tiêu đề + nút ở cột 5–12) trồi lên dưới nó, tiêu đề hiện bằng revealText như heading section 2, 3 khi vào màn (tagline cùng style "[ Về Việt Sơn ]"), ảnh dự án cách 60 bên dưới. Logo đổi màu primary khi nằm trên phần trắng (sự kiện `vs:light`, site.js). Canvas bị ẩn lại khi ảnh đầu của section 5 phủ kín màn |
| `data-s5` | section5.js | ảnh dự án xếp chồng kiểu likova.space: section pin thêm 1 màn cho mỗi ảnh kế, ảnh kế trượt từ dưới lên đè ảnh trước (ảnh bên trong trễ hơn khung: `yPercent -30 → 0`), ảnh trước đứng yên chỉ trôi lên nhẹ (`-8%`); ảnh đầu lúc vào và ảnh cuối lúc ra cũng parallax (±8%); hộp Info (Figma 462:52109: 5 cột, 749 × 575 ở 1920, cách trái-dưới 20, khấc trên phải 88 × 234) nằm trong stage đang pin nên đứng yên, hết pin thì đi cùng ảnh cuối. Hover vùng ảnh: con trỏ "Xem chi tiết" như hero (view-cursor.js, dùng chung với card dự án ở hero), click mở dự án đang hiện. Reduced motion: ảnh cuộn bình thường, hộp được dời theo scroll. Dự án đổi khi ảnh kế qua giữa màn: chữ mờ chéo (khấc giống nhau cho mọi dự án; `NOTCHES` trong section5.js cho phép đổi góc theo dự án). Ảnh cuối có khấc màu canvas ở góc dưới phải (`.s5-step`, Figma 462:52093: cao 111, từ cách hộp 20 tới mép phải) nối vào section 6; khi section cuộn đi, phần bên trái (`.s5-step-l`) trồi lên cho bằng (parallax, transform) thành mép thẳng, như bậc đáy section 2. Nội dung hộp chưa có design: số thứ tự, năm, tên, phạm vi / địa điểm, nút |
| `data-bg` | site.js | màu nền `body` theo section đang ở giữa màn (`surface` / `canvas`; hero giữ `--scene-sky`): khe sub-pixel và overscroll mang màu section xung quanh. Đổi một lần mỗi khi qua ranh giới (onToggle, inline style), section đang pin được đo theo pin-spacer |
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
- [x] Chữ theo Figma (collection Text + text styles): Science Gothic (heading), Space Grotesk (body, số liệu), Space Mono (caption), từ Google Fonts. Token trong `src/styles/global.css` (`--size-*`, `--fs-*`, `--type-*`, `--ls-*`); dùng `font: var(--type-h1); letter-spacing: var(--ls-h1)`. Section 2 là mẫu: tag caption/lg/bold, tiêu đề H1, đoạn văn body/xl, số Display.
- [ ] Ảnh dự án nổi bật: thay bằng ảnh gốc độ phân giải cao (bản hiện tại 345px), cân nhắc dùng `astro:assets` để tối ưu ảnh.
- [ ] Các trang con trong menu (`/ve-viet-son`, `/linh-vuc-hoat-dong`, …) chưa có, hiện sẽ ra trang 404.

## Bảo vệ mã nguồn

- Bản quyền: xem `LICENSE` (độc quyền, không cấp phép sử dụng lại).
- Bản build: chỉ có mã đã nén, không có source map, kèm dòng bản quyền ở đầu file JS.
- Bảng xuất ảnh `?export` tắt hoàn toàn ở bản chính.
- Canvas 3D chặn chuột phải và kéo-thả ảnh.
- Lưu ý: mọi thứ chạy trên trình duyệt đều có thể bị xem bằng công cụ dev; các biện pháp trên chỉ làm khó việc sao chép. Repo GitHub nên để **Private**.
