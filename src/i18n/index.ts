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
    'cta.menuLabel': 'Liên hệ\nNhận báo giá',
    'menu.services': 'Dịch vụ',
    'menu.call': 'Gọi hotline',
    'hero.featured': 'Dự án nổi bật',
    'hero.featuredAlt': 'Nhà xưởng kết cấu thép do Việt Sơn thi công',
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
    'cta.menuLabel': 'Contact us\nGet a quote',
    'menu.services': 'Services',
    'menu.call': 'Call our hotline',
    'hero.featured': 'Featured project',
    'hero.featuredAlt': 'Steel-frame factory built by Viet Son',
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

/* ---------- instant language switch (no reload) ----------
 * Elements carry both languages; src/scripts/i18n-switch.js swaps them in place and updates the URL.
 *   tx(...)  → data-vi / data-en : innerHTML for each language
 *   xa({...}) → data-x="attr attr" + data-x-<attr>-vi / -en : attribute values for each language
 * A value is a UI key, or a function (lang) => string.
 */
type Src = UIKey | ((l: Lang) => string);
const val = (src: Src, l: Lang) => (typeof src === 'function' ? src(l) : ui[l][src] ?? ui[defaultLang][src]);
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Text content in both languages (escaped). */
export function tx(src: Src): Record<string, string> {
  return { 'data-vi': esc(val(src, 'vi')), 'data-en': esc(val(src, 'en')) };
}
/** Multi-line content (lines joined with <br>) in both languages. */
export function txLines(get: (l: Lang) => readonly string[]): Record<string, string> {
  return { 'data-vi': get('vi').map(esc).join('<br>'), 'data-en': get('en').map(esc).join('<br>') };
}
/** Attribute values in both languages, e.g. xa({ 'aria-label': 'a11y.home', href: (l) => homeHref(l) }). */
export function xa(map: Record<string, Src>): Record<string, string> {
  const out: Record<string, string> = { 'data-x': Object.keys(map).join(' ') };
  for (const [name, src] of Object.entries(map)) {
    out[`data-x-${name}-vi`] = val(src, 'vi');
    out[`data-x-${name}-en`] = val(src, 'en');
  }
  return out;
}
