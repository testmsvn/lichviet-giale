import { r as React } from './vendor-react-BepOdtPn.js';

const h = React.createElement;
const appUrl = new URL('../gia-tien/index.html', import.meta.url);
const legacyKeys = ['lv_family_genealogy_v1', 'lv_anniversary_book_v1'];

function exportLegacy() {
  const data = { format: 'lichviet-legacy-backup', version: 1, exportedAt: new Date().toISOString() };
  for (const key of legacyKeys) {
    try { data[key] = JSON.parse(localStorage.getItem(key) || 'null'); }
    catch { data[key] = localStorage.getItem(key); }
  }
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'gia-tien-du-lieu-cu.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function AncestralAnniversaryBook({ initialSubTab } = {}) {
  const frame = React.useRef(null);
  const [height, setHeight] = React.useState(720);
  const [loaded, setLoaded] = React.useState(false);
  const [hasLegacy] = React.useState(() => {
    try { return legacyKeys.some(key => localStorage.getItem(key)); } catch { return false; }
  });
  React.useEffect(() => {
    const resize = () => {
      const top = frame.current?.getBoundingClientRect().top || 150;
      setHeight(Math.max(420, window.innerHeight - Math.max(0, top) - 86));
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);
  const src = new URL(appUrl);
  src.searchParams.set('embedded', '1');
  if (initialSubTab === 'cay-gia-pha') src.searchParams.set('view', 'tree');
  const buttonStyle = { padding: '7px 10px', border: '1px solid #C28E3A', borderRadius: 8, background: '#FFFDF7', color: '#7F1D1D', font: 'inherit', fontSize: 12, cursor: 'pointer', textDecoration: 'none' };
  return h('section', { 'aria-label': 'Gia Tiên — Gia phả dòng họ', style: { border: '1px solid #C28E3A', borderRadius: 14, overflow: 'hidden', background: '#FFFDF7', boxShadow: '0 4px 16px #6d121212' } },
    h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, padding: '10px 12px', borderBottom: '1px solid #E5C687', background: 'linear-gradient(180deg,#FFFDF7,#FAF3E3)' } },
      h('div', null,
        h('h2', { style: { margin: 0, color: '#7F1D1D', fontFamily: 'var(--font-serif)', fontSize: 18 } }, 'Gia Tiên'),
        h('p', { style: { margin: '3px 0 0', fontSize: 12, color: '#6E533E' } }, 'Gia phả dòng họ · Nguồn cội · Tưởng nhớ tổ tiên')),
      h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap' } },
        hasLegacy && h('button', { type: 'button', onClick: exportLegacy, style: buttonStyle, title: 'Tải bản lưu dữ liệu của mục Gia Tiên trước đây trên thiết bị này' }, 'Sao lưu dữ liệu cũ'),
        h('a', { href: appUrl.href, target: '_blank', rel: 'noopener', style: buttonStyle }, 'Mở rộng ↗'))),
    !loaded && h('p', { role: 'status', style: { padding: '0 12px', color: '#7F1D1D' } }, 'Đang mở gia phả…'),
    h('iframe', { ref: frame, src: src.href, title: 'Gia phả dòng họ', onLoad: () => setLoaded(true), allow: 'autoplay; camera; clipboard-read; clipboard-write; fullscreen', allowFullScreen: true, style: { display: 'block', width: '100%', height, border: 0, background: '#F9F0DC' } }));
}
