// Viet Son's founding date (29/01/2004) and the full years since, worked out when the site is built, so the home
// page and /ve-viet-son always say the same (reviewer: 21+ was stale; at the end of 2026 it is 22+)
export const founded = new Date('2004-01-29');
const now = new Date();
export const yearsInBusiness = now.getFullYear() - founded.getFullYear() - (now < new Date(now.getFullYear(), founded.getMonth(), founded.getDate()) ? 1 : 0);
