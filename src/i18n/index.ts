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
    'hero.featured': 'Dự án nổi bật',
    'hero.featuredAlt': 'Nhà xưởng kết cấu thép do Việt Sơn thi công',
    'hero.featuredLabel': 'Nổi bật',
    'hero.viewDetails': 'Xem chi tiết',
    's2.label': '[ Về Việt Sơn ]',
    's2.title': 'Thiết kế,\ngia công, lắp dựng\nkết cấu thép.',
    's2.lead': 'Tổng thầu EPC và kết cấu thép công nghiệp: tự thiết kế, tự gia công, tự lắp dựng từ năm 2004.',
    's2.body': 'Mỗi nhà máy, nhà kho hay trung tâm thương mại Việt Sơn thực hiện đều qua tay đội ngũ của chính chúng tôi, từ bản vẽ, xưởng gia công đến công trường.',
    's2.aboutUs': 'Về chúng tôi',
    's2.clients': 'Chủ đầu tư tiêu biểu',
    's2.milestones': 'Các cột mốc đã đạt',
    's2.stat1': 'Năm hoạt động',
    's2.stat2': 'Dự án tiêu biểu',
    's2.stat3': 'Vùng, chủ yếu miền Nam, miền Trung & Lào',
    's2.stat4': 'Tấn thép / tháng',
    's2.stat5': 'm² nhà xưởng / năm',
    's3.label': '[ Dịch vụ ]',
    's3.title': 'Dịch vụ\ncủa chúng tôi',
    's3.more': 'Xem chi tiết',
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
    's5.label': '[ Dự án tiêu biểu ]',
    's5.all': 'Tất cả dự án',
    's5.title': 'Công trình\nnói thay chúng tôi.',
    's5.projects': 'Dự án tiêu biểu',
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
    'hero.featured': 'Featured project',
    'hero.featuredAlt': 'Steel-frame factory built by Viet Son',
    'hero.featuredLabel': 'Featured',
    'hero.viewDetails': 'View details',
    's2.label': '[ About Viet Son ]',
    's2.title': 'Designing,\nfabricating, erecting\nsteel structures.',
    's2.lead': 'EPC contractor for industrial steel structures: we design, fabricate and erect in-house, since 2004.',
    's2.body': 'Every factory, warehouse or shopping centre Viet Son delivers passes through our own team, from the drawings and the fabrication shop to the site.',
    's2.aboutUs': 'About us',
    's2.clients': 'Selected clients',
    's2.milestones': 'Milestones reached',
    's2.stat1': 'Years in business',
    's2.stat2': 'Selected projects',
    's2.stat3': 'Regions across Vietnam & Laos',
    's2.stat4': 'Tonnes of steel / month',
    's2.stat5': 'm² of factory space / year',
    's3.label': '[ Services ]',
    's3.title': 'What we\ndo',
    's3.more': 'View details',
    's3.name1': 'EPC contracting',
    's3.name2': 'Steel structure\nfabrication & erection',
    's3.name3': 'Design &\nproject management',
    's3.name4': 'Logistics services',
    's3.desc1': 'Turnkey design and construction of factories and warehouses, one point of contact.',
    's3.desc2': 'Fabricated in our own plant, then erected on site as pre-engineered steel structures.',
    's3.desc3': 'Structural design, cost estimating and project management through to handover.',
    's3.desc4': 'Transport, warehousing and delivery of goods and construction materials.',
    's5.label': '[ Featured projects ]',
    's5.all': 'All projects',
    's5.title': 'Our work\nspeaks for us.',
    's5.projects': 'Featured projects',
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
