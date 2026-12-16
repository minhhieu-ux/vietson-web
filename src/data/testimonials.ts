/**
 * Client testimonials in the home page's last section (SectionClients.astro, Figma 729:23845: screens "1" and "2").
 * Each one: the client's photo (289 × 350 frame at 1920, files cropped to that ratio), company, quote, signatory, and
 * the scan of their letter (the "Thư ngỏ" popup, opened from the photo). Shown one at a time, ← / → switch.
 * English: our translation of the letters' Vietnamese.
 */
import type { Lang } from '../i18n';

type L = Record<Lang, string>;

export interface Testimonial {
  photo: string;
  letter: { src: string; w: number; h: number };
  company: L;
  quote: L;
  name: L;
  role: L;
}

const dir = '/assets/home/s6-clients';

export const testimonials: Testimonial[] = [
  {
    photo: `${dir}/client-1.webp`,
    letter: { src: `${dir}/letter-1.webp`, w: 992, h: 1295 },
    company: { vi: 'Công ty CP Đầu tư Phát triển Việt Hương', en: 'Viet Huong Investment & Development JSC' },
    quote: {
      vi: 'Trải qua hơn 13 năm hợp tác trong các hạng mục cung cấp và lắp dựng kết cấu thép từ năm 2005, chúng tôi rất hài lòng và đánh giá cao chất lượng sản phẩm cũng như dịch vụ của Việt Sơn. Việt Sơn là đối tác tin cậy luôn đồng hành lâu dài cùng công ty chúng tôi.',
      en: 'After more than 13 years of working together on the supply and erection of steel structures since 2005, we are very satisfied with and value the quality of Viet Son’s products and services. Viet Son is a trusted partner who has stood by our company for the long run.',
    },
    name: { vi: 'Mr. Hàng Vay Chi', en: 'Mr. Hang Vay Chi' },
    role: { vi: 'Tổng giám đốc', en: 'General Director' },
  },
  {
    photo: `${dir}/client-2.webp`,
    letter: { src: `${dir}/letter-2.webp`, w: 970, h: 1266 },
    company: { vi: 'Công ty TNHH Behn Meyer Agricare Việt Nam', en: 'Behn Meyer Agricare Vietnam Co., Ltd' },
    quote: {
      vi: 'Chúng tôi thật sự hài lòng về chất lượng dự án cùng đội ngũ kỹ sư, công nhân tay nghề cao và tinh thần trách nhiệm của Việt Sơn. Đây là nhà thầu đáp ứng tốt các yêu cầu nghiêm ngặt mà chúng tôi không ngần ngại giới thiệu đến mọi khách hàng.',
      en: 'We are truly satisfied with the quality of the project and with Viet Son’s skilled engineers and workers and their sense of responsibility. This is a contractor that meets strict requirements, and we have no hesitation in recommending them to any client.',
    },
    name: { vi: 'Mr. Nguyễn Xuân Phú', en: 'Mr. Nguyen Xuan Phu' },
    role: { vi: 'Tổng giám đốc', en: 'General Director' },
  },
];
