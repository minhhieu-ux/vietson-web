/**
 * Two locales. Vietnamese is the default and lives at the root (/),
 * English lives under /en/ (see `i18n` in astro.config.mjs).
 */
export const languages = { vi: 'Tiếng Việt', en: 'English' } as const;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'vi';

export const ui = {
  vi: {
    'site.title': 'Việt Sơn — Tổng thầu EPC & Kết cấu thép',
    'site.description': 'Việt Sơn: tổng thầu EPC, sản xuất và thi công kết cấu thép, tư vấn thiết kế & quản lý dự án, dịch vụ logistics.',
    'a11y.home': 'Việt Sơn — trang chủ',
    'a11y.mainNav': 'Menu chính',
    'a11y.menuOpen': 'Mở menu',
    'a11y.menuClose': 'Đóng menu',
    'a11y.scene': 'Mô hình 3D: tháp cẩu lắp thanh dầm thép cuối cùng, hoàn thiện khung trung tâm thương mại',
    'cta.railLabel': 'Nhận báo giá',
    'cta.menuLabel': 'Nhận báo giá',
    'menu.label': 'Menu',
    'menu.close': 'Đóng',
    'menu.services': 'Dịch vụ',
    'menu.call': 'Gọi hotline',
    'menu.city': 'TP.HCM,',
    'hero.featured': 'Việt Sơn nổi bật',
    'hero.slideLabel': 'Slide',
    'hero.viewDetails': 'Xem chi tiết',
    's2.label': '[ Về Việt Sơn ]',
    's2.title': 'Thiết kế,\ngia công, lắp dựng\nkết cấu thép.',
    's2.lead': 'Từ năm 2004, Việt Sơn tự thiết kế, gia công và lắp dựng kết cấu thép công nghiệp, nay là tổng thầu EPC trọn gói.',
    's2.body': 'Nhà máy riêng tại KCN Việt Hương II và đội ngũ lành nghề giúp chúng tôi kiểm soát chất lượng, tiến độ từ bản vẽ đến công trường.',
    's2.aboutUs': 'Về chúng tôi',
    's2.clients': 'Chủ đầu tư tiêu biểu',
    's2.milestones': 'Các cột mốc đã đạt',
    's2.stat1': 'Năm hoạt động',
    's2.stat2': 'Dự án đã thực hiện',
    's2.stat3': 'Tỉnh thành & Lào',
    's2.stat4': 'Tấn thép / tháng',
    's2.stat5': 'm² nhà xưởng / năm',
    's3.label': '[ Dịch vụ ]',
    's3.title': 'Dịch vụ\ncủa chúng tôi',
    's3.more': 'Xem chi tiết',
    'video.play': 'Xem video',
    'video.close': 'Đóng video',
    'video.cursorPlay': 'Phát',
    'video.cursorPause': 'Dừng',
    // card names: the line breaks are intended (kept when the card closes)
    's3.name1': 'Tổng thầu EPC',
    's3.name2': 'Sản xuất &\nThi công Kết cấu thép',
    's3.name3': 'Tư vấn\nthiết kế & QLDA',
    's3.name4': 'Dịch vụ Logistics',
    's3.desc1': 'Thiết kế và thi công trọn gói nhà máy, kho xưởng, một đầu mối.',
    's3.desc2': 'Gia công tại nhà máy riêng và lắp dựng kết cấu thép tiền chế.',
    's3.desc3': 'Thiết kế kết cấu, dự toán và quản lý dự án đến bàn giao.',
    's3.desc4': 'Vận chuyển, lưu kho và giao nhận hàng hóa, vật tư công trình.',
    // section 5 (its heading sits on the white sheet at the end of section 4)
    // section 4's two statements over the video (Figma 492:61583, frames 4–5): \n = line break, *…* = green
    's4.say1': 'Tự thiết kế, tự gia công, tự lắp dựng\nkết cấu thép công nghiệp *từ năm 2004.*',
    's4.say2': 'Mọi cấu kiện, từ bản vẽ đến công trường,\nđều bắt đầu từ *chính nhà máy này.*',
    's5.label': '[ Dự án tiêu biểu ]',
    's5.all': 'Tất cả dự án',
    's5.title': 'Công trình\nnói thay chúng tôi.',
    's5.projects': 'Dự án tiêu biểu',
    's5.featured': 'Nổi bật',
    's5.desc1': 'Bốn công trình tiêu biểu, được chọn từ rất nhiều dự án bao gồm nhà máy, kho xưởng và trung tâm thương mại mà Việt Sơn đã thực hiện từ năm 2004.',
    's5.desc2': 'Dù là tổng thầu EPC hay cung cấp, lắp dựng kết cấu thép, tại miền Nam, miền Trung hay Lào, mỗi công trình đều được làm theo cùng một tiêu chuẩn chất lượng.',
    'notFound.title': 'Không tìm thấy trang',
    'notFound.back': 'Về trang chủ',
  },
  en: {
    'site.title': 'Viet Son — EPC contractor & steel structures',
    'site.description': 'Viet Son: EPC contracting, steel structure fabrication and erection, design & project management, logistics services.',
    'a11y.home': 'Viet Son — home',
    'a11y.mainNav': 'Main navigation',
    'a11y.menuOpen': 'Open menu',
    'a11y.menuClose': 'Close menu',
    'a11y.scene': '3D model: a tower crane sets the last steel beam, completing a shopping-centre frame',
    'cta.railLabel': 'Get a quote',
    'cta.menuLabel': 'Get a quote',
    'menu.label': 'Menu',
    'menu.close': 'Close',
    'menu.services': 'Services',
    'menu.call': 'Call our hotline',
    'menu.city': 'Ho Chi Minh City,',
    'hero.featured': 'Viet Son highlights',
    'hero.slideLabel': 'Slide',
    'hero.viewDetails': 'View details',
    's2.label': '[ About Viet Son ]',
    's2.title': 'Designing,\nfabricating, erecting\nsteel structures.',
    's2.lead': 'Since 2004, Viet Son has designed, fabricated and erected its own industrial steel structures, and is now a full-service EPC contractor.',
    's2.body': 'Our own factory in Viet Huong II Industrial Park and our skilled team let us control quality and schedule from the drawings to the site.',
    's2.aboutUs': 'About us',
    's2.clients': 'Selected clients',
    's2.milestones': 'Milestones reached',
    's2.stat1': 'Years in business',
    's2.stat2': 'Projects delivered',
    's2.stat3': 'Provinces & Laos',
    's2.stat4': 'Tonnes of steel / month',
    's2.stat5': 'm² of factory space / year',
    's3.label': '[ Services ]',
    's3.title': 'What we\ndo',
    's3.more': 'View details',
    'video.play': 'Play video',
    'video.close': 'Close video',
    'video.cursorPlay': 'Play',
    'video.cursorPause': 'Pause',
    's3.name1': 'EPC contracting',
    's3.name2': 'Steel structure\nfabrication & erection',
    's3.name3': 'Design &\nproject management',
    's3.name4': 'Logistics services',
    's3.desc1': 'Turnkey design and construction of factories and warehouses, one point of contact.',
    's3.desc2': 'Fabricated in our own plant, then erected on site as pre-engineered steel structures.',
    's3.desc3': 'Structural design, cost estimating and project management through to handover.',
    's3.desc4': 'Transport, warehousing and delivery of goods and construction materials.',
    's4.say1': 'We design, fabricate and erect\nindustrial steel structures *since 2004.*',
    's4.say2': 'Every component, from drawing to site,\nstarts *right here in this factory.*',
    's5.label': '[ Featured projects ]',
    's5.all': 'All projects',
    's5.title': 'Our work\nspeaks for us.',
    's5.projects': 'Featured projects',
    's5.featured': 'Featured',
    's5.desc1': 'Four landmark builds, chosen from the many factories, warehouses and shopping centres Viet Son has delivered since 2004.',
    's5.desc2': 'As EPC contractor or as steel structure supplier and erector, in the South, the Centre or Laos, every project is built to the same quality standard.',
    'notFound.title': 'Page not found',
    'notFound.back': 'Back to home',
  },
} as const;

export type UIKey = keyof (typeof ui)['vi'];

export function useTranslations(lang: Lang) {
  return (key: UIKey): string => ui[lang][key] ?? ui[defaultLang][key];
}

export function getLangFromUrl(url: URL): Lang {
  const [, first] = url.pathname.split('/');
  return first in languages ? (first as Lang) : defaultLang;
}

/** The language switch in the rail: shows the other language and links to its home. */
export function otherLang(lang: Lang): { lang: Lang; label: string; href: string } {
  return lang === 'vi' ? { lang: 'en', label: 'EN', href: '/en/' } : { lang: 'vi', label: 'VI', href: '/' };
}

export function homeHref(lang: Lang): string {
  return lang === defaultLang ? '/' : `/${lang}/`;
}
