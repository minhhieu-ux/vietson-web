// Instant language switch: swaps every translated text and attribute in place and updates the URL,
// without reloading (the 3D scene and scroll position stay as they are).
// Markup contract (helpers tx / txLines / xa in src/i18n/index.ts):
//   [data-vi][data-en]                 → innerHTML per language
//   [data-x="a b"] + data-x-a-vi / -en  → attribute values per language
//   [data-switch-lang="vi|en"]          → links that trigger the switch
//   #i18n-meta (JSON)                   → title, description and path per language

const meta = JSON.parse(document.getElementById('i18n-meta')?.textContent || '{}');
const langs = Object.keys(meta);

export function currentLang() {
  return document.documentElement.lang;
}

export function setLang(lang, { push = true } = {}) {
  if (!meta[lang] || lang === currentLang()) return;
  document.documentElement.lang = lang;

  for (const el of document.querySelectorAll('[data-vi][data-en]')) el.innerHTML = el.dataset[lang];
  for (const el of document.querySelectorAll('[data-x]')) {
    for (const name of el.dataset.x.split(' ')) {
      const v = el.getAttribute(`data-x-${name}-${lang}`);
      if (v !== null) el.setAttribute(name, v);
    }
  }
  // language links in the open menu: underline the current one
  for (const el of document.querySelectorAll('.pn-foot [data-switch-lang]')) {
    const on = el.dataset.switchLang === lang;
    el.toggleAttribute('aria-current', on);
    if (on) el.setAttribute('aria-current', 'true');
    el.classList.toggle('uline', !on);
  }

  const m = meta[lang];
  document.title = m.title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', m.description);
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', m.title);
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', m.description);
  document.querySelector('meta[property="og:locale"]')?.setAttribute('content', lang === 'vi' ? 'vi_VN' : 'en_US');
  if (push && location.pathname !== m.path) history.pushState({ lang }, '', m.path + location.hash);

  document.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
}

if (langs.length) {
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('[data-switch-lang]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return; // let "open in new tab" work
    e.preventDefault();
    setLang(a.dataset.switchLang);
  });
  addEventListener('popstate', () => {
    const lang = langs.find((l) => meta[l].path === location.pathname);
    if (lang) setLang(lang, { push: false });
  });
}
