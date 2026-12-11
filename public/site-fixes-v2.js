(function () {
  "use strict";
  var TEAM = {
    "ahmad-waleed": "ahmad-waleed-v2.webp",
    "mian-behzad": "mian-behzad-v2.webp",
    "chahat": "chahat-v2.webp",
    "shawal": "shawal-v2.webp",
    "remsha": "remsha-v2.webp",
    "fatima": "fatima-v2.webp",
    "mohid": "mohid-v2.webp",
    "saeed": "saeed-v2.webp"
  };
  var DEMOS = {
    "/tryon-face": 1,
    "/tryon-hands": 1,
    "/ar-tourist-guide": 1,
    "/ar-chemist-lab": 1,
    "/ar-bowling-game": 1
  };

  /* Lift Remsha a little inside the round team frame (source build sets this
     inline; this keeps already-cached chunks in sync too). */
  var css = 'img[src$="/remsha-v2.webp"]{object-position:center 18% !important}';
  var style = document.createElement("style");
  style.textContent = css;
  (document.head || document.documentElement).appendChild(style);

  function fixImg(img) {
    var src = img.getAttribute("src") || "";
    var m = src.match(/^\/images\/team\/([a-z0-9-]+)\.(?:jpe?g|png)(?:\?.*)?$/i);
    if (m && TEAM[m[1]]) {
      var next = "/images/team/" + TEAM[m[1]];
      if (src !== next) img.setAttribute("src", next);
    }
  }

  function demoHref(href) {
    if (!href) return null;
    var u;
    try {
      u = new URL(href, location.href);
    } catch (e) {
      return null;
    }
    if (u.hostname && !/(^|\.)awgzo\.com$/i.test(u.hostname)) return null;
    var path = u.pathname.replace(/\/+$/, "");
    if (!DEMOS[path]) return null;
    return path + "/";
  }

  function fixLink(a) {
    var href = a.getAttribute("href");
    var next = demoHref(href);
    if (next && next !== href) a.setAttribute("href", next);
  }

  function scan(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.tagName === "IMG") fixImg(root);
    if (root.tagName === "A") fixLink(root);
    if (root.querySelectorAll) {
      var imgs = root.querySelectorAll("img");
      for (var i = 0; i < imgs.length; i++) fixImg(imgs[i]);
      var links = root.querySelectorAll("a[href]");
      for (var j = 0; j < links.length; j++) fixLink(links[j]);
    }
  }

  function boot() {
    scan(document.body);
    new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var m = list[i];
        if (m.type === "attributes") {
          scan(m.target);
          continue;
        }
        for (var j = 0; j < m.addedNodes.length; j++) scan(m.addedNodes[j]);
      }
    }).observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["src", "href"]
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
