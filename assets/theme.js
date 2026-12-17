// 테마 전환: 시스템(기기 설정) / 라이트 / 다크. 페이지 CSS의 prefers-color-scheme 미디어 규칙을 켜고 끄는 방식이라 각 페이지 CSS는 그대로 둠.
(function () {
  var KEY = "theme", MODES = ["system", "light", "dark"], LABEL = { system: "시스템", light: "라이트", dark: "다크" };
  var rules = [];
  function collect(list) {
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (r.media && r.cssRules) {
        var t = r.media.mediaText;
        if (/prefers-color-scheme/.test(t) || r.__orig) { r.__orig = r.__orig || t; rules.push(r); }
        collect(r.cssRules);
      }
    }
  }
  function sheets() { rules = []; for (var i = 0; i < document.styleSheets.length; i++) { try { collect(document.styleSheets[i].cssRules); } catch (e) {} } }
  function get() { try { var v = localStorage.getItem(KEY); return MODES.indexOf(v) >= 0 ? v : "system"; } catch (e) { return "system"; } }
  function apply(m) {
    sheets();
    rules.forEach(function (r) {
      var o = r.__orig, isDark = /prefers-color-scheme:\s*dark/.test(o);
      r.media.mediaText = m === "system" ? o : (isDark === (m === "dark") ? "all" : "not all");
    });
    var root = document.documentElement;
    root.style.colorScheme = m === "system" ? "" : m;
    root.setAttribute("data-theme", m);
    var b = document.getElementById("theme-btn");
    if (b) { b.dataset.m = m; b.querySelector(".tl-v").textContent = LABEL[m]; b.setAttribute("aria-label", "테마: " + LABEL[m] + " (눌러서 바꾸기)"); b.title = "테마: " + LABEL[m]; }
  }
  apply(get());
  document.addEventListener("DOMContentLoaded", function () {
    var nav = document.querySelector(".nav");
    if (!nav) return;
    var b = document.createElement("button");
    b.type = "button"; b.id = "theme-btn"; b.className = "theme-btn";
    b.innerHTML = '<svg class="i-system" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 0 0 16z" fill="currentColor" stroke="none"/></svg>'
      + '<svg class="i-light" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
      + '<svg class="i-dark" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>'
      + '<span class="tl"><span class="tl-k">테마 </span><span class="tl-v"></span></span>';
    nav.appendChild(b);
    b.onclick = function () {
      var m = MODES[(MODES.indexOf(get()) + 1) % MODES.length];
      try { localStorage.setItem(KEY, m); } catch (e) {}
      apply(m);
    };
    apply(get());
  });
  // 다른 탭에서 바꾸면 같이 바뀜
  window.addEventListener("storage", function (e) { if (e.key === KEY) apply(get()); });
})();
