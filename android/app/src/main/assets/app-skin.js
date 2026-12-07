/*
 * App-only visual tweaks. Injected into the live page by MainActivity, so the
 * website stays the source of truth and these changes never appear on Vercel.
 */
(function () {
  "use strict";

  var hasBottomNav = !!document.querySelector(".bottom-nav");

  // 1) Old builds of the page had a top navbar and a footer. If the live page
  // is still on that version, hide them only when the new bottom nav exists so
  // the user is never left without navigation.
  if (hasBottomNav) {
    var topNav = document.querySelector("nav.navbar.navbar-dark");
    if (topNav && topNav.parentNode) topNav.parentNode.removeChild(topNav);
    var footer = document.getElementById("contact") || document.querySelector("footer");
    if (footer && footer.parentNode) footer.parentNode.removeChild(footer);
  }

  // 2) App-only skin: solid bottom bar, no expensive blur/shadow work, version
  // badge pinned above the navbar, and hidden scrollbars.
  if (!document.getElementById("appSkinStyle")) {
    var style = document.createElement("style");
    style.id = "appSkinStyle";
    style.textContent = [
      ".bottom-nav{background:rgba(8,13,28,.96)!important;backdrop-filter:none!important;",
      "-webkit-backdrop-filter:none!important}",
      ".settings-sheet__panel,.settings-row,.settings-close{backdrop-filter:none!important;",
      "-webkit-backdrop-filter:none!important}",
      "footer#contact,footer{display:none!important}",
      "html,body{scrollbar-width:none!important;-ms-overflow-style:none!important}",
      "html::-webkit-scrollbar,body::-webkit-scrollbar{width:0!important;height:0!important;display:none!important}",
      "body{padding-bottom:calc(96px + env(safe-area-inset-bottom,0px))!important}",
      "#appVersionBadge{position:fixed;left:0;right:0;bottom:calc(100px + env(safe-area-inset-bottom,0px));z-index:9999;text-align:center;",
      "font:500 11px/1.2 Poppins,sans-serif;letter-spacing:.4px;color:rgba(165,180,207,.78);",
      "text-shadow:0 1px 4px rgba(0,0,0,.75);pointer-events:none;user-select:none}",
      // App-only performance skin: keep the weather scenery, drop expensive blur/shadows.
      ".form-control,.todayDate,.forecast-panel{backdrop-filter:none!important;",
      "-webkit-backdrop-filter:none!important;background-color:rgba(13,20,40,.92)!important}",
      ".todayDate,.forecast-panel{box-shadow:0 10px 28px -18px rgba(2,6,23,.9)!important;",
      "will-change:auto!important;transition:border-color .2s ease!important}",
      ".todayDate:hover,.forecast-panel:hover{transform:none!important;",
      "box-shadow:0 12px 30px -18px rgba(2,6,23,.9)!important}",
      ".brand-logo{animation:none!important;box-shadow:none!important}",
      ".weather-icon-animate{animation:popIn .35s ease both!important}",
      ".fade-in,.card-animate,.weather-temp-animate{animation-duration:.25s!important;animation-delay:0s!important}",
      ".fx-sun::before{display:none!important}",
      ".fx-sun{box-shadow:0 0 28px rgba(251,191,36,.28)!important;animation-duration:18s!important}",
      ".fx-moon{box-shadow:0 0 28px rgba(191,219,254,.3)!important;animation-duration:18s!important}",
      ".fx-stars{animation-duration:9s!important}",
      ".fx-cloud{animation-duration:48s!important;box-shadow:none!important;will-change:transform!important}",
      ".fx-cloud--2{animation-duration:64s!important}.fx-cloud--3{animation-duration:80s!important}",
      ".fx-cloud__drops{animation-duration:1.1s!important}",
      ".fx-snow{animation-duration:22s!important}",
      ".fx-fog{filter:none!important;animation-duration:26s!important}",
      ".skeleton-overlay *{animation:none!important}",
      "@media(max-width:420px){.settings-sheet__panel{padding-left:14px!important;padding-right:14px!important}}"
    ].join("");
    (document.head || document.documentElement).appendChild(style);
  }

  // 3) Version name pinned above the bottom navbar (never shown on the website).
  var version = String(window.APP_VERSION || "").trim();
  if (version && !document.getElementById("appVersionBadge")) {
    var badge = document.createElement("div");
    badge.id = "appVersionBadge";
    badge.textContent = "weather app v" + version;
    (document.body || document.documentElement).appendChild(badge);
  }

  // 4) Bottom-nav alerts button uses the Android bridge when running inside the app.
  var bell = document.getElementById("appBellBtn");
  var bridge = window.WeatherBridge;
  if (bell && bridge) {
    function paintBell() {
      var on = false;
      try { on = !!bridge.getNotificationsEnabled(); } catch (e) {}
      bell.classList.toggle("is-on", on);
      var icon = bell.querySelector("i");
      if (icon) icon.className = on ? "fa-solid fa-bell" : "fa-regular fa-bell";
      bell.setAttribute("aria-label", on ? "Notifications on" : "Notifications off");
      bell.title = on ? "Notifications on" : "Notifications off";
    }
    paintBell();
    bell.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopImmediatePropagation();
      try {
        bridge.setNotificationsEnabled(!bridge.getNotificationsEnabled());
        setTimeout(paintBell, 700);
        setTimeout(paintBell, 1800);
      } catch (err) {}
    }, true);
    window.addEventListener("focus", paintBell);
  }
})();
