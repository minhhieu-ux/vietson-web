/**
 * Project mix by sector, on the home page's last section above the clients (ProjectMix.astro, Figma 743:24151 "26",
 * frame 745:24960). share = the 2026 company profile's figure, count = projects listed (the ring is drawn from the
 * counts), color = the sector's colour (ring piece and square). centre = the figure in the ring's middle (Figma: 250+).
 * English: our translation.
 */
import type { Lang } from '../i18n';
type L = Record<Lang, string>;

export interface MixRow { name: L; share: number | null; count: number; color: string }

export const mixCentre = { value: 250, suffix: '+' };
// the projects column's head figure (user, Dec 2026: 258), not the sum of the rows' counts
export const mixProjectsTotal = 258;

export const mixText = {
  title: { vi: 'Cơ cấu tỷ trọng & dự án', en: 'Sector mix & projects' } as L,
  sector: { vi: 'Lĩnh vực', en: 'Sector' } as L,
  profile: { vi: 'Profile 2026', en: 'Profile 2026' } as L,
  projects: { vi: 'Dự án', en: 'Projects' } as L,
  listed: { vi: 'Dự án liệt kê', en: 'Projects listed' } as L,
};

export const mixRows: MixRow[] = [
  { name: { vi: 'Nhà máy & Kho', en: 'Factories & warehouses' }, share: 75, count: 36, color: '#0c7dda' },
  { name: { vi: 'Thương mại, Showroom & TTTM', en: 'Retail, showrooms & malls' }, share: 15, count: 7, color: '#daad0c' },
  { name: { vi: 'Văn phòng, Cao tầng & Kingpost', en: 'Offices, high-rise & Kingpost' }, share: 5, count: 4, color: '#7dda0c' },
  { name: { vi: 'Đô thị, Giáo dục & Giải trí', en: 'Urban, education & leisure' }, share: 5, count: 4, color: '#0cda8b' },
];
