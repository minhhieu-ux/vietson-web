import type { Lang } from '../i18n';
import { yearsInBusiness } from './company';

/**
 * About page (Về Việt Sơn, /ve-viet-son · /en/about): every text of the page, vi / en.
 * Structure (user, Figma wireframe 794:31680 "V5 / 05 — Về chúng tôi"): intro + video, vision / mission / core values,
 * milestones, capabilities, certificates & partners, closing call. Figures as on the home page (demo, real numbers).
 * `\n` = line break.
 */
type L = Record<Lang, string>;

export const about = {
  meta: {
    title: { vi: 'Về Việt Sơn — Tổng thầu EPC & Kết cấu thép từ 2004', en: 'About Viet Son — EPC contractor & steel structures since 2004' } as L,
    description: {
      vi: 'Từ 2004, Việt Sơn thiết kế, gia công và lắp dựng nhà xưởng thép cho nhà đầu tư trong và ngoài nước: tầm nhìn, chặng đường, năng lực, chứng chỉ và đối tác.',
      en: 'Since 2004 Viet Son has designed, fabricated and erected steel factories for domestic and foreign investors: vision, milestones, capabilities, certificates and partners.',
    } as L,
  },
  hero: {
    label: { vi: '[ Về Việt Sơn ]', en: '[ About Viet Son ]' } as L,
    title: { vi: 'Từ 2004, dựng nhà xưởng thép\ncho nhà đầu tư\ntrong và ngoài nước.', en: 'Since 2004, building\nsteel factories for\ninvestors at home and abroad.' } as L,
    lead: {
      vi: 'Thiết kế, gia công, lắp dựng kết cấu thép và tổng thầu EPC trọn gói, với nhà máy riêng tại KCN Việt Hương II.',
      en: 'Design, fabrication and erection of steel structures and turnkey EPC contracting, with our own factory in Viet Huong II Industrial Park.',
    } as L,
    video: { vi: 'Xem video toàn cảnh', en: 'Watch the overview' } as L,
  },
  vision: {
    label: { vi: '[ Tầm nhìn & Sứ mệnh ]', en: '[ Vision & Mission ]' } as L,
    title: { vi: 'Tầm nhìn, sứ mệnh\n& giá trị cốt lõi', en: 'Vision, mission\n& core values' } as L,
    cards: [
      {
        tag: { vi: 'Tầm nhìn', en: 'Vision' } as L,
        title: { vi: 'Tổng thầu EPC kết cấu thép được tin chọn hàng đầu Việt Nam.', en: 'The most trusted steel-structure EPC contractor in Vietnam.' } as L,
        body: {
          vi: 'Trở thành đơn vị nhà đầu tư trong và ngoài nước chọn trước tiên cho nhà máy, kho bãi và công trình công nghiệp quy mô lớn tại Việt Nam và khu vực.',
          en: 'To be the first choice of domestic and foreign investors for large factories, warehouses and industrial buildings in Vietnam and the region.',
        } as L,
      },
      {
        tag: { vi: 'Sứ mệnh', en: 'Mission' } as L,
        title: { vi: 'Đúng thiết kế, đúng ngân sách, đúng hẹn.', en: 'To the design, to the budget, on time.' } as L,
        body: {
          vi: 'Tự chủ từ thiết kế, gia công tại nhà máy riêng đến lắp dựng ngoài công trường, để mỗi chủ đầu tư nhận công trình bền vững, vận hành được ngay.',
          en: 'In control from design and fabrication in our own factory to erection on site, so every owner receives a lasting building, ready to run.',
        } as L,
      },
    ],
    valuesLabel: { vi: 'Giá trị cốt lõi', en: 'Core values' } as L,
    values: [
      { title: { vi: 'Chất lượng', en: 'Quality' } as L, body: { vi: 'Cấu kiện gia công tại nhà máy riêng, kiểm định NDT, quản lý theo ISO 9001.', en: 'Members fabricated in our own factory, NDT-tested, managed to ISO 9001.' } as L },
      { title: { vi: 'Đúng tiến độ', en: 'On schedule' } as L, body: { vi: 'Tự chủ thiết kế, gia công và lắp dựng nên kiểm soát được từng mốc thi công.', en: 'Design, fabrication and erection in one hand, so every milestone stays under control.' } as L },
      { title: { vi: 'An toàn', en: 'Safety' } as L, body: { vi: 'Quy trình HSE nghiêm ngặt trên công trường, hệ thống quản lý ISO 45001.', en: 'Strict HSE procedures on site, an ISO 45001 management system.' } as L },
    ],
  },
  story: {
    label: { vi: '[ Chặng đường ]', en: '[ Milestones ]' } as L,
    title: { vi: 'Chặng đường hình thành\n& phát triển', en: 'How we\ngrew' } as L,
    lead: {
      vi: 'Công ty Cổ phần Xây lắp Công nghiệp Việt Sơn thành lập ngày 29/01/2004. Những năm đầu là các nhà máy như Dầu Nhà Bè, Bia Zorok, Pacific Zipper; sau đó Việt Sơn mở rộng sang showroom, siêu thị, rồi các dự án tổng thầu cho Fashion Garments, Vingroup, Behn Meyer Agricare.',
      en: 'Viet Son Industrial Construction JSC was founded on 29 January 2004. The first years brought factories such as Nha Be Oil, Zorok Brewery and Pacific Zipper; Viet Son then moved into showrooms and supermarkets, and on to turnkey projects for Fashion Garments, Vingroup and Behn Meyer Agricare.',
    } as L,
    eventLabel: { vi: 'Sự kiện nổi bật', en: 'Highlight' } as L,
    steps: [
      { year: { vi: '2004', en: '2004' } as L, body: { vi: 'Thành lập Công ty Cổ phần Xây lắp Công nghiệp Việt Sơn.', en: 'Viet Son Industrial Construction JSC is founded.' } as L, event: { vi: '29/01/2004 · Thành lập Việt Sơn', en: '29 Jan 2004 · Viet Son is founded' } as L },
      { year: { vi: '2004–2008', en: '2004–2008' } as L, body: { vi: 'Nhà máy lớn: Dầu Nhà Bè, Bia Zorok, Pacific Zipper.', en: 'Large factories: Nha Be Oil, Zorok Brewery, Pacific Zipper.' } as L, event: { vi: 'Những nhà máy lớn đầu tiên cho nhà đầu tư nước ngoài', en: 'First large factories for foreign investors' } as L },
      { year: { vi: '2008–2012', en: '2008–2012' } as L, body: { vi: 'Showroom, siêu thị: Co.opmart Buôn Ma Thuột, Trường Hải, Bia Sài Gòn – Đắk Lắk.', en: 'Showrooms and supermarkets: Co.opmart Buon Ma Thuot, Truong Hai, Saigon Beer – Dak Lak.' } as L, event: { vi: 'Mở rộng sang showroom, siêu thị, trung tâm thương mại', en: 'Into showrooms, supermarkets and shopping centres' } as L },
      { year: { vi: '2012–2023', en: '2012–2023' } as L, body: { vi: 'Fashion Garments, Vingroup, Behn Meyer Agricare, Dệt Nam Phương.', en: 'Fashion Garments, Vingroup, Behn Meyer Agricare, Nam Phuong Textile.' } as L, event: { vi: 'Khánh thành nhà máy KCN Việt Hương II · Chuyển sang Tổng thầu EPC', en: 'Viet Huong II factory opens · Turnkey EPC contracting' } as L },
      { year: { vi: '2024–nay', en: '2024–now' } as L, body: { vi: 'VinWonders, kho ngoại quan Camil và các dự án EPC tại miền Nam, miền Trung, Lào.', en: 'VinWonders, the Camil bonded warehouse and EPC projects in the South, the Centre and Laos.' } as L, event: { vi: 'Vượt mốc 250+ dự án và 102 khách hàng', en: 'Past 250 projects and 102 clients' } as L },
    ],
  },
  caps: {
    label: { vi: '[ Năng lực sở hữu ]', en: '[ Our capabilities ]' } as L,
    title: { vi: 'Năng lực\nsở hữu', en: 'What we\nown' } as L,
    cta: { vi: 'Năng lực & Nhà máy', en: 'Capabilities & Factory' } as L,
    cards: [
      {
        img: '/assets/home/s3-services/02.webp',
        title: { vi: 'Nhà máy sản xuất\nKết cấu thép', en: 'Steel structure\nfactory' } as L,
        body: {
          vi: 'Nhà máy riêng tại KCN Việt Hương II với dây chuyền cắt CNC, hàn tự động và kiểm định NDT: mọi cấu kiện được gia công tại chỗ trước khi ra công trường.',
          en: 'Our own factory in Viet Huong II Industrial Park with CNC cutting, automatic welding and NDT testing: every member is made in-house before it goes to site.',
        } as L,
        stats: [
          { count: 500, acc: '+', label: { vi: 'Tấn thép / tháng', en: 'Tonnes of steel / month' } as L },
          { count: 200000, acc: '+', label: { vi: 'm² nhà xưởng / năm', en: 'm² of factory floor / year' } as L },
        ],
      },
      {
        img: '/assets/home/s3-services/01.webp',
        title: { vi: 'Nguồn lực –\nNăng lực thi công', en: 'People &\nconstruction' } as L,
        body: {
          vi: 'Kỹ sư và công nhân của chính Việt Sơn trực tiếp lắp dựng; thiết kế bằng Tekla, BIM/Revit, SAP2000; tuân thủ nghiêm ngặt an toàn HSE.',
          en: 'Viet Son’s own engineers and crews erect every building; design in Tekla, BIM/Revit and SAP2000; strict HSE on site.',
        } as L,
        stats: [
          { count: 250, acc: '+', label: { vi: 'Dự án đã thực hiện', en: 'Projects delivered' } as L },
          { count: 10, acc: '+', label: { vi: 'Năm tổng thầu EPC', en: 'Years as EPC contractor' } as L },
          { count: yearsInBusiness, acc: '+', label: { vi: 'Năm hoạt động', en: 'Years in business' } as L },
        ],
      },
    ],
  },
  trust: {
    label: { vi: '[ Chứng chỉ & Đối tác ]', en: '[ Certificates & Partners ]' } as L,
    title: { vi: 'Chứng chỉ &\nđối tác tiêu biểu', en: 'Certificates\n& key partners' } as L,
    lead: { vi: 'Hệ thống quản lý đạt chuẩn quốc tế, và những chủ đầu tư đã đồng hành cùng Việt Sơn.', en: 'Management systems to international standards, and the owners who have built with Viet Son.' } as L,
    certs: [
      { img: '/assets/ui/iso-9001.svg', w: 60, h: 60, title: 'ISO 9001', body: { vi: 'Hệ thống quản lý chất lượng', en: 'Quality management system' } as L },
      { img: '/assets/ui/iso-45001.svg', w: 64, h: 64, title: 'ISO 45001', body: { vi: 'Hệ thống quản lý an toàn & sức khỏe nghề nghiệp', en: 'Occupational health & safety management system' } as L },
      // TO CONFIRM with Viet Son (reviewer's suggestion in place of the Ministry of Industry & Trade website notice, a
      // web formality rather than a building credential): the construction capability certificate, its class and scope
      { img: '/assets/ui/cert-construction.svg', w: 60, h: 60, title: { vi: 'Năng lực xây dựng', en: 'Construction capability' } as L, body: { vi: 'Chứng chỉ năng lực hoạt động xây dựng', en: 'Construction activity capability certificate' } as L },
    ],
    partnersLabel: { vi: 'Đối tác tiêu biểu', en: 'Key partners' } as L,
    partners: [
      { img: '/assets/projects/vinschool-vinhomes-grand-park/thumb.webp', name: 'Vingroup', body: { vi: 'Nhiều dự án 2015–2024: Vinhomes Central Park, Vincom, Vinschool, VinWonders.', en: 'Many projects 2015–2024: Vinhomes Central Park, Vincom, Vinschool, VinWonders.' } as L },
      { img: '/assets/projects/fashion-garments/thumb.webp', name: 'Fashion Garments', body: { vi: 'Các dự án Tổng thầu EPC tại Tân Phú và Tam Thăng.', en: 'Turnkey EPC projects in Tan Phu and Tam Thang.' } as L },
    ],
    clientsLabel: { vi: 'Chủ đầu tư tiêu biểu', en: 'Featured clients' } as L,
    clientsCount: { vi: '102 khách hàng · 250+ dự án', en: '102 clients · 250+ projects' } as L,
  },
  cta: {
    title: { vi: 'Sẵn sàng cho\ndự án tiếp theo?', en: 'Ready for your\nnext project?' } as L,
    lead: { vi: 'Tải hồ sơ năng lực để xem chi tiết, hoặc gửi yêu cầu để nhận báo giá.', en: 'Download our company profile, or send us a request for a quote.' } as L,
    profile: { vi: 'Tải E-Profile (PDF)', en: 'E-Profile (PDF)' } as L,
    quote: { vi: 'Nhận báo giá', en: 'Get a quote' } as L,
  },
};

/** the client logos of the home page (s2-about/clients), their size at 1920 in its 300 × 154 cell */
export const aboutClients = [
  { name: 'Vingroup', src: 'vingroup.svg', iw: 104 },
  { name: 'Sabeco', src: 'sabeco.svg', iw: 80 },
  { name: 'Thaco', src: 'thaco.svg', iw: 145 },
  { name: 'Co.opmart', src: 'coopmart.svg', iw: 117 },
  { name: 'Behn Meyer', src: 'behnmeyer.svg', iw: 156 },
  { name: 'GO!', src: 'go.svg', iw: 89 },
];
