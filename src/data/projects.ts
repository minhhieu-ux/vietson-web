/**
 * Featured projects: all of them are the full-screen photos of section 5 (Section5.astro, Figma 480:57277: 4),
 * the first 3 are the ones on the home hero (heroProjects, Figma 338:8137, /01 → /03), changing as the visitor
 * scrolls the 3D story (home.js). The hero expects exactly 3.
 * One photo per project, the project's cover everywhere it is shown (hero card, section 5, later the projects page):
 * public/assets/projects/<slug>/thumb.<jpg|webp|png|avif>, found at build time, so overwriting it (any of those
 * formats) is enough. Landscape, cropped to fill wherever it is shown.
 * The 4 projects and photos (user, 2026-12-15): VNPT IDC Tân Thuận, Cổng Origami Vinhomes Grand Park, Vinschool
 * Vinhomes Grand Park, Nhà máy Fashion Garments. TODO: years, contract scope, kind and location are placeholders
 * (marked below) until the client confirms; the project links (href) wait for the project pages.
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
  client: L;                       // the owner (no longer on the section 5 card, Figma 508:63425; kept for the project detail)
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
    slug: 'vnpt-idc-tan-thuan',
    thumb: thumb('vnpt-idc-tan-thuan', { vi: 'Trung tâm dữ liệu VNPT IDC Tân Thuận: khối nhà ốp đá xám với mặt kính xanh và khung đỏ ở lối vào', en: 'VNPT IDC Tan Thuan data centre: grey clad blocks with a blue glass front framed in red at the entrance' }),
    href: { vi: '#', en: '#' },
    year: '2025', // TODO placeholder
    title: { vi: 'Trung tâm dữ liệu VNPT IDC Tân Thuận', en: 'VNPT IDC Tan Thuan Data Centre' },
    client: { vi: 'VNPT', en: 'VNPT' },
    contract: { vi: 'Tổng thầu EPC', en: 'EPC contractor' }, // TODO placeholder: the real scope
    kind: { vi: 'Trung tâm dữ liệu', en: 'Data centre' },
    location: { vi: 'KCX Tân Thuận, TP.HCM', en: 'Tan Thuan EPZ, Ho Chi Minh City' },
  },
  {
    slug: 'origami-vinhomes-grand-park',
    thumb: thumb('origami-vinhomes-grand-park', { vi: 'Cổng Origami bằng kết cấu thép xếp nếp, chiếu sáng nhiều màu về đêm giữa các toà chung cư', en: 'The folded steel Origami gate, lit in colour at night between apartment towers' }),
    href: { vi: '#', en: '#' },
    year: '2024', // TODO placeholder
    title: { vi: 'Cổng Origami Vinhomes Grand Park', en: 'Origami Gate, Vinhomes Grand Park' },
    client: { vi: 'Vinhomes', en: 'Vinhomes' },
    contract: { vi: 'Sản xuất & thi công kết cấu thép', en: 'Steel structure fabrication & erection' }, // TODO placeholder: the real scope
    kind: { vi: 'Công trình kiến trúc thép', en: 'Architectural steelwork' },
    location: { vi: 'Vinhomes Grand Park, TP. Thủ Đức', en: 'Vinhomes Grand Park, Thu Duc City' },
  },
  {
    slug: 'vinschool-vinhomes-grand-park',
    thumb: thumb('vinschool-vinhomes-grand-park', { vi: 'Trường Vinschool Vinhomes Grand Park: khối lớp học năm tầng quanh sân, đội ngũ đứng trước cổng', en: 'Vinschool Vinhomes Grand Park: five-storey classroom blocks around the yard, the team in front of the gate' }),
    href: { vi: '#', en: '#' },
    year: '2023', // TODO placeholder
    title: { vi: 'Vinschool Vinhomes Grand Park', en: 'Vinschool, Vinhomes Grand Park' },
    client: { vi: 'Vinschool', en: 'Vinschool' },
    contract: { vi: 'Sản xuất & thi công kết cấu thép', en: 'Steel structure fabrication & erection' }, // TODO placeholder: the real scope
    kind: { vi: 'Trường học', en: 'School' },
    location: { vi: 'Vinhomes Grand Park, TP. Thủ Đức', en: 'Vinhomes Grand Park, Thu Duc City' },
  },
  {
    slug: 'fashion-garments',
    thumb: thumb('fashion-garments', { vi: 'Nhà máy Fashion Garments: nhà xưởng mái tôn với sảnh kính và khung thép tam giác trước lối vào', en: 'Fashion Garments factory: a metal-roofed plant with a glass lobby and a triangular steel frame at the entrance' }),
    href: { vi: '#', en: '#' },
    year: '2026', // TODO placeholder
    title: { vi: 'Nhà máy Fashion Garments', en: 'Fashion Garments Factory' },
    client: { vi: 'Công ty Fashion Garments', en: 'Fashion Garments Co.' }, // TODO placeholder: the owner's real name
    contract: { vi: 'Tổng thầu EPC', en: 'EPC contractor' },
    kind: { vi: 'Nhà máy', en: 'Factory' },
    location: { vi: 'KCN Tam Thăng, Quảng Nam', en: 'Tam Thang IP, Quang Nam' }, // TODO check: the photo's site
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
