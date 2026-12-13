/* Static hosting adapter. No server credentials, fake login, or cloud writes. */
(() => {
  const { base, cloudAppUrl } = window.LV_PAGES;
  const nativeFetch = window.fetch.bind(window);
  const appUrl = (path) => base + path.replace(/^\//, "");
  window.lvPathname = () =>
    location.pathname.startsWith(base)
      ? "/" + location.pathname.slice(base.length)
      : location.pathname;
  window.lvOAuthStart = (provider) => appUrl("cloud.html") + "#" + provider;
  const message =
    "Bản GitHub Pages lưu dữ liệu trên thiết bị. Hãy dùng chức năng xuất và nhập tệp để sao lưu dữ liệu.";
  window.fetch = async (input, options = {}) => {
    const url = new URL(
      typeof input === "string" ? input : input.url || input,
      location.href,
    );
    if (url.origin === location.origin && url.pathname.startsWith("/api/")) {
      const path = url.pathname;
      let data = { ok: false, error: message, code: "STATIC_HOSTING" };
      let status = 503;
      if (path === "/api/stats/heartbeat" || path === "/api/auth/logout") {
        data = { ok: true };
        status = 200;
      }
      if (path === "/api/auth/session") {
        data = {
          ok: true,
          authenticated: false,
          providers: { google: false, zalo: false },
          mode: "static",
        };
        status = 200;
      }
      return new Response(JSON.stringify(data), {
        status,
        headers: { "Content-Type": "application/json" },
      });
    }
    return nativeFetch(input, options);
  };
  for (const method of ["pushState", "replaceState"]) {
    const original = history[method].bind(history);
    history[method] = (state, title, url) => {
      if (
        typeof url === "string" &&
        url.startsWith("/") &&
        !url.startsWith("//") &&
        !url.startsWith(base)
      )
        url = appUrl(url);
      return original(state, title, url);
    };
  }
  window.lvServerLogout = async () => {
    localStorage.removeItem("lv_family_cloud_meta_v1");
  };
  window.lvShareBook = () =>
    new URL(appUrl("cloud.html"), location.origin).href;
  // Ordinary absolute links from the compiled UI stay within this project.
  document.addEventListener(
    "click",
    (event) => {
      const anchor = event.target.closest?.("a[href]");
      if (!anchor) return;
      const url = new URL(anchor.href, location.href);
      if (url.origin === location.origin && url.pathname.startsWith("/api/")) {
        event.preventDefault();
        location.href = appUrl("cloud.html");
      } else if (
        url.origin === location.origin &&
        !url.pathname.startsWith(base)
      ) {
        event.preventDefault();
        location.href = appUrl(url.pathname) + url.search + url.hash;
      }
    },
    true,
  );
  window.addEventListener("load", () => {
    if ("serviceWorker" in navigator)
      navigator.serviceWorker
        .register(appUrl("sw.js"), { scope: base })
        .catch(() => {});
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Thông tin lưu dữ liệu";
    button.setAttribute("aria-label", "Thông tin lưu dữ liệu");
    button.style.cssText =
      "position:fixed;right:3px;bottom:3px;z-index:45;border:1px solid #cba66a;border-radius:7px;background:#fff8e8;color:#7f1d1d;font:11px system-ui;padding:5px 8px;cursor:pointer";
    button.onclick = () => {
      location.href = appUrl("cloud.html");
    };
    document.body.append(button);
  });
})();
