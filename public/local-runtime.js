/* Compatibility layer for the publicly distributed frontend. All cloud data goes to our own API. */
(() => {
  const originalFetch = window.fetch.bind(window);
  try {
    const meta = JSON.parse(
      localStorage.getItem("lv_family_cloud_meta_v1") || "null",
    );
    if (meta?.familyId?.startsWith("LOCAL-"))
      localStorage.removeItem("lv_family_cloud_meta_v1");
  } catch {}
  const storageKey = "lv_server_sync_v2";
  const read = () => {
    try {
      return JSON.parse(
        localStorage.getItem(storageKey) || '{"versions":{},"pending":{}}',
      );
    } catch {
      return { versions: {}, pending: {} };
    }
  };
  const persist = (state) =>
    localStorage.setItem(storageKey, JSON.stringify(state));
  const json = (data, status = 200) =>
    new Response(JSON.stringify(data), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  let statusButton,
    lastGoogleStatus = null,
    activeConflict = null,
    retrying = false;
  const status = (text) => {
    if (statusButton) statusButton.textContent = text;
  };
  const resource = (path, body, url) =>
    path.includes("/giapha/")
      ? "clan:" + (body.clanCode || url.searchParams.get("code") || "new")
      : "book:" + (body.familyId || url.searchParams.get("familyId") || "new");
  const queue = (key, path, body) => {
    const state = read();
    state.pending[key] = { path, body, time: Date.now() };
    persist(state);
  };
  function showConflict(key) {
    if (activeConflict) return;
    activeConflict = key;
    const dialog = document.createElement("dialog");
    dialog.style.cssText =
      "max-width:440px;border:1px solid #b88a43;border-radius:16px;padding:24px;background:#fffaf0;color:#52251c;font:15px/1.6 system-ui";
    const title = document.createElement("h3");
    title.textContent = "Có thay đổi từ thiết bị khác";
    dialog.append(title);
    const text = document.createElement("p");
    text.textContent =
      "Dữ liệu bạn vừa sửa vẫn được giữ trên thiết bị. Bạn có thể tải bản sao lưu trước khi chọn cách xử lý.";
    dialog.append(text);
    const button = (label, fn) => {
      const b = document.createElement("button");
      b.textContent = label;
      b.style.cssText =
        "display:block;margin:10px 0;padding:10px;width:100%;cursor:pointer";
      b.onclick = fn;
      dialog.append(b);
    };
    const close = () => {
      activeConflict = null;
      dialog.close();
      dialog.remove();
    };
    button("Tải bản thay đổi của thiết bị", () => {
      const data = read().pending[key];
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = "lichviet-thay-doi-chua-dong-bo.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    button("Dùng bản trên máy chủ", () => {
      const state = read();
      delete state.pending[key];
      delete state.versions[key];
      persist(state);
      close();
      location.reload();
    });
    button("Lưu bản thiết bị này thay cho phần vừa sửa", async () => {
      const state = read(),
        pending = state.pending[key];
      if (!pending) return close();
      const clan = key.startsWith("clan:");
      const url = clan
        ? "/api/giapha/get?code=" + encodeURIComponent(pending.body.clanCode)
        : "/api/family-book/get?familyId=" +
          encodeURIComponent(pending.body.familyId);
      const response = await originalFetch(url);
      const latest = await response.json();
      if (!latest.ok) {
        text.textContent = latest.error;
        return;
      }
      pending.body.baseRevision = latest.revision;
      queue(key, pending.path, pending.body);
      close();
      await window.fetch(pending.path, {
        method: "POST",
        body: JSON.stringify(pending.body),
      });
    });
    button("Để sau", close);
    document.body.append(dialog);
    dialog.showModal();
    dialog.addEventListener("cancel", () => {
      activeConflict = null;
      dialog.remove();
    });
  }
  window.fetch = async (input, options = {}) => {
    const url = new URL(
      typeof input === "string" ? input : input.url,
      location.href,
    );
    if (url.origin !== location.origin || !url.pathname.startsWith("/api/"))
      return originalFetch(input, options);
    const path = url.pathname,
      method = (options.method || "GET").toUpperCase();
    let body = {};
    if (typeof options.body === "string") {
      try {
        body = JSON.parse(options.body);
      } catch {}
    }
    const key = resource(path, body, url),
      state = read();
    const writing = [
      "/api/family-book/save",
      "/api/giapha/publish",
      "/api/giapha/review-request",
    ].includes(path);
    const reading = ["/api/family-book/get", "/api/giapha/get"].includes(path);
    if (reading && state.pending[key])
      return json(
        { ok: false, error: "Đang giữ thay đổi chưa đồng bộ trên thiết bị." },
        409,
      );
    if (
      writing &&
      body.baseRevision === undefined &&
      state.versions[key] !== undefined
    )
      body.baseRevision = state.versions[key];
    const headers = new Headers(options.headers);
    headers.set("X-LV-Client", "web");
    if (method !== "GET") {
      headers.set("Content-Type", "application/json");
      options = { ...options, body: JSON.stringify(body) };
    }
    if (writing) queue(key, path, body);
    try {
      const response = await originalFetch(url, {
        ...options,
        headers,
        credentials: "same-origin",
      });
      let data;
      try {
        data = await response.clone().json();
      } catch {
        return response;
      }
      if (data.ok) {
        const fresh = read();
        if (data.revision !== undefined) {
          const actual = data.clanCode
            ? "clan:" + data.clanCode
            : data.familyId
              ? "book:" + data.familyId
              : key;
          fresh.versions[actual] = data.revision;
        }
        if (writing) {
          if (JSON.stringify(fresh.pending[key]?.body) === JSON.stringify(body))
            delete fresh.pending[key];
        }
        if ((writing || reading) && data.googleStorage) {
          lastGoogleStatus = data.googleStorage;
          status(
            data.googleStorage.pending
              ? data.googleStorage.configured
                ? "Đã lưu · chờ Google"
                : "Đã lưu · chưa cấu hình Google"
              : "Đã đồng bộ",
          );
        } else if (writing) {
          status("Đã đồng bộ");
        }
        persist(fresh);
      } else if (writing) {
        if (response.status === 409 || response.status === 428) {
          status("Cần xử lý thay đổi");
          setTimeout(() => showConflict(key), 0);
        } else
          status(
            response.status === 401 ? "Đăng nhập để đồng bộ" : "Chưa đồng bộ",
          );
      }
      return response;
    } catch (error) {
      if (writing) {
        if (!read().pending[key]) queue(key, path, body);
        status("Đã giữ thay đổi · Chờ mạng");
        return json(
          {
            ok: false,
            error:
              "Mất kết nối. Thay đổi đã được giữ trên thiết bị và sẽ gửi lại khi có mạng.",
          },
          503,
        );
      }
      throw error;
    }
  };
  async function retry() {
    if (retrying || !navigator.onLine) return;
    retrying = true;
    try {
      for (const [key, entry] of Object.entries(read().pending)) {
        if (activeConflict === key) continue;
        const r = await window.fetch(entry.path, {
          method: "POST",
          body: JSON.stringify(entry.body),
        });
        if (!r.ok) break;
      }
    } finally {
      retrying = false;
    }
  }
  window.lvShareBook = (meta, labels = []) => {
    if (!meta?.familyId) {
      try {
        meta = JSON.parse(
          localStorage.getItem("lv_family_cloud_meta_v1") || "null",
        );
      } catch {}
    }
    const url = new URL("/so-gio-gia-tien", location.origin);
    if (meta?.familyId) url.searchParams.set("family", meta.familyId);
    if (meta?.joinKey) url.searchParams.set("key", meta.joinKey);
    if (labels.length) url.searchParams.set("nhom", labels.join("|"));
    return url.href;
  };
  window.lvServerLogout = async () => {
    await window.fetch("/api/auth/logout", { method: "POST", body: "{}" });
    localStorage.removeItem("lv_family_cloud_meta_v1");
    status("Đã đăng xuất");
  };
  window.addEventListener("online", retry);
  window.addEventListener("load", () => {
    if ("serviceWorker" in navigator)
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    statusButton = document.createElement("button");
    statusButton.type = "button";
    statusButton.setAttribute("aria-label", "Trạng thái đồng bộ tài khoản");
    statusButton.textContent = "Tài khoản & đồng bộ";
    statusButton.style.cssText =
      "position:fixed;bottom:2px;right:2px;z-index:45;background:#fff8e8;color:#7f1d1d;border:1px solid #cba66a;padding:4px 8px;font:11px system-ui;border-radius:7px;cursor:pointer";
    statusButton.onclick = async () => {
      const pending = Object.keys(read().pending);
      if (pending.length) return showConflict(pending[0]);
      try {
        const r = await originalFetch("/api/auth/session");
        const data = await r.json();
        const dialog = document.createElement("dialog");
        dialog.style.cssText =
          "max-width:420px;border-radius:16px;padding:24px;background:#fffaf0;border:1px solid #cba66a;font:15px/1.6 system-ui";
        const p = document.createElement("p");
        p.textContent = data.authenticated
          ? "Đã đăng nhập. Sổ giỗ và gia phả được lưu trên máy chủ của ứng dụng."
          : "Đăng nhập để lưu sổ giỗ và gia phả trên nhiều thiết bị.";
        dialog.append(p);
        if (lastGoogleStatus?.pending) {
          const detail = document.createElement("p");
          detail.textContent = lastGoogleStatus.configured
            ? `Google Sheets/Drive: ${lastGoogleStatus.pending} mục đang chờ. ${lastGoogleStatus.error || ""}`
            : "Gia phả đã lưu trên máy chủ và đang chờ cấu hình Google Sheets/Drive.";
          dialog.append(detail);
        }
        for (const provider of ["google", "zalo"]) {
          const link = document.createElement("a");
          link.style.cssText = "display:block;padding:10px;color:#8b1e1e";
          link.textContent =
            (data.providers[provider] ? "Đăng nhập " : "Chưa cấu hình ") +
            (provider === "google" ? "Google" : "Zalo");
          if (data.providers[provider])
            link.href = "/api/" + provider + "-oauth/start";
          dialog.append(link);
        }
        if (data.authenticated) {
          const logout = document.createElement("button");
          logout.textContent = "Đăng xuất";
          logout.onclick = async () => {
            await window.lvServerLogout();
            location.reload();
          };
          dialog.append(logout);
        }
        const close = document.createElement("button");
        close.textContent = "Đóng";
        close.style.margin = "10px";
        close.onclick = () => {
          dialog.close();
          dialog.remove();
        };
        dialog.append(close);
        document.body.append(dialog);
        dialog.showModal();
      } catch {
        status("Chưa kết nối được máy chủ");
      }
    };
    document.body.append(statusButton);
    setTimeout(retry, 2000);
    setInterval(() => {
      if (document.visibilityState === "visible" && navigator.onLine) {
        retry();
        window.dispatchEvent(new Event("focus"));
      }
    }, 20000);
  });
})();
