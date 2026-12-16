/**
 * Hero text (FeaturedProjects.astro #hh, Figma 699:11643): one entry per service of the menu (menuServices), shown
 * 7 s each: the caption "n. <service>" over the progress bar, and the headline (h1) under it.
 * Headline: a line per \n, *…* in the highlight green; ≤ 3 lines, each short enough for one line at 62px in 4 columns.
 * TODO: lines 1, 3 and 4 are demo copy (user: "để demo"); the client writes the real ones.
 */
import type { Lang } from '../i18n';
import { menuServices } from './navigation';

type L = Record<Lang, string>;

const titles: L[] = [
  { vi: 'Tổng thầu EPC\nnhà máy công nghiệp\n*trọn gói*', en: 'Turnkey EPC\nfor industrial\n*factories*' },
  { vi: 'Nhà thầu kết cấu\nthép công nghiệp\ntừ *năm 2004*', en: 'Industrial steel\nstructure contractor\n*since 2004*' },
  { vi: 'Thiết kế & quản lý\ndự án từ bản vẽ\n*đến bàn giao*', en: 'Design & project\nmanagement, from\n*drawing to handover*' },
  { vi: 'Logistics cho\nkết cấu siêu trường\n*đúng tiến độ*', en: 'Logistics for\noversized structures\n*on schedule*' },
];

export const heroServices = menuServices.map((s, i) => ({
  label: { vi: s.label.vi.join(' '), en: s.label.en.join(' ') } as L,
  title: titles[i] ?? titles[1],
}));
