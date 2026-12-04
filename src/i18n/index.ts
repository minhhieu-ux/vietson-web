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
    'menu.services': 'Dịch vụ',
    'menu.call': 'Gọi hotline',
    'hero.featured': 'Dự án nổi bật',
    'hero.featuredAlt': 'Nhà xưởng kết cấu thép do Việt Sơn thi công',
    'hero.featuredLabel': 'Nổi bật',
    'hero.scrollDown': 'Cuộn xuống',
    'hero.viewDetails': 'Xem chi tiết',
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
    'menu.services': 'Services',
    'menu.call': 'Call our hotline',
    'hero.featured': 'Featured project',
    'hero.featuredAlt': 'Steel-frame factory built by Viet Son',
    'hero.featuredLabel': 'Featured',
    'hero.scrollDown': 'Scroll down',
    'hero.viewDetails': 'View details',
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
