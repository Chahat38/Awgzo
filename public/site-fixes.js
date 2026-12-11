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
  var DEMO = {
    "/tryon-face": "/tryon-face/?v=2",
    "/tryon-hands": "/tryon-hands/?v=2",
    "/ar-tourist-guide": "/ar-tourist-guide/?v=2",
    "/ar-chemist-lab": "/ar-chemist-lab/?v=2",
    "/ar-bowling-game": "/ar-bowling-game/?v=2"
  };
  function fixImg(img) {
    var src = img.getAttribute("src") || "";
    var m = src.match(/^\/images\/team\/([a-z0-9-]+)\.(?:jpe?g|png)(?:\?.*)?$/i);
    if (m && TEAM[m[1]]) img.setAttribute("src", "/images/team/" + TEAM[m[1]]);
  }
  function fixLink(a) {
    var href = a.getAttribute("href") || "";
    if (!href || href.indexOf("v=2") !== -1) return;
    var clean = href.replace(/\?.*$/, "").replace(/\/$/, "");
    if (DEMO[clean]) a.setAttribute("href", DEMO[clean]);
  }
  function scan(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.tagName === "IMG") fixImg(root);
    if (root.tagName === "A") fixLink(root);
    if (root.querySelectorAll) {
      var i, imgs = root.querySelectorAll("img"), links = root.querySelectorAll("a");
      for (i = 0; i < imgs.length; i++) fixImg(imgs[i]);
      for (i = 0; i < links.length; i++) fixLink(links[i]);
    }
  }
  function boot() {
    scan(document.body);
    new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var m = list[i];
        if (m.type === "attributes") { scan(m.target); continue; }
        for (var j = 0; j < m.addedNodes.length; j++) scan(m.addedNodes[j]);
      }
    }).observe(document.documentElement, {
      childList: true, subtree: true, attributes: true,
      attributeFilter: ["src", "href"]
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
