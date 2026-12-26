document.addEventListener('submit', function (e) {
  var m = e.target.getAttribute('data-confirm');
  if (m && !window.confirm(m)) e.preventDefault();
});

// Live character counters
document.querySelectorAll('[data-count]').forEach(function (el) {
  var out = document.createElement('small'), max = +el.dataset.count;
  el.after(out);
  function run() { out.textContent = el.value.length + ' / ' + max + ' characters'; out.className = el.value.length > max ? 'over' : ''; }
  el.addEventListener('input', run); run();
});
// Email template live preview (sandboxed, scripts disabled)
document.querySelectorAll('[data-preview]').forEach(function (el) {
  var f = document.createElement('iframe'); f.className = 'preview'; f.title = 'Email preview'; f.setAttribute('sandbox', '');
  el.closest('form').after(f);
  function run() { f.srcdoc = '<body style="font-family:sans-serif">' + el.value; }
  el.addEventListener('input', run); run();
});

// Show/hide password
document.querySelectorAll('input[type=password]').forEach(function (el) {
  var b = document.createElement('button'); b.type = 'button'; b.className = 'reveal'; b.textContent = 'Show password';
  el.after(b);
  b.addEventListener('click', function () { var hide = el.type === 'password'; el.type = hide ? 'text' : 'password'; b.textContent = hide ? 'Hide password' : 'Show password'; });
});
// Section shortcuts on long editors
document.querySelectorAll('.content').forEach(function (main) {
  var heads = main.querySelectorAll('form > .panel > h2');
  if (heads.length < 3) return;
  var nav = document.createElement('nav'); nav.className = 'tabs jump';
  heads.forEach(function (h) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = h.textContent;
    b.addEventListener('click', function () { h.parentNode.scrollIntoView({ behavior: 'smooth' }); });
    nav.appendChild(b);
  });
  main.prepend(nav);
});

// Website content editor v6 - per-section status, restore and live search
document.querySelectorAll('form[data-section]').forEach(function (form) {
  var status = form.querySelector('[data-section-status]');
  var areas = form.querySelectorAll('.cf textarea');
  function refresh() {
    var n = [].filter.call(areas, function (a) { return a.value !== a.dataset.initial; }).length;
    if (status) status.textContent = n ? n + ' unsaved change(s)' : 'No changes yet';
  }
  areas.forEach(function (a) {
    a.addEventListener('input', function () {
      a.closest('.cf').classList.toggle('dirty', a.value !== a.dataset.initial);
      refresh();
    });
  });
  form.querySelectorAll('[data-restore]').forEach(function (b) {
    b.addEventListener('click', function () {
      var a = b.closest('.cf').querySelector('textarea');
      if (a) { a.value = b.dataset.original || ''; a.dispatchEvent(new Event('input')); }
    });
  });
  form.addEventListener('submit', function () { if (status) status.textContent = 'Saving…'; });
});

// Live search inside the Website Content editor (in addition to the Search button)
(function () {
  var input = document.querySelector('.filters input[type=search]');
  if (!input || !document.querySelector('form[data-section]')) return;
  input.addEventListener('input', function () {
    var q = input.value.trim().toLowerCase();
    document.querySelectorAll('form[data-section]').forEach(function (form) {
      var visible = 0;
      form.querySelectorAll('.cf').forEach(function (card) {
        var show = !q || (card.dataset.text || '').indexOf(q) !== -1;
        card.hidden = !show;
        if (show) visible++;
      });
      form.hidden = visible === 0 && !!q;
    });
  });
})();

// Email settings quick presets
document.querySelectorAll('[data-smtp-preset]').forEach(function (b) {
  b.addEventListener('click', function () {
    var form = b.closest('form');
    if (!form) return;
    var gmail = b.getAttribute('data-smtp-preset') === 'gmail';
    var host = form.querySelector('[name="SMTP_HOST"]');
    var port = form.querySelector('[name="SMTP_PORT"]');
    var secure = form.querySelector('[name="SMTP_SECURE_NONE"]');
    if (host) host.value = gmail ? 'smtp.gmail.com' : 'smtp.hostinger.com';
    if (port) port.value = gmail ? '587' : '465';
    if (secure) secure.checked = false;
  });
});
