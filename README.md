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
  assets/            ảnh, video, logo, icon (phục vụ nguyên trạng tại /assets/...; chi tiết ở mục "Ảnh & video")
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
      FeaturedProjects.astro slide mini "Việt Sơn nổi bật" góc dưới trái hero + nút cuộn (nội dung: src/data/hero-slides.ts)
      SectionIntro.astro     section 2 "Về Việt Sơn": heading, logo khách hàng, cột mốc
      SectionCapabilities.astro section 3 "Dịch vụ": tiêu đề + 4 thẻ dịch vụ lần lượt mở theo scroll (Figma 404:22519)
      Section4.astro          section 4: nền trong suốt = canvas 3D của hero, tấm trắng có ô cửa bậc + tiêu đề section 5 (Figma 441:41389)
      Section5.astro          section 5: dự án tiêu biểu, trình chiếu (ảnh toàn màn xếp chồng + hộp Info; tất cả featuredProjects, hiện 4)
      Section6.astro          section 6: vùng trong suốt, cuộn qua thì khung thép sân vận động tự lắp dựng (stadium-scene.js)
  scripts/
    gsap-setup.js    đăng ký plugin GSAP một lần, tạo ScrollSmoother, khoá/mở cuộn
    scroll-limit.js  giới hạn tốc độ bánh xe chuột trong hero: cuộn mạnh (MX Master quay tự do) không bỏ qua hero; tới lúc dầm cuối đặt xong tối đa cả hero / 3 s, sau đó giới hạn nới dần (tới ×10) nên cuối hero cuộn trở lại nhịp thường và chạy tiếp vào section 2 (home.js `HERO_MIN_S`, `HERO_FREE`)
    site.js          chuyển động chung: mở/đóng menu, intro, logo thu nhỏ, ẩn logo khi cuộn xuống
    home.js          riêng trang chủ: slide mini ở hero, chuyển cảnh bậc thang lên section 2, khởi động cảnh 3D
    section2.js      hiệu ứng section 2: heading reveal (revealText), cột trái sticky, số chạy, logo
    section3.js      section 3: trồi lên nhanh hơn trang, pin, các thẻ xếp chồng: thẻ trên cùng gập thành thanh, ảnh nhỏ dần
    section4.js      section 4: pin, preloader 3D chạy lại theo scroll, tấm trắng khép lại thành ô cửa
    view-cursor.js   con trỏ "Xem chi tiết" đi theo chuột (ảnh section 5, popup video)
    section5.js      section 5: pin, ảnh kế trượt lên đè ảnh trước, đổi dự án + khấc hộp Info
    scene/
      config.js      mọi thông số chỉnh được của cảnh 3D (màu, kích thước, thời gian, mốc scroll, camera)
      hero-scene.js  dựng cảnh Three.js và vòng render (tòa nhà + mối nối bản mã/bulông, tháp cẩu, preloader, cẩu tự lắp 4 dầm khi để yên / phím V / click, Reset, camera theo scroll)
      export-panel.js  bảng xuất ảnh PNG của cảnh 3D (mở trang với ?export)
  data/
    navigation.ts    menu: đường dẫn + nhãn vi/en (một nguồn cho rail và menu)
    projects.ts      dự án nổi bật
    hero-slides.ts   5 slide mini ở hero (tiêu đề, ảnh, 2 dòng chú thích, link)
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
- **Rail (Figma Menu 459:50063):** rộng 60 ở 1920 (`--rail` = 60/1920 chiều rộng màn, tối thiểu 40px; icon, burger, padding trong rail co theo `--rk` = min(`--k`, rail/60); chỉ scale theo chiều rộng như grid, để cột luôn khớp Figma dù màn cao bao nhiêu; nút menu 60, burger 40 × 16, ô EN / Zalo / điện thoại / Facebook vuông 60, icon 24, CTA 255 bằng khối CTA của panel mở, chữ trên mũi tên dưới (space-between)); panel mở 606 = 546 + cột phải 60, rộng theo tỉ lệ 606/1920 của chiều rộng màn (374 ở 1185), chữ và khoảng cách trong panel co theo `--pk` (logo 140 × 32 trong hàng 60, link cao 70, Dịch vụ 181, CTA 255 rộng 446 + 60 (thụt `--cta-in` = 100 ở 1920), hàng giờ 60 thụt đúng nửa độ thụt của CTA để bậc giữa nằm chính giữa, mũi tên 60, X 32). MENU / ĐÓNG dùng body/md. Chỉ Default và Open (không thu gọn khi cuộn); stroke trái chỉ hiện cạnh section nền trắng (class `.rail-edge` trên section). Mũi tên CTA vẽ một lần khi rail vào; mở menu thì xoá đi và mũi tên lớn của panel vẽ lại, đóng thì ngược lại. Mở menu: các dải bậc thang (clip-path) mở dần từ phải, nội dung đứng yên (không trượt); nút menu biến thành nút đóng (màu nút lúc đang hover → xanh lá, 2 vạch burger xoay thành X; hover trong panel tắt tới khi chuột di chuyển, class `.is-fresh`), MENU → ĐÓNG cuộn từng chữ cái lên (mỗi chữ trượt trong mặt nạ riêng, so le), lá cờ đẩy ô EN sang trái, mũi tên CTA của rail bay lên và phóng to thành mũi tên lớn của panel (FLIP) trong khi vẽ lại; đóng thì ngược lại: X về burger, chữ cuộn xuống, cờ trượt ra, mũi tên thu về, rồi các dải rút về (site.js `morph`).
- **Logo:** thu nhỏ trong 520px đầu (theo cuộn mượt); trang chủ giữ logo suốt phần hero 3D, chỉ khi phần trắng của section 2 (cột bậc thang cao nhất) lên cách mép dưới logo 12% chiều cao màn thì cuộn xuống mới ẩn (từ đó về sau cũng vậy), cuộn lên hiện lại (trang khác: ngay sau 520px). Ẩn và hiện dùng hiệu ứng như hero hiện lại khi đóng menu: mặt nạ mở từ trên xuống trong lúc logo nhô lên 32px vào chỗ (0,9 s, power3.out); ẩn thì ngược lại, logo trượt lên 32px trong khi mặt nạ khép lên mép trên (0,5 s).
- **Màn rộng hơn 1920 (2K, 4K).** `--u` = 1px tới 1920, lớn dần theo chiều rộng phía trên; cỡ chữ (`--fs-*`), lề `--pad`, gutter `--gut`, rail, logo khi thu nhỏ và các offset dính (section 2: 136, section 3: 96) đều nhân theo, nên màn lớn giữ đúng tỉ lệ 1920. Dưới 1920 không đổi. Cỡ chữ không còn trần ở giá trị Figma.
- **Line-height body (Figma):** xl 120%, lg / md / sm 130% (`--lh-body-*` trong global.css).
- **Màu chỉ lấy từ biến.** Bộ biến `--color-*` trong `src/styles/global.css` trùng tên với Figma variables (collection "Color", ví dụ `color/text/heading` → `--color-text-heading`). Không viết mã màu trực tiếp trong CSS; đổi màu thì sửa giá trị biến (và Figma). Ngoại lệ: màu riêng của logo, logo khách hàng, icon Zalo / điện thoại / Facebook, và cảnh 3D (`scene/config.js`, `--scene-sky`).
- **Preloader chỉ ở trang chủ, chỉ lần đầu vào web (trong tab) hoặc khi tải lại cả trang.** Script inline trong `<head>` (BaseLayout, prop `preloader` do HomePage truyền) quyết định trước khung hình đầu: `window.__vsPreload`, class `vs-pre` / `vs-enter` trên `<html>`. Các lần đến khác (bấm link từ trang khác, back / forward, trang 404…) không chạy preloader: cảnh 3D hiện ngay ở trạng thái cuối và một tấm màn màu trời (`.pt`, global.css) phủ trang rồi trượt lên khỏi màn (site.js, GSAP). Sau này sẽ thay bằng page transition riêng.
- **Popup video (VideoModal.astro + video-modal.js), hiện không gắn vào trang nào** (section 3 đã bỏ nút Play, video phát ngay trong khung ảnh; gắn lại: thêm `<VideoModal slot="fixed">` vào trang + `initVideoModal()`, nút nào có `data-video` sẽ mở popup): mở thì khung video trượt từ dưới lên, đóng thì trượt xuống; âm lượng mặc định 60%. Lớp phủ: #000 15% + làm mờ nền 4px (`backdrop-filter`). ScrollSmoother tự cuộn tới bất kỳ phần tử nào nhận focus (`focusin` trên window), nên popup chặn `focusin` của nó và nút Play không nhận focus khi bấm chuột, nếu không trang sẽ nhảy.
- **Tôn trọng `prefers-reduced-motion`.** Khi bật: không cuộn mượt, không preloader, chuyển động gần như tức thì.

## Ảnh & video

Thay ảnh / video: **chép file mới đè lên đúng tên và đuôi file cũ** (riêng ảnh dự án chỉ cần đúng tên `thumb`), không phải sửa code. Ảnh hiện theo kiểu `cover` (cắt cho đầy khung), nên kích thước khác bản cũ vẫn hiện đúng.

```
public/assets/
  ui/                       dùng toàn site: logo.svg, logo-blue.svg, icons/ (zalo, phone, facebook)
  projects/                 dùng chung (hero trang chủ, section 5, sau này trang Dự án)
    fashion-garments/         thumb.jpg (1920px, ~470 KB): ảnh bìa duy nhất của dự án, dùng ở mọi chỗ (card hero, ảnh toàn màn section 5)
    nam-phuong/               ảnh ngang, nên 2560×1440, ≤ 500 KB; đuôi jpg / webp / png / avif đều được (tự nhận lúc build)
    behn-meyer/
    kho-logistics/            dự án thứ 4 (chỉ ở section 5): TẠM, tên / thông tin lấy từ bản Figma, ảnh tạm (khung thép cũ), thay bằng dự án thật
  home/                     trang chủ, theo section
    s1-hero/slides/           01.jpg … 05.jpg: ảnh slide mini ở hero (16:10, ≥ 480×300), hiện là ảnh tạm
                              01.mp4 … 05.mp4: video của slide (có thì thay ảnh, ảnh làm poster): H.264 480×300 (16:10), 5 s, không tiếng,
                              loop liền, ≤ 400 KB; hiện là video demo (zoom chậm ảnh tạm)
    s2-about/clients/         logo khách hàng (SVG)
    s3-services/              01.jpg … 04.jpg: ảnh thẻ dịch vụ 1 → 4, nên 1600×1600 (= thumbnail của video thẻ đó)
                              01.mp4 … 04.mp4 (tùy chọn): video không tiếng, loop, phát ngay trong khung ảnh (ảnh làm poster),
                              chỉ khi khung lớn hơn 85% cỡ mở và đang trên màn (section3.js); không có mp4 thì chỉ hiện ảnh
                              Hiện là video demo (zoom chậm ảnh thẻ, 1280×720, 8 s), thay bằng video thật cùng tên. Ảnh tạm: 01 nhà máy (giữ), 02 khung thép đang dựng (ảnh dự án Kho logistics), 03 flycam nhà máy (Fashion Garments), 04 trong kho (Nam Phương)
    s4-video/                 video.mp4 (H.264, 1920×1080, không tiếng, ≤ 8 MB) + poster.jpg (khung hình đầu, hiện khi video chưa tải)
                              video.mp4 hiện là demo (zoom chậm poster, 10 s); bản preview iStock có watermark để ở .local-assets/ (không commit)
```

- Dự án mới: tạo thư mục `public/assets/projects/<tên-dự-án>/` với một file `thumb.*`, rồi thêm mục trong `src/data/projects.ts` (`slug` = tên thư mục).
- Trang mới: thư mục `public/assets/<trang>/s<số>-<tên>/`, ví dụ `public/assets/about/s1-hero/`.
- Tên file viết thường, không dấu, không khoảng trắng.
- Trình duyệt giữ cache `/assets/` 1 giờ (+ stale-while-revalidate 1 ngày, vercel.json): sau khi deploy ảnh ghi đè, khách quen có thể còn thấy ảnh cũ tối đa 1 giờ (hard reload là thấy ngay). vercel.json cũng đặt các header bảo mật cơ bản (nosniff, Referrer-Policy, X-Frame-Options, Permissions-Policy).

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
| `.s2-fill`, `.s4-fill` | section2.js, section4.js | quy tắc chung cho gạch kẻ nội dung (gạch chia cột mốc section 2, gạch hàng mô tả ở cụm tiêu đề section 5) giống gạch section 3: nền đậm 20% trượt ra 1 lần, vạch đậm chạy từ trái theo scroll khi gạch đi từ 95% lên 45% màn (cuộn ngược thì chạy lùi) |
| `data-s2-stairs`, `data-s2-copy`, `data-s2-fade` | section2.js | lưới logo, đoạn mô tả, phần tử hiện dần |
| `data-s2-sticky` | section2.js | cột trái (tagline + tiêu đề + lưới logo); dòng đầu đoạn mô tả ngang dòng đầu tiêu đề (đỉnh chữ hoa, không phải tagline; section2.js đo lại mỗi lần resize), cuộn lên cùng section rồi dính cách mép trên 48; chỉ khi logo hiện lại lúc đang dính (cuộn ngược lên) thì khối tiêu đề dịch xuống 84 chừa chỗ cho logo |
| `data-s3` | section3.js | section 3 nối sau section 2 (Figma 426:36903, card 426:36719 Default / Scale). Màn rộng: section cuộn vào đúng nhịp trang (không parallax lúc vào); khi danh sách lên tới 84px (= lề 20 + 2 × 32, ở 1920) thì `.s3-inner` pin (bên trong section để trigger màu logo phủ cả đoạn pin) 0,6 màn cuộn cho mỗi thẻ (gần nhịp cuộn tự nhiên; mở đầu chậm một chút rồi gập nhanh, chậm dần lúc cuối): thẻ trên cùng đứng yên và gập thành thanh (tên + nút giữa một hàng 60px hoặc cao bằng 2 dòng tên, + 32 + gạch: 93 / 103 ở 1920 × 1080; các thẻ cách nhau 32, Figma 523:64081; ảnh co từ góc trên trái còn 3 / 4 / 5 cột, bị cắt theo thanh), các thẻ dưới đi lên theo scroll; xong thẻ đó thì thẻ kế dính dưới thanh và gập tiếp; thẻ cuối luôn mở rồi section cuộn tiếp. Từ lần gập thứ 2, cả chồng thẻ trượt lên nhẹ mỗi lần gập, theo đúng nhịp gập, để đoạn pin không bị đứng im; tới cuối, thanh trên cùng cách đỉnh màn đúng bằng lề 2 bên (84 → 20 ở 1920, 32px mỗi lần gập); 4 thẻ vẫn nằm trong một màn. Thẻ mở: ảnh 3:2 (902 × 600 ở 1920) chiếm phần còn lại, 16, (khoảng cách giữa thẻ, padding dưới thẻ (32) và độ trượt (32) nhân `--sk` = min(rộng/1920, cao/1080): đúng số Figma ở 1920 × 1080, nhỏ lại trên desktop nhỏ / thấp, lớn lên trên màn to; ảnh thu nhỏ theo chiều cao còn lại dưới các thanh đã gập, `--s3-media-w` do section3.js tính lúc refresh, để thẻ đang mở luôn nằm trọn trong màn), cột chữ 6 cột: tên (H4) + mô tả (body/md, 3 cột) ở trên, số (Display 20%) + nút ở dưới. Lúc bắt đầu gập chậm hơn một chút (power2.out trên x^1.6, kiểu edifis.ca) để kịp xem video của thẻ đang mở. Khi gập: tên vào giữa hàng, số + nút đi lên (nút vào giữa hàng), mô tả và số mờ dần. Layout luôn là "tất cả mở" (reduced motion và màn ≤900 giữ nguyên), các trạng thái vẽ chỉ bằng transform (mặt nạ: `.s3-clip` dịch lên, `.s3-in` dịch xuống bằng nhau, overflow hidden); chiều cao section cắt bớt bằng margin âm đo lúc refreshInit. Click hoặc Tab tới thẻ đã gập → cuộn về chỗ thẻ đó còn mở; nút "Xem chi tiết" là link trùng nên `tabindex=-1` + `aria-hidden`. Tên, mô tả fade lên chậm (1,6s) một lần khi thẻ lần đầu lộ ra lúc cuộn xuống. Heading `data-s3-heading` dùng revealText, icon ↙ vẽ lại liên tục (CSS), các gạch trượt ra khi lần đầu hiện; gạch chia thẻ kiểu lamalama.com: nền đậm 20%, vạch đậm chạy từ trái theo tiến độ gập của thẻ phía trên; gạch dưới heading cũng vậy, vạch đậm chạy theo scroll khi nó đi từ 95% lên 45% màn. Heading cách mép bậc thang phía trên 350 (ở 1920). Ảnh trong card trôi parallax trong khung ở mọi khổ màn; lần đầu mép khung ảnh vào màn, ảnh hiện kiểu reveal của GSAP: lớp ảnh kéo lên từ dưới khung như rèm trong khi ảnh bên trong dịch ngược xuống (ảnh đứng yên, mép lộ dần), đồng thời thu từ 1,25 về 1 (1,4 s, power3.inOut, một lần, không theo nhịp cuộn; IntersectionObserver vì thẻ di chuyển bằng transform trong pin). Khấc ảnh hiện khi hover ảnh hoặc nút: cắt thẳng vào ảnh bằng clip-path (`--nb` / `--nt` chuyển động), không phải ô màu nền đè lên, nên không lộ mép ảnh ở vị trí lẻ pixel (thẻ đã gập: khấc ở góc trên trái, cao nửa thanh) |
| `data-s4` | section4.js | section 4 nằm dưới màn cuối của section 3 (`margin-top: -100vh`), nền là video toàn màn (`public/assets/home/s4-video/video.mp4`, chưa có thì hiện `poster.jpg` cùng thư mục; chỉ phát khi section trên màn). Pin 5,5 màn: 1,5 màn đầu (màn đầu section 3 cuộn đi) giữ video; **3 màn chữ trên video** (Figma 492:61583 khung 2–7, `SAY_VH`, scrub cả 2 chiều): lớp phủ #010B13 lên 30% rồi 74%, câu 1 "Tự thiết kế, tự gia công, tự lắp dựng / kết cấu thép công nghiệp *từ năm 2004.*" hiện từng chữ kiểu telescope.fyi (mỗi chữ mờ → rõ và trồi lên nửa chiều cao, chữ sau trễ một nhịp; ra thì các chữ trồi tiếp và mờ đi, nhịp nhanh hơn), giữ, ra nhường câu 2 "Mọi cấu kiện, từ bản vẽ đến công trường, / đều bắt đầu từ *chính nhà máy này.*", giữ, ra; lớp phủ về 30% rồi 0 (chữ Space Grotesk bold 64 ở 1920, co giãn theo bề ngang màn như design (`64/1920 × 100vw`, tối thiểu 24px; không chặn ở 1920 như `--u`), line-height 1.2, giữa màn, phần cuối xanh `--color-text-highlight`; nội dung `s4.say1/2` trong i18n, `\n` xuống dòng, `*…*` tô xanh; reduced motion: không hiện); video phủ kín khung (toàn màn trừ rail, cao 116% để có chỗ trôi), không zoom; trong lúc section 3 cuộn đi chỉ trôi lên 8% chiều cao màn (parallax), rồi đứng yên; kể cả khi ô cửa sổ khép vào video cũng giữ nguyên kích thước (không thu nhỏ: `ZOOM` 0 trong section4.js); hết pin, khi ô cửa cuộn lên, video bị giữ lại (chỉ trôi lên 20% nhịp trang, `LEAVE`), không đi theo ô cửa; rồi 1 màn tấm trắng `.s4-sheet` khép lại (clip-path `path(evenodd)` tính bằng JS): ô cửa là 4 ô bình hành của logo (Figma 445:42321, 572 × 464 ở 1920), khe ngang chỉnh mỏng bằng khe chéo; cả logo (kể cả khe) thu nhỏ như một hình, kiểu preymaker.com/capabilities: lúc đầu phóng to tới mức màn hình nằm gọn trong ô trên phải (giữa ô ở giữa màn), rồi độ lệch giảm nhanh (bình phương theo tỉ lệ) nên ô cửa thu về giữa màn chứ không trôi từ góc trên trái; tỉ lệ đổi theo cấp số nhân với scroll (nhịp đều, theo tốc độ cuộn), không mờ dần; co dần về giữa màn, lề trên dưới bằng nhau (Figma 447:42629 màn 1). Hết pin là cuộn tiếp luôn: ô cửa đi lên, cụm tiêu đề section 5 (`.s4-intro`, Figma 462:51482: nền trắng, ngay dưới màn tấm trắng, tagline cách 160, cột 1; tiêu đề + nút ở cột 5–12) trồi lên dưới nó, tiêu đề hiện bằng revealText như heading section 2, 3 khi vào màn (tagline cùng style "[ Về Việt Sơn ]"), ảnh dự án cách 60 bên dưới. Logo đổi màu primary khi nằm trên phần trắng (sự kiện `vs:light`, site.js). Canvas bị ẩn lại khi ảnh đầu của section 5 phủ kín màn |
| `data-s5` | section5.js | dự án tiêu biểu (Figma 480:57277), chỉ 1 chế độ xem: trình chiếu, gồm mọi dự án trong `featuredProjects` (4; hero chỉ lấy 3 dự án đầu). Cụm tiêu đề ở cuối section 4 (Figma 485:58927): cách mép dưới cửa sổ 636 tới dòng đầu (× min(rộng/1920, cao/1080); CSS tự trừ phần khoảng trống dưới cửa sổ trong màn, `--s4-mark-below` do section4.js đặt), tagline + tiêu đề + nút, cách 180 (co theo min(rộng/1920, cao/1080), cả 160 phía trên) tới hàng kẻ "Nổi bật /04" + 2 đoạn mô tả (body/md, chung cột 5–12, cách 48); 2 đoạn mô tả đậm dần theo scroll như đoạn mô tả section 2 (`fillText` trong section2.js, quy tắc chung cho đoạn văn: chỉ chạy 1 lần, cuộn ngược không nhạt lại), dưới hàng kẻ cách ảnh bằng lề 2 bên (20). ảnh xếp chồng kiểu likova.space, section pin thêm 1 màn cho mỗi ảnh kế, ảnh kế trượt từ dưới lên đè ảnh trước (ảnh bên trong trễ hơn khung: `yPercent -30 → 0`), ảnh trước chỉ trôi lên nhẹ (`-8%`); ảnh đầu lúc vào gần như đứng yên làm nền (giữ lại 70% quãng cuộn, `ENTER_HOLD`, chỉ trôi lên 30% nhịp trang: khung đi lên mở dần ảnh ra), ảnh cuối lúc ra parallax +8%. Hộp Info (Figma Infor/1 462:52109 / 508:63425: 4 cột, 596 × 480 ở 1920, nền heading, cách trái-dưới 20, khấc dưới phải 40 × 256, padding 48, progress → tên 32) nằm trong stage đang pin: trên cùng thanh progress (1 đoạn / dự án, cách 4, chạy theo scroll như ở hero, cuộn ngược thì lùi; dự án hiện = đoạn đang chạy), rồi tên dự án (body/xl); phía dưới (tránh khấc) hàng "Thông tin · ’năm" (caption/md 50%) và các dòng thông tin (`facts` trong projects.ts, body/sm/medium; diện tích ghi "Dự án 4,5 ha") mỗi dòng có đường kẻ trắng 40% phía trên, cách 12, không kẻ dưới dòng cuối. Không còn tên khách hàng và số thứ tự. Đổi dự án thì chữ mờ chéo. Bấm ảnh hoặc tên dự án → popup chi tiết (ProjectDetail.astro + project-detail.js, Figma 487:59637): panel trắng 1228/1920 sát phải, cao cả màn, trượt vào theo bậc thang như menu, nền #02172A 20% + blur 10, trang và cảnh 3D trượt sang trái (27% bề rộng panel, ≈ 333 như menu); dưới cùng nhãn "3D view" + khung ảnh 388 cao (cách 20 hai bên và đáy; tạm là ảnh dự án, sau là mô hình 3D), phần trên còn trống chờ nội dung; đóng bằng nút X xanh (giống nút đóng menu: ô vuông cỡ rail, X 32 co theo `--pk`), Esc hoặc bấm ra nền; rê chuột trên nền thì nhãn kính "Đóng" đi theo con trỏ (view-cursor.js, `.fp-cursor--pd`). Ảnh cuối có khấc trong suốt góc dưới phải (cao 111, 60% bên phải, `--step-h`; clip-path trên ảnh cuối, các ảnh bên dưới được khoét cùng chỗ trong lúc ảnh cuối trượt vào), nhìn xuyên thấy cảnh 3D của section 6 (canvas hiện từ lúc khấc vào màn; section 5 không có nền); khi section cuộn đi, mép dưới phần trái (cả hộp Info) bị cắt dần lên cho bằng khấc (clip-path trên `.s5-slides`), cũng trong suốt. Con trỏ "Xem chi tiết" (nền #063255 30% + blur 28, `.fp-cursor--s5`), click mở popup chi tiết. Reduced motion: ảnh cuộn bình thường, hộp được dời theo scroll |
| `.s6` | scene/stadium-scene.js (+ stadium-config.js) | section 6: nối thẳng sau ảnh cuối section 5, `.s6-scene` trong suốt (cao `STADIUM.height` = 4,5 màn), canvas riêng `#scene6` (fixed, HeroScene.astro, style inline) hiện từ lúc khấc trong suốt của section 5 vào màn. Khung thép sân vận động (ảnh Tekla khách gửi) dựng bằng code, cùng chất liệu/ánh sáng với hero (look nâng cấp: thép mờ, RoomEnvironment, lưới nền, sương mù): theo ảnh công trình thật: mặt bằng chữ D (đầu trái thẳng, đầu phải bán nguyệt), tầng trệt để trống (cột), dầm vòng ở 7 / 11,5 / 16 + vòng mép trên dày ở 20, lưới cột + dầm sàn bên trong; khán đài móng ngựa dọc mặt sau và quanh đầu phải (mép ngoài cao dần về phía sau, tường sau có giàn); mái vòm phía trước gồm các vòm lệch (đỉnh ở 60% từ trước ra sau) + xà gồ + giằng chéo, đầu phải khép bằng sườn quạt xuống mép trong khán đài; đầu trái 2 vòm nhọn (gothic) cao / thấp lệch nhau, mỗi vòm 4 lớp sâu, và ban công cong 2 tầng. Cuộn từ đỉnh section tới cuối: móng → cột mọc lên → dầm sàn, dầm vòng → giằng mặt đứng → khán đài → vòm mái rơi vào lần lượt từ trái sang phải, 2 vòm nhọn → vòm cuối (đầu đoạn bo phải) sáng xanh #59B956 khi đặt rồi về màu thép, sườn đầu phải khép lại; camera kiểu likova (`STADIUM.camera.shots`): mỗi chỉ số một góc cận vào phần đang lắp (móng/cột: thấp ở góc trước-trái; sàn/vòng/khán đài: lia dọc mặt trước; vòm mái + vòm nhọn: cao từ sau đầu trái; vòm cuối xanh: từ đầu phải, giữ tới khi xanh xong rồi lùi về đúng góc ảnh công trình thật), trong đoạn thì trôi chậm, 30% cuối đoạn lia mượt sang góc kế; chuột xoay nhẹ. Mọi cấu kiện là instance của 8 InstancedMesh, chỉ ghi lại ma trận khi scroll đổi; chỉ render khi đang hiện và có thay đổi. Phía trên cảnh, kiểu likova.space (section6.js, dữ liệu `src/data/section6.ts`, hiện là số liệu tạm): lớp cao 1 màn pin suốt section, đường kẻ ngang giữa màn chia 1 đoạn / chỉ số (cách 16), mỗi đoạn đầy dần theo phần scroll của nó (trắng trên nền trắng 20%, cả hai chiều); dưới đường kẻ: nhãn caption/lg viết hoa bên trái, số Display bên phải (có thể kèm nhãn trước số, như "Quý 3 năm"); đổi chỉ số thì từng chữ / từng chữ số của cái cũ trượt lên khỏi mặt nạ, cái mới trượt vào từ dưới (cuộn ngược thì ngược lại); trước khi đỉnh section chạm đỉnh màn thì chưa hiện chỉ số nào. Giới hạn tốc độ: cảnh, camera và chỉ số theo scroll nhưng không nhanh hơn `STADIUM.maxRate` (0,16 / s: cả section ≥ 6 s, mỗi chỉ số ≥ 1,5 s; section cao 6 màn), cuộn mạnh vẫn chạy đủ từng bước (không dùng snap: ScrollSmoother trễ làm snap kéo ngược người dùng). Lớp phủ đen 20% trên cảnh (`#scene6-shade`, `STADIUM.shade`), dưới chữ. Kết: khung thép → công trình thật: tỉ lệ khung (mặt bằng dài 180 từ x −75, khán đài đầu phải rộng 28, dải mái phẳng 6 phía trước) và góc camera cuối (az 102, el 33, fov 42) khớp ảnh `public/assets/home/s6/stadium.webp`; camera tới góc đó ở 95% tiến độ, rồi ảnh (`#scene6-photo`, HeroScene.astro, style inline) hiện dần đè lên khung từ 94% → 99% (`STADIUM.photo.fade`), lớp đen đậm dần lên 45% để chữ trắng đọc được trên mái trắng. Ảnh nằm trong vùng trái rail, `object-fit: cover`; fov của góc cuối tính theo chiều cao ảnh hiển thị nên khung và ảnh trùng nhau ở mọi tỉ lệ màn hình; ở góc cuối chuột không xoay cảnh. Reduced motion: dựng xong sẵn, camera toàn cảnh, chỉ số đổi tức thì. Hero không còn chạy lại ở đây (initHeroScene không nhận `outro`; code outro trong hero-scene.js để nguyên, không dùng) |
| `data-bg` | site.js | màu nền `body` theo section đang ở giữa màn (`surface` / `canvas`; hero giữ `--scene-sky`): khe sub-pixel và overscroll mang màu section xung quanh. Đổi một lần mỗi khi qua ranh giới (onToggle, inline style), section đang pin được đo theo pin-spacer |
| `.s2-steps` | home.js | 5 cột bậc thang (thứ tự kiểu bfv-bp.webflow.io): cột giữa lên trước, dẫn trước 0,55 màn ngay khi vào màn (`AHEAD`); cột giữa giữ (thậm chí nới thêm) khoảng dẫn gần hết hành trình rồi mới nhả ở đoạn cuối, nên mép khép muộn, sát đỉnh màn; 2 cột kế bên đuổi kịp nó trong 85% đầu (`GAP_IN` 0,25 màn); 2 cột ngoài đuổi kịp từ 35% tới cuối (`GAP_OUT` 0,2 màn); khép thành mép thẳng khi đỉnh section chạm đỉnh màn hình. Lớp `.s2-steps` cao hơn section 60vh; logo đổi màu sớm hơn (`data-theme-start="22vh"`); nội dung đi sau một nhịp (`--s2-pad-top`) |
| `data-feat-in`, `#fp` | home.js, site.js | slide mini ở hero (Figma 338:8109). Theo Figma 337:8086 (×`--k`): rộng 902, "Slide ‘2026" + số thứ tự, 16, ảnh 240 × 150 (16:10, cắt vừa khung; mép trái thẳng đoạn progress thứ 2), 64, tiêu đề (body/md/medium) + chú thích 1 dòng là dịch vụ (caption/lg 80%, không xuống dòng); thanh progress 5 đoạn cao 1px phía trên, cách 40. Cả khung là link. Tự chạy 5 s/slide, cuộn xuống thì progress chạy theo scroll; ở đầu trang cuộn lên (wheel) thì slide lùi ngược, không giới hạn (vòng lại slide 5, 4…). Đổi slide: số thứ tự, tiêu đề, chú thích trượt theo dòng (tới: lên, lùi: xuống), luôn cùng một nhịp; đang chạy mà slide lại đổi (cuộn nhanh) thì chờ xong rồi chạy thẳng tới slide mới nhất, bỏ qua các slide giữa, nên chữ không đè nhau; ảnh vẫn đổi ngay. Hover cả khung: chính mũi tên cạnh tiêu đề chạy từ chỗ của nó tới con trỏ rồi đi theo chuột, tới nơi thì vẽ lại liên tục (vòng lặp) (`#fp-pointer` thế chỗ đúng vị trí nó), nhãn kính "Xem chi tiết" hiện bên phải; rời chuột thì mũi tên chạy về cạnh tiêu đề; con trỏ mặc định ẩn (`a.fp-card { cursor: none }`, chỉ ở đây). Mỗi slide có video 5 s (`0n.mp4`) thì phát từ đầu khi slide hiện, dừng khi slide đã bị che, dừng khi dải ẩn đi; reduced motion chỉ hiện poster. Tiêu đề `text-wrap: balance` (không rơi 1 chữ), mũi tên căn giữa dòng 1. Ảnh/video tạm trong `public/assets/home/s1-hero/slides/` |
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
| Mở menu | cảnh 3D và toàn bộ nội dung trang trượt sang trái 55% bề rộng panel (`MENU_PUSH`, 333 ở 1920), luôn nằm sau panel nên không lộ nền thừa bên phải; cả 2 chiều đều tăng tốc và hãm mượt, không khựng: mở thì khởi động êm (power2.inOut, 0,9s) sau panel một nhịp, đóng thì đi ngay và trôi êm về chỗ (power3.out, 0,6s); lớp phủ tối 20% + blur 8px |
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
- [ ] Ảnh thật: ảnh dự án đúng của từng dự án (behn-meyer mới 1024×1024, bị phóng to ở section 5; kho-logistics là ảnh tạm), ảnh riêng cho 4 thẻ dịch vụ (đang cùng một ảnh), video section 4. Cân nhắc `astro:assets` để tối ưu ảnh.
- [ ] Các trang con trong menu (`/ve-viet-son`, `/linh-vuc-hoat-dong`, …) chưa có, hiện sẽ ra trang 404.

## Bảo vệ mã nguồn

- Bản quyền: xem `LICENSE` (độc quyền, không cấp phép sử dụng lại).
- Bản build: chỉ có mã đã nén, không có source map, kèm dòng bản quyền ở đầu file JS.
- Bảng xuất ảnh `?export` tắt hoàn toàn ở bản chính.
- Canvas 3D chặn chuột phải và kéo-thả ảnh.
- Lưu ý: mọi thứ chạy trên trình duyệt đều có thể bị xem bằng công cụ dev; các biện pháp trên chỉ làm khó việc sao chép. Repo GitHub nên để **Private**.
