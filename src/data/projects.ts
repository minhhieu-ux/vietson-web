/**
 * Featured projects shown on the home hero (Figma 338:8137), in order /01 → /03.
 * They change as the visitor scrolls the 3D story (home.js). Exactly 3 entries are expected.
 * TODO: years of /02 and /03 and the project links (href) are still placeholders.
 */
import type { Lang } from '../i18n';

export interface FeaturedProject {
  year: string;
  image: string;            // path under public/, landscape (shown 213×160, cropped to fill)
  href: Record<Lang, string>;
  scope?: Record<Lang, string>;    // first mono line: contract type · site area
  location: Record<Lang, string>;  // second mono line (industrial park, province)
  title: Record<Lang, string>;
}

export const featuredProjects: FeaturedProject[] = [
  {
    year: '2026',
    image: '/assets/featured.png',
    href: { vi: '#', en: '#' },
    scope: { vi: 'Tổng thầu EPC', en: 'EPC contractor' },
    location: { vi: 'KCN Tam Thăng, Quảng Nam', en: 'Tam Thang IP, Quang Nam' },
    title: { vi: 'Fashion Garments – Tam Thăng', en: 'Fashion Garments – Tam Thang' },
  },
  {
    year: '2025',
    image: '/assets/project-02.webp',
    href: { vi: '#', en: '#' },
    scope: { vi: 'Tổng thầu EPC · 27 ha', en: 'EPC contractor · 27 ha' },
    location: { vi: 'KCN Việt Hương II, Bình Dương', en: 'Viet Huong II IP, Binh Duong' },
    title: { vi: 'Nhà máy dệt Nam Phương', en: 'Nam Phuong Textile Factory' },
  },
  {
    year: '2025',
    image: '/assets/project-03.webp',
    href: { vi: '#', en: '#' },
    scope: { vi: 'Tổng thầu EPC · 4,5 ha', en: 'EPC contractor · 4.5 ha' },
    location: { vi: 'KCN Phú Mỹ II, Bà Rịa – Vũng Tàu', en: 'Phu My II IP, Ba Ria – Vung Tau' },
    title: { vi: 'Behn Meyer Agricare', en: 'Behn Meyer Agricare' },
  },
];
