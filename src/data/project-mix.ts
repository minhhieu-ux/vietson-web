/**
 * Project mix by sector, on the home page's last section above the clients (ProjectMix.astro, Figma 767:15740 "26",
 * frame 774:17576). share = the 2026 company profile's figure, count = projects listed, color = the sector's colour
 * (ring arc and square). The ring's arcs are drawn to scale (count / total). centre = the figure in the
 * ring's middle (Figma: 250+), ongoing = the line above it.
 * English: our translation.
 */
import type { Lang } from '../i18n';
type L = Record<Lang, string>;

// ongoing = the sector's projects under construction now (shown in the centre when the sector is picked; 0: no line)
export interface MixRow { name: L; share: number | null; count: number; color: string; ongoing: number }

export const mixCentre = { value: 250, suffix: '+', ongoing: 3 };
// DEMO figures, made to agree with each other (user: only the 250+ total is real): the rows' counts add up to 250 and
// share = count / total (125 / 60 / 40 / 25 → 50 / 24 / 16 / 10 %; user: factories & warehouses half, the rest more even); the ring's arcs are drawn to the same proportions
export const mixProjectsTotal = 250;

export const mixText = {
  title: { vi: 'Cơ cấu tỷ trọng & dự án', en: 'Sector mix & projects' } as L,
  sector: { vi: 'Lĩnh vực', en: 'Sector' } as L,
  profile: { vi: 'Profile 2026', en: 'Profile 2026' } as L,
  projects: { vi: 'Dự án', en: 'Projects' } as L,
  listed: { vi: 'Đã hoàn thành', en: 'Completed' } as L,
  ongoing: { vi: 'đang thi công', en: 'under construction' } as L, // after the number: "3 đang thi công"
};

// ongoing per sector: PLACEHOLDER split of the 3 (2 + 1), to be confirmed
export const mixRows: MixRow[] = [
  { name: { vi: 'Nhà máy & Kho', en: 'Factories & warehouses' }, share: 50, count: 125, color: '#0a6ebf', ongoing: 2 },
  { name: { vi: 'Thương mại, Showroom & TTTM', en: 'Retail, showrooms & malls' }, share: 24, count: 60, color: '#0ea291', ongoing: 1 },
  { name: { vi: 'Văn phòng, Cao tầng & Kingpost', en: 'Offices, high-rise & Kingpost' }, share: 16, count: 40, color: '#ffffff', ongoing: 0 },
  { name: { vi: 'Đô thị, Giáo dục & Giải trí', en: 'Urban, education & leisure' }, share: 10, count: 25, color: '#a9bf6a', ongoing: 0 },
];
