# vietson-web

## 0.2.5

### Patch Changes

- 4470f4c: About page per review: construction capability certificate in place of the Ministry website notice; years in business worked out from the founding date (22+) on both the home and About pages; factory address written the same everywhere (KCN Việt Hương II). Project mix: its gradient slides up clearly
- 4470f4c: A frosted "Đóng" label follows the pointer over every popup backdrop (letter, video, menu, project detail); section 4's "Khám phá" button works again (section 3's folded cards no longer cover it)
- 4470f4c: Headings: the horn of ơ / ư joins the letter again, as in Figma (those letters from Science Gothic 1.034, self-hosted, 4 KB)
- 4470f4c: Project mix to the updated Figma: Figma's gradient behind it (sliding up on scroll) in place of the grid, thinner round-ended arcs in the new sector colours with a matching dashed ring, gradient water that speeds up at once on hover, shorter centre wording, a live dot that scales with the screen; hovering an arc shows its sector name beside the pointer
- 4470f4c: Project mix: click a sector (arc or row) to show its own figures in the centre; the centre figure at Figma's 112 and always in the disc's middle. Letter popup: the two creases alike
  Project mix background: Figma's gradient with parallax (light as it comes in, lighter as it goes up); its intro plays scrolling down only
  Project mix demo figures made consistent: counts add up to 250 (188 / 38 / 12 / 12 = 75 / 15 / 5 / 5 %), the arcs drawn to scale
- 4470f4c: Section 4: the video card opens out sideways as it comes up (as the project mix); the first two steps fade in and only "Lắp dựng" is uncovered by a primary band; the two paragraphs line up at the top. Project mix: table type to Figma with an underline drawn on hover, figures more even (Factories & warehouses half), narrower gaps, the count replays on every pick. Services: the logistics line is about oversized steel transport and storage; descriptions keep their line breaks on small screens

## 0.2.4

### Patch Changes

- b77a0c7: New About page (/ve-viet-son, /en/about) built on the wireframe: intro over the site video with the video popup, vision / mission / core values, milestones with highlights, capabilities with figures that count up, certificates & key partners with client logos, a closing call (company profile, quote request). The language switch keeps the current menu page. Fix: the page background sync no longer fails when the first section is already in view.
- b77a0c7: Letter popup: the letter comes as paper folded in three and unfolds by itself and keeps its creases, over a lighter blur; no close button (click anywhere or Escape folds it away)
- b77a0c7: Project mix: the checker grid's parallax much gentler (almost still)
- b77a0c7: Project mix: the centre number 16px smaller and regular weight
- b77a0c7: Project mix: hovering the centre raises the water a little and makes it flow faster

## 0.2.3

### Patch Changes

- 607e0bd: Project-mix panel: live grid background with running lights under a shade, dashed ring turning left and data arcs turning right (dashed ring drawn first), moving water in the centre disc. Section 4: gaps matched to Figma; the steps on the video are uncovered by a sliding band and the arrow draws. Project-mix: gaps between the arcs halved, stronger waves and the water fills up as it plays, the live dot pulses, hovering dims the other arcs to a solid shade, the table comes in (title words rise, rules draw, cells rise, figures count up). Section 4: no light line along the top of the pinned video on hi-dpi screens.
- 607e0bd: Project-mix panel restyled to the new Figma (767:15740): perspective-grid background, thin arcs with tick marks, a frosted centre disc with a wave and the "3 projects under way" line, Science Gothic title.
- 607e0bd: Section 4: the video comes up framed 8px with rounded corners and opens to full screen with the scroll once the steps are in (scroll held until they are), closing again scrolling back; shorter pin before the next section. Services: the photo zooms on hover instead of the notch; bottom padding as the sides. Project mix: the ground grid moves with a parallax; wider gap after the live dot; the water never lifts off the disc's bottom.
- 607e0bd: Section 4 rebuilt from Figma 773:17418: lead block (Capabilities & factory) with a hairline, a video that opens out as it comes up with the Design · Fabricate → Erect steps, then the logo-mark sheet. The video and the project-mix panel now open only when scrolling down and stay open when scrolling back up.

## 0.2.2

### Patch Changes

- 294b9c4: Khối "Cơ cấu tỷ trọng & dự án": khi cuộn tới, khung nền (cách trên, trái, phải 8px) giãn từ hẹp (cắt 10% mỗi bên) ra full width theo thanh cuộn, cuộn ngược thì co lại; nội dung (vòng vẽ, số đếm, chữ) chạy lại mỗi lần quay lại khối (như pre-footer của primeasialeather.com). Header bảng: "Profile 2026", "Dự án (258)". Testimonial Việt Hương: "hơn 13 năm" → "hơn 20 năm".

## 0.2.1

### Patch Changes

- 0b3b4bc: E-Profile: nút tải hồ sơ năng lực (PDF), icon tự vẽ lại khi hover, ở footer (cạnh ©), ở rail (trên EN, chữ dọc) và trong menu mở (dưới danh sách trang, trên Dịch vụ) theo Figma 720:19411 và 323:7017. Footer thêm badge ISO 45001 và ISO 9001 cạnh badge Bộ Công Thương, cột giá trị lùi về x 190, khoảng cách link 20.

## 0.2.0

### Minor Changes

- 3b82bca: Hero trang chủ: con trỏ vòng tròn mới (Figma 754:14383) có bóng đèn ở giữa. Bấm vào nền hero để bật/tắt đèn tháp cẩu, ở đầu trang vòng trắng chạy 10 s mỗi lượt và mỗi lượt tự đổi đèn. Bỏ nút "Tháp cẩu". Chữ và thanh tiến trình của hero chạy 7 s một dòng.
- 3b82bca: Section khách hàng: thêm khối "Cơ cấu tỷ trọng & dự án" theo Figma 743:24151 gồm vòng tròn SVG theo số dự án, 250+ ở giữa và bảng lĩnh vực / tỷ lệ / số dự án. Có hiệu ứng vẽ vòng, đếm số, rê chuột để làm mờ các lĩnh vực khác. Logo trang chuyển trắng khi khối tối nằm dưới.
- 3b82bca: Cảnh 3D: thêm liên kết bản mã và bulông ở khung thép, bulông bắt dần vào dầm cuối. Dầm treo trên dây dao động nhẹ. Lưới mặt đất có vệt sáng chạy (rẽ 90° ở giao điểm), hiện dần theo camera.
- 3b82bca: Testimonials tự chuyển sau mỗi 20 s, đường kẻ trên tên người ký là thanh thời gian chạy dần. Rê chuột vào trích dẫn hoặc tên cũng hiện con trỏ "Xem thư", bấm để mở thư. Tăng khoảng cách trên và dưới hàng logo khách hàng lên 1,5 lần.

### Patch Changes

- 3b82bca: Footer theo Figma 720:19411. Thanh dưới cùng canh theo các cột, có nút lên đầu trang (vẽ lại khi hover), "Điều khoản & Điều kiện", "Quyền riêng tư", ORYON có gạch chân chạy. Badge Bộ Công Thương nền trong suốt, không có link. Địa chỉ nằm 1 dòng. Logo lớn không còn là link. Lớp phủ nhạt hơn. Vệt sáng trên đường kẻ màu trắng, thỉnh thoảng xanh lá, chạy chậm hơn, tối đa 3 vệt cùng lúc.
- 3b82bca: Cuối trang chủ: chữ "Cùng dựng công trình tiếp theo của bạn." chỉ hiện khi section phủ kín màn hình, trang dừng lại đến khi chữ hiện xong. Khi footer trượt lên, lưới phối cảnh lùi sâu vào trong rồi mới đi lên, không còn khoảng hở.
- 3b82bca: Preloader 3D: cảnh mở đầu ép phẳng phối cảnh (camera lùi xa, góc nhìn hẹp) để ngôi nhà nhìn thẳng và cân với màn hình, sau đó trở về góc nhìn thường khi vào hero.
- 3b82bca: Sửa sau khi rà soát code. Popup thư luôn mở đúng khách hàng đang hiển thị, kể cả khi bấm trong lúc đang chuyển. Testimonials tạm dừng tự chuyển khi rê chuột hoặc dùng bàn phím trong phần trích dẫn. Trình đọc màn hình chỉ đọc tiêu đề hero đang hiển thị. Bảng biểu đồ giữ các ô thẳng hàng khi tên lĩnh vực xuống dòng.
- 3b82bca: Mượt hơn khi cuộn: bỏ hai selector :has() bao cả trang (thay bằng class has-scene trên body), số đếm cập nhật tại chỗ thay vì tạo text node mới mỗi frame, con trỏ hero chỉ hit-test khi hero còn trên màn hình.
- 3b82bca: Section dự án nổi bật: bỏ khấc ở hộp thông tin và bậc khoét ở ảnh cuối, cạnh dưới giờ thẳng. Nút đóng popup chi tiết dự án có cỡ giống popup thư.
- 3b82bca: Chỉnh bố cục theo Figma: card dịch vụ (ảnh 3:2, khoảng cách 32), section 4 gộp hai câu và hiện từng chữ, video có parallax, khoảng cách dọc theo màn hình. Menu, rail và popup co theo kích thước màn hình, cỡ chữ tối thiểu 13px.
