// Asset export panel: open the home page with ?export (e.g. /?export) to save stills of the 3D scene as PNG.
// For designers making UI assets; never shown to normal visitors.

const LABELS = {
  overview: 'Overview (preloader)',
  hero: 'Hero — crane at rest',
  swing: 'Crane carrying the beam',
  seated: 'Beam seated (green)',
  release: 'Hook released',
  frontal: 'Frontal elevation',
};

const SIZES = [
  ['3840×2160 (4K)', 3840, 2160],
  ['2560×1440', 2560, 1440],
  ['1920×1080', 1920, 1080],
  ['2039×1148 (Figma frame)', 2039, 1148],
  ['Current window', 0, 0],
];

/** @param {{ capture: Function, stills: string[] }} api */
export function mountExportPanel(api) {
  const panel = document.createElement('div');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', '3D asset export');
  panel.style.cssText = 'position:fixed;z-index:100;left:16px;top:50%;transform:translateY(-50%);width:280px;padding:16px;border-radius:8px;background:#fff;color:#070e1a;font:500 13px/1.4 system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.4);color-scheme:light';
  panel.innerHTML = `
    <strong style="display:block;font-size:15px;margin-bottom:10px">Export 3D stills (PNG)</strong>
    <label style="display:block;margin-bottom:8px">Size
      <select data-size style="display:block;width:100%;margin-top:4px;padding:6px">${SIZES.map(([l], i) => `<option value="${i}">${l}</option>`).join('')}</select>
    </label>
    <label style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-transparent> Transparent background</label>
    <label style="display:flex;gap:6px;align-items:center;margin-bottom:10px"><input type="checkbox" data-hidecrane> Hide crane</label>
    <div data-buttons style="display:grid;gap:6px"></div>
    <button data-all style="margin-top:10px;width:100%;padding:8px;border:0;border-radius:4px;background:#0e68b2;color:#fff;font:inherit;cursor:pointer">Export all</button>
    <p data-status style="margin:8px 0 0;color:#5b6b7d;min-height:1.4em"></p>`;
  document.body.appendChild(panel);
  window.vietsonScene = api; // also scriptable from the console: await vietsonScene.capture({ phase: 'hero', width: 3840, height: 2160 })

  const $ = (sel) => panel.querySelector(sel);
  const status = $('[data-status]');
  const buttons = $('[data-buttons]');

  const options = () => {
    const [, w, h] = SIZES[Number($('[data-size]').value)];
    return { width: w || innerWidth, height: h || innerHeight, transparent: $('[data-transparent]').checked, hideCrane: $('[data-hidecrane]').checked };
  };

  async function save(phase) {
    const o = options();
    status.textContent = `Rendering ${phase}…`;
    const blob = await api.capture({ phase, ...o });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `vietson-3d-${phase}-${o.width}x${o.height}${o.transparent ? '-transparent' : ''}${o.hideCrane ? '-nocrane' : ''}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    status.textContent = `Saved ${a.download}`;
  }

  for (const phase of api.stills) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = LABELS[phase] ?? phase;
    b.style.cssText = 'padding:7px 10px;border:1px solid #d5dde6;border-radius:4px;background:#f4f6f9;color:#070e1a;font:inherit;text-align:left;cursor:pointer';
    b.addEventListener('click', () => save(phase));
    buttons.appendChild(b);
  }
  $('[data-all]').addEventListener('click', async () => { for (const phase of api.stills) await save(phase); });
}
