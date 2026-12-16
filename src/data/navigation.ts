import type { Lang } from '../i18n';

/**
 * Site navigation, shared by the right rail and the open menu.
 * `rail` labels are split into the two lines shown in the vertical rail.
 * Routes for pages that are not built yet still point at their final URLs.
 */
type Localized<T> = Record<Lang, T>;

export interface NavItem {
  href: Localized<string>;
  rail: Localized<string[]>;
  menu: Localized<string>;
}

export const nav = {
  about: {
    href: { vi: '/ve-viet-son', en: '/en/about' },
    rail: { vi: ['Về', 'Việt Sơn'], en: ['About', 'Viet Son'] },
    menu: { vi: 'Về Việt Sơn', en: 'About Viet Son' },
  },
  services: {
    href: { vi: '/linh-vuc-hoat-dong', en: '/en/services' },
    rail: { vi: ['Lĩnh vực', 'hoạt động'], en: ['Our', 'services'] },
    menu: { vi: 'Lĩnh vực hoạt động', en: 'Our services' },
  },
  capabilities: {
    href: { vi: '/nang-luc-nha-may', en: '/en/capabilities' },
    rail: { vi: ['Năng lực', '& Nhà máy'], en: ['Capabilities', '& Factory'] },
    menu: { vi: 'Năng lực & Nhà máy', en: 'Capabilities & Factory' },
  },
  projects: {
    href: { vi: '/du-an', en: '/en/projects' },
    rail: { vi: ['Dự án', 'đã thi công'], en: ['Completed', 'projects'] },
    menu: { vi: 'Dự án đã thi công', en: 'Completed projects' },
  },
  library: {
    href: { vi: '/thu-vien', en: '/en/library' },
    rail: { vi: ['Thư viện'], en: ['Library'] },
    menu: { vi: 'Thư viện', en: 'Library' },
  },
  news: {
    href: { vi: '/tin-tuc', en: '/en/news' },
    rail: { vi: ['Tin tức'], en: ['News'] },
    menu: { vi: 'Tin tức', en: 'News' },
  },
  contact: {
    href: { vi: '/lien-he', en: '/en/contact' },
    rail: { vi: ['Liên hệ', 'nhận báo giá'], en: ['Request', 'a quote'] },
    menu: { vi: 'Nhận báo giá', en: 'Get a quote' },
  },
} satisfies Record<string, NavItem>;

/** Footer bar: legal pages (TODO: the pages themselves don't exist yet). */
export const legal = {
  terms: { vi: '/dieu-khoan-va-dieu-kien', en: '/en/terms' },
  privacy: { vi: '/chinh-sach-quyen-rieng-tu', en: '/en/privacy' },
};

/** Rail: one item on top, three grouped at the bottom (Figma 306:5670). */
export const railTop = ['about'] as const;
export const railGroup = ['services', 'capabilities', 'projects'] as const;

/** Open menu: page links, one per 80px row (Figma 323:6968). */
export const menuMain = ['about', 'services', 'capabilities', 'projects', 'library', 'news'] as const;

/** Open menu: the "Services" list under the page links (Figma 323:6969). */
export interface SubLink { href: Localized<string>; label: Localized<string[]>; ft?: Localized<string[]>; } // ft: its lines in the footer (Figma 720:19411), if not one
export const menuServices: SubLink[] = [
  { href: { vi: '/linh-vuc-hoat-dong#tong-thau-epc', en: '/en/services#epc' }, label: { vi: ['Tổng thầu EPC'], en: ['EPC contracting'] } },
  { href: { vi: '/linh-vuc-hoat-dong#ket-cau-thep', en: '/en/services#steel-structures' }, label: { vi: ['Sản xuất & Thi công Kết cấu thép'], en: ['Steel structure fabrication & erection'] }, ft: { vi: ['Sản xuất & Thi công', 'Kết cấu thép'], en: ['Steel structure fabrication', '& erection'] } },
  { href: { vi: '/linh-vuc-hoat-dong#tu-van-thiet-ke', en: '/en/services#design-pm' }, label: { vi: ['Tư vấn thiết kế & QLDA'], en: ['Design & project management'] } },
  { href: { vi: '/linh-vuc-hoat-dong#logistics', en: '/en/services#logistics' }, label: { vi: ['Dịch vụ Logistics'], en: ['Logistics services'] } },
];
