/**
 * Section 6 (likova.space-style figures over the 3D stadium, Section6.astro + section6.js): one figure per stretch of
 * the section's scroll, in order; the hairline above them has one segment per figure.
 * caption: left, under the hairline (caption/lg, uppercase); pre: optional, right, before the number (same style);
 * value: the big number (Display). Keep value short (≤ 6 characters: it is 160 px tall at 1920).
 * TODO: placeholder figures for the stadium frame shown in the scene, until the real project's numbers come.
 */
import type { Lang } from '../i18n';

type L = Record<Lang, string>;
export interface S6Figure { caption: L; pre?: L; value: string }

export const s6Figures: S6Figure[] = [
  { caption: { vi: 'Nhịp mái vòm lớn nhất, mét', en: 'Largest roof span, metres' }, value: '80' },
  { caption: { vi: 'Thép kết cấu, tấn', en: 'Structural steel, tonnes' }, value: '4 800' },
  { caption: { vi: 'Cấu kiện được lắp dựng', en: 'Members erected' }, value: '12 650' },
  { caption: { vi: 'Hoàn thành lắp dựng', en: 'Erection completed in the' }, pre: { vi: 'Quý 3 năm', en: '3rd quarter of' }, value: '2025' },
];
