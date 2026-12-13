/* Retire only the previous Gia Tiên store, once per browser for this project. */
(() => {
  try {
    const marker = 'phungtoc.legacy-retired.v1';
    if (!localStorage.getItem(marker)) {
      for (const key of ['lv_family_genealogy_v1', 'lv_anniversary_book_v1', 'lv_family_cloud_meta_v1', 'lv_server_sync_v2']) localStorage.removeItem(key);
      localStorage.setItem(marker, '1');
    }
  } catch {}
})();
