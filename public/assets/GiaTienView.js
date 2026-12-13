import { r as React } from './vendor-react-BepOdtPn.js';
const h = React.createElement;
const appUrl = new URL('../gia-tien/index.html', import.meta.url);

export function AncestralAnniversaryBook({ initialSubTab } = {}) {
  const frame = React.useRef(null);
  const [height, setHeight] = React.useState(720);
  const [expanded, setExpanded] = React.useState(false);
  React.useEffect(() => {
    const receive = event => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      if (event.data?.type === 'phungtoc:tree-fullscreen' && typeof event.data.active === 'boolean') setExpanded(event.data.active);
    };
    const escape = event => {
      if (event.key === 'Escape') frame.current?.contentWindow?.postMessage({ type: 'phungtoc:exit-tree-fullscreen' }, window.location.origin);
    };
    window.addEventListener('message', receive);
    window.addEventListener('keydown', escape);
    return () => { window.removeEventListener('message', receive); window.removeEventListener('keydown', escape); };
  }, []);
  React.useEffect(() => {
    if (!expanded) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.body.classList.add('phungtoc-tree-fullscreen');
    return () => { document.body.style.overflow = previous; document.body.classList.remove('phungtoc-tree-fullscreen'); };
  }, [expanded]);
  React.useEffect(() => {
    const resize = () => {
      const top = frame.current?.getBoundingClientRect().top || 60;
      const bottom = document.querySelector('.bottom-folk-nav')?.getBoundingClientRect().top || window.innerHeight;
      setHeight(Math.max(360, bottom - Math.max(0, top) - 8));
    };
    resize();
    window.addEventListener('resize', resize);
    window.visualViewport?.addEventListener('resize', resize);
    return () => { window.removeEventListener('resize', resize); window.visualViewport?.removeEventListener('resize', resize); };
  }, []);
  const src = new URL(appUrl);
  src.searchParams.set('embedded', '1');
  if (initialSubTab === 'cay-gia-pha') src.searchParams.set('view', 'tree');
  return h('section', { 'aria-label': 'Gia Tiên — Phùng tộc gia phả', style: expanded ? { position:'fixed', inset:0, width:'100vw', height:'100dvh', zIndex:2147483000, background:'#FFFDF7' } : { border: '1px solid #E5C687', borderRadius: 10, overflow: 'hidden', background: '#FFFDF7' } },
    h('iframe', { ref: frame, src: src.href, title: 'Phùng tộc gia phả', allow: 'autoplay; camera; clipboard-read; clipboard-write; fullscreen', allowFullScreen: true, style: { display: 'block', width: '100%', height: expanded ? '100%' : height, border: 0, background: '#F9F0DC' } }));
}
