import { r as React } from './vendor-react-BepOdtPn.js';

const h = React.createElement;

function canInstall() {
  const ios = /iPad|iPhone|iPod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const installed = navigator.standalone === true
    || window.matchMedia('(display-mode: standalone)').matches;
  const native = window.LichVietNativeBridge
    || window.Capacitor?.isNativePlatform?.()
    || window.location.protocol === 'capacitor:';
  return ios && !installed && !native;
}

export function IosInstallNotice() {
  const [eligible, setEligible] = React.useState(canInstall);
  const [dismissed, setDismissed] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const dialog = React.useRef(null);
  const trigger = React.useRef(null);

  React.useEffect(() => {
    const mode = window.matchMedia('(display-mode: standalone)');
    const update = () => setEligible(canInstall());
    const installed = () => { setEligible(false); setOpen(false); };
    mode.addEventListener('change', update);
    window.addEventListener('appinstalled', installed);
    return () => {
      mode.removeEventListener('change', update);
      window.removeEventListener('appinstalled', installed);
    };
  }, []);

  React.useEffect(() => {
    if (!open || !eligible || dismissed) return;
    const element = dialog.current;
    const previousOverflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      element.close();
      document.body.style.overflow = previousOverflow;
      trigger.current?.focus({ preventScroll: true });
    };
  }, [open, eligible, dismissed]);

  if (!eligible || dismissed) return null;
  return h(React.Fragment, null,
    h('aside', { className: 'ios-install-notice', 'aria-label': 'Cài ứng dụng trên iPhone và iPad' },
      h('button', { ref: trigger, type: 'button', className: 'ios-install-open',
        onClick: () => setOpen(true), 'aria-haspopup': 'dialog' },
      h('span', { 'aria-hidden': true, className: 'ios-install-symbol' }, '＋'),
      h('span', null, 'Đưa ứng dụng ra Màn hình chính',
        h('small', null, 'iPhone / iPad · Chạm xem hướng dẫn'))),
      h('button', { type: 'button', className: 'ios-install-dismiss',
        'aria-label': 'Ẩn gợi ý cài ứng dụng', onClick: () => setDismissed(true) }, '×')),
    h('dialog', { ref: dialog, className: 'ios-install-dialog',
      'aria-labelledby': 'ios-install-title',
      onCancel: () => setOpen(false), onClose: () => setOpen(false),
      onClick: event => { if (event.target === event.currentTarget) setOpen(false); } },
      h('div', { className: 'ios-install-content' },
        h('h2', { id: 'ios-install-title' }, 'Thêm ứng dụng vào Màn hình chính'),
        h('p', null, 'Mở Phùng tộc gia phả nhanh như một ứng dụng trên iPhone hoặc iPad.'),
        h('ol', null,
          h('li', null, 'Mở trang này bằng ', h('strong', null, 'Safari'), '. Nếu đang dùng Zalo hoặc Facebook, hãy mở menu của trình duyệt trong ứng dụng và chọn mở bằng Safari, hoặc sao chép địa chỉ sang Safari.'),
          h('li', null, 'Chạm ', h('strong', null, 'Chia sẻ'), ' — biểu tượng hình vuông có mũi tên hướng lên trên thanh công cụ Safari.'),
          h('li', null, 'Chọn ', h('strong', null, 'Thêm vào Màn hình chính'), '. Nếu chưa thấy, kéo xuống trong menu chia sẻ.'),
          h('li', null, 'Bật ', h('strong', null, 'Mở dưới dạng ứng dụng'), ' nếu có, rồi chạm ', h('strong', null, 'Thêm'), '.')),
        h('p', null, 'Lần sau, chạm biểu tượng Phùng tộc gia phả trên Màn hình chính để mở.'),
        h('button', { type: 'button', className: 'ios-install-done', onClick: () => setOpen(false) }, 'Đã hiểu'))));
}
