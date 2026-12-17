/**
 * Hero mini slideshow (FeaturedProjects.astro, Figma 338:8109 / Slide 337:8070): one line about Việt Sơn per slide,
 * a photo and a one-line caption (the service), bottom-left of the hero (Figma 337:8086).
 * Photos: public/assets/home/s1-hero/slides/01.jpg … 05.jpg (16:10, shown 240 × 150 at 1920, Figma 337:8086, cropped to fill; ≥ 480 × 300).
 * Clips: the same name in .mp4 (01.mp4 …): if there, it plays in place of the photo (the photo is its poster). H.264,
 * 480 × 300 (16:10), 5 s (= one slide of autoplay), no sound, a seamless loop, ≤ 400 KB. The current ones are demo clips (a
 * slow zoom on the placeholder photo).
 * TODO: the photos are placeholders (copies of other images) until the real ones come: 01 Flycam Nam Phương,
 * 02 Flycam Tam Thăng, 03 xưởng Việt Sơn có cầu trục, 04 cổng Origami (or khung thép Tiền Tiến), 05 Cà phê Thái Hòa –
 * Lào; the links (href) wait for the project pages.
 */
import type { Lang } from '../i18n';
import { yearsInBusiness } from './company';

type L = Record<Lang, string>;
export interface HeroSlide {
  title: L;
  /** the caption: one line, the service (never wraps: keep it ≤ 32 characters) */
  service: L;
  img: { src: string; alt: L };
  href: L;
}

const img = (n: number, alt: L) => ({ src: `/assets/home/s1-hero/slides/${String(n).padStart(2, '0')}.jpg`, alt });
const NO_LINK = { vi: '#', en: '#' };

export const heroSlides: HeroSlide[] = [
  {
    title: { vi: 'Nhà thầu kết cấu thép công nghiệp từ 2004', en: 'Industrial steel structure contractor since 2004' },
    service: { vi: 'Cung cấp & lắp dựng kết cấu thép', en: 'Steel structure supply & erection' },
    img: img(1, { vi: 'Nhà máy Nam Phương nhìn từ flycam', en: 'Nam Phuong factory from a drone' }),
    href: NO_LINK,
  },
  {
    title: { vi: 'Tổng thầu EPC nhà máy trọn gói', en: 'Turnkey EPC contractor for factories' },
    service: { vi: 'Tổng thầu EPC', en: 'EPC general contractor' },
    img: img(2, { vi: 'Nhà máy tại KCN Tam Thăng nhìn từ flycam', en: 'Factory at Tam Thang IP from a drone' }),
    href: NO_LINK,
  },
  {
    title: { vi: 'Tự gia công tại nhà máy kết cấu thép riêng', en: 'Fabricated in our own steel structure plant' },
    service: { vi: 'Sản xuất kết cấu thép', en: 'Steel structure fabrication' },
    img: img(3, { vi: 'Xưởng kết cấu thép Việt Sơn với cầu trục', en: 'Viet Son steel workshop with overhead cranes' }),
    href: NO_LINK,
  },
  {
    title: { vi: 'Kết cấu thép cho công trình thương mại & cao tầng', en: 'Steel structures for commercial & high-rise buildings' },
    service: { vi: 'Cung cấp & lắp dựng kết cấu thép', en: 'Steel structure supply & erection' },
    img: img(4, { vi: 'Cổng Origami bằng kết cấu thép', en: 'The steel Origami gate' }),
    href: NO_LINK,
  },
  {
    title: { vi: `${yearsInBusiness}+ năm, 60+ công trình tại Việt Nam & Lào`, en: `${yearsInBusiness}+ years, 60+ projects in Vietnam & Laos` },
    service: { vi: 'Cung cấp & lắp dựng kết cấu thép', en: 'Steel structure supply & erection' },
    img: img(5, { vi: 'Nhà máy cà phê Thái Hòa tại Lào', en: 'Thai Hoa coffee plant in Laos' }),
    href: NO_LINK,
  },
];
