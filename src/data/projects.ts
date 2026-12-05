/**
 * Featured projects shown on the home hero (Figma 338:8137), in order /01 → /03.
 * They change as the visitor scrolls the 3D story (home.js). Exactly 3 entries are expected.
 * The same 3 are the full-screen photos of section 5 (Section5.astro), shown with `cover`.
 * TODO: years of /02 and /03, the project links (href) and the covers of /02 and /03 (from the Figma mock-up for now)
 * are still placeholders.
 */
import type { Lang } from '../i18n';

export interface FeaturedProject {
  year: string;
  image: string;            // path under public/, landscape (shown 213×160, cropped to fill)
  cover: { src: string; width: number; height: number; alt: Record<Lang, string> }; // section 5: full screen, cropped to fill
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
    cover: { src: '/assets/projects/vietson-warehouse.jpg', width: 1376, height: 768, alt: { vi: 'Kho kết cấu thép với dãy cửa xuất hàng, xe tải đỗ dọc sân bãi', en: 'Steel-structure warehouse with a row of loading docks, trucks parked along the yard' } },
    scope: { vi: 'Tổng thầu EPC', en: 'EPC contractor' },
    location: { vi: 'KCN Tam Thăng, Quảng Nam', en: 'Tam Thang IP, Quang Nam' },
    title: { vi: 'Fashion Garments – Tam Thăng', en: 'Fashion Garments – Tam Thang' },
  },
  {
    year: '2025',
    image: '/assets/project-02.webp',
    href: { vi: '#', en: '#' },
    cover: { src: '/assets/projects/steel-frame.jpg', width: 1920, height: 1079, alt: { vi: 'Khung kết cấu thép nhà xưởng đang lắp dựng', en: 'Steel frame of a factory building under erection' } },
    scope: { vi: 'Tổng thầu EPC · 27 ha', en: 'EPC contractor · 27 ha' },
    location: { vi: 'KCN Việt Hương II, Bình Dương', en: 'Viet Huong II IP, Binh Duong' },
    title: { vi: 'Nhà máy dệt Nam Phương', en: 'Nam Phuong Textile Factory' },
  },
  {
    year: '2025',
    image: '/assets/project-03.webp',
    href: { vi: '#', en: '#' },
    cover: { src: '/assets/projects/vietson-warehouse.jpg', width: 1376, height: 768, alt: { vi: 'Kho kết cấu thép với dãy cửa xuất hàng, xe tải đỗ dọc sân bãi', en: 'Steel-structure warehouse with a row of loading docks, trucks parked along the yard' } },
    scope: { vi: 'Tổng thầu EPC · 4,5 ha', en: 'EPC contractor · 4.5 ha' },
    location: { vi: 'KCN Phú Mỹ II, Bà Rịa – Vũng Tàu', en: 'Phu My II IP, Ba Ria – Vung Tau' },
    title: { vi: 'Behn Meyer Agricare', en: 'Behn Meyer Agricare' },
  },
];
