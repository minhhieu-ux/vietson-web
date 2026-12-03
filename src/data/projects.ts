/**
 * Featured projects shown on the home hero (Figma 338:8137), in order /01 → /03.
 * They change as the visitor scrolls the 3D story (home.js). Exactly 3 entries are expected.
 * TODO: /02 and /03 have their photos (from Figma 339:8382); names, places and links are still placeholders.
 */
import type { Lang } from '../i18n';

export interface FeaturedProject {
  year: string;
  image: string;            // path under public/, landscape (shown 213×160, cropped to fill)
  href: Record<Lang, string>;
  scope: Record<Lang, string>;     // first mono line, e.g. the contract type
  location: Record<Lang, string>;  // second mono line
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
    scope: { vi: 'Kết cấu thép', en: 'Steel structure' },
    location: { vi: 'Địa điểm dự án 02', en: 'Project 02 location' },
    title: { vi: 'Tên dự án 02', en: 'Project 02 name' },
  },
  {
    year: '2025',
    image: '/assets/project-03.webp',
    href: { vi: '#', en: '#' },
    scope: { vi: 'Thiết kế & quản lý dự án', en: 'Design & project management' },
    location: { vi: 'Địa điểm dự án 03', en: 'Project 03 location' },
    title: { vi: 'Tên dự án 03', en: 'Project 03 name' },
  },
];
