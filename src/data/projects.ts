/**
 * Featured projects: all of them are the full-screen photos of section 5 (Section5.astro, Figma 480:57277: 4),
 * the first 3 are the ones on the home hero (heroProjects, Figma 338:8137, /01 → /03), changing as the visitor
 * scrolls the 3D story (home.js). The hero expects exactly 3.
 * One photo per project, the project's cover everywhere it is shown (hero card, section 5, later the projects page):
 * public/assets/projects/<slug>/thumb.<jpg|webp|png|avif>, found at build time, so overwriting it (any of those
 * formats) is enough. Landscape, cropped to fill wherever it is shown.
 * TODO: the 4th project (kho-logistics) is a placeholder (name, facts, photo from the Figma mock-up); years of /02 and /03, the project links (href), the building type of /01 and /02 are still
 * placeholders (section 5 skips a fact line that is not given). The client (under the title) is required; those of /01,
 * /02 and /04 are placeholders until the real owners' names come.
 */
import fs from 'node:fs';
import path from 'node:path';
import type { Lang } from '../i18n';

type L = Record<Lang, string>;
interface ProjectData {
  slug: string;                    // folder under public/assets/projects/
  thumb: { src: string; alt: L };
  href: L;
  year: string;
  title: L;
  client: L;                       // the owner, under the title (section 5); every project has one
  contract: L;                     // contract type
  kind?: L;                        // what was built
  area?: L;                        // site area
  location: L;                     // industrial park, province
}
export interface FeaturedProject extends ProjectData {
  scope: L;                        // hero, first mono line: contract · area
  facts: L[];                      // section 5, one line each: contract, kind, area, location (those given)
}

// the project's photo: the file named thumb.* in its folder
const thumb = (slug: string, alt: Record<Lang, string>) => {
  const dir = path.join(process.cwd(), 'public/assets/projects', slug);
  const file = fs.readdirSync(dir).find((f) => /^thumb\.(jpe?g|webp|png|avif)$/i.test(f));
  if (!file) throw new Error(`No thumb.(jpg|webp|png|avif) in public/assets/projects/${slug}/`);
  return { src: `/assets/projects/${slug}/${file}`, alt };
};

const data: ProjectData[] = [
  {
    slug: 'fashion-garments',
    thumb: thumb('fashion-garments', { vi: 'Kho kết cấu thép với dãy cửa xuất hàng, xe tải đỗ dọc sân bãi', en: 'Steel-structure warehouse with a row of loading docks, trucks parked along the yard' }),
    href: { vi: '#', en: '#' },
    year: '2026',
    title: { vi: 'Fashion Garments – Tam Thăng', en: 'Fashion Garments – Tam Thang' },
    client: { vi: 'Công ty Fashion Garments', en: 'Fashion Garments Co.' }, // TODO placeholder: the owner's real name
    contract: { vi: 'Tổng thầu EPC', en: 'EPC contractor' },
    location: { vi: 'KCN Tam Thăng, Quảng Nam', en: 'Tam Thang IP, Quang Nam' },
  },
  {
    slug: 'nam-phuong',
    thumb: thumb('nam-phuong', { vi: 'Khung kết cấu thép nhà xưởng đang lắp dựng', en: 'Steel frame of a factory building under erection' }),
    href: { vi: '#', en: '#' },
    year: '2025',
    title: { vi: 'Nhà máy dệt Nam Phương', en: 'Nam Phuong Textile Factory' },
    client: { vi: 'Công ty Dệt Nam Phương', en: 'Nam Phuong Textile Co.' }, // TODO placeholder: the owner's real name
    contract: { vi: 'Tổng thầu EPC', en: 'EPC contractor' },
    area: { vi: '27 ha', en: '27 ha' },
    location: { vi: 'KCN Việt Hương II, Bình Dương', en: 'Viet Huong II IP, Binh Duong' },
  },
  {
    slug: 'behn-meyer',
    thumb: thumb('behn-meyer', { vi: 'Kho kết cấu thép với dãy cửa xuất hàng, xe tải đỗ dọc sân bãi', en: 'Steel-structure warehouse with a row of loading docks, trucks parked along the yard' }),
    href: { vi: '#', en: '#' },
    year: '2025',
    title: { vi: 'Behn Meyer Agricare', en: 'Behn Meyer Agricare' },
    client: { vi: 'Behn Meyer Agricare Vietnam', en: 'Behn Meyer Agricare Vietnam' },
    contract: { vi: 'Tổng thầu EPC', en: 'EPC contractor' },
    kind: { vi: 'Nhà xưởng & Văn phòng', en: 'Factory & offices' },
    area: { vi: '4,5 ha', en: '4.5 ha' },
    location: { vi: 'KCN Phú Mỹ II, Bà Rịa – Vũng Tàu', en: 'Phu My II IP, Ba Ria – Vung Tau' },
  },
  {
    // TODO placeholder: replace with the real 4th project (and its photo)
    slug: 'kho-logistics',
    thumb: thumb('kho-logistics', { vi: 'Khung kèo thép nhà kho đang lắp dựng, xe nâng người trên sàn bê tông', en: 'Steel frame of a warehouse under erection, a lift on the concrete floor' }),
    href: { vi: '#', en: '#' },
    year: '2024',
    title: { vi: 'Kho logistics kết cấu thép', en: 'Steel-structure logistics warehouse' },
    client: { vi: 'Đang cập nhật', en: 'To be confirmed' }, // TODO placeholder
    contract: { vi: 'Cung cấp & lắp dựng kết cấu thép', en: 'Steel structure supply & erection' },
    kind: { vi: 'Kho xưởng', en: 'Warehouse' },
    location: { vi: 'Đang cập nhật', en: 'To be confirmed' },
  },
];

const join = (parts: (L | undefined)[], lang: Lang, sep: string) => parts.filter(Boolean).map((p) => p![lang]).join(sep);
export const featuredProjects: FeaturedProject[] = data.map((p) => ({
  ...p,
  scope: { vi: join([p.contract, p.area], 'vi', ' · '), en: join([p.contract, p.area], 'en', ' · ') },
  // the area reads "Dự án 4,5 ha" / "4.5 ha site"
  facts: [p.contract, p.kind, p.area && { vi: `Dự án ${p.area.vi}`, en: `${p.area.en} site` }, p.location].filter((f): f is L => !!f),
}));
// the hero's strip shows the first 3 (FeaturedProjects.astro)
export const heroProjects = featuredProjects.slice(0, 3);
