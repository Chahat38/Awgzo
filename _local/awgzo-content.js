/* AWGZO CMS - applies browser-edited content to the static React build.
   Admin edits are stored in /content/overrides.json. No rebuild needed. */
(function () {
  'use strict';
  var map = {};
  var pattern = null;

  function esc(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function buildPattern() {
    var keys = Object.keys(map).filter(function (k) {
      return k && typeof map[k] === 'string' && map[k] !== '' && k.length >= 4;
    }).sort(function (a, b) { return b.length - a.length; });
    pattern = keys.length ? new RegExp(keys.map(esc).join('|'), 'g') : null;
  }

  function convert(value) {
    if (value == null) return value;
    var text = String(value);
    if (Object.prototype.hasOwnProperty.call(map, text)) return map[text];
    return pattern ? text.replace(pattern, function (m) { return map[m]; }) : text;
  }

  function applyText() {
    if (!document.body) return;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) {
      var next = convert(node.nodeValue);
      if (next !== node.nodeValue) node.nodeValue = next;
    }
  }

  function applyAttrs() {
    // Never touch <head>: React Helmet owns title/meta/canonical. Mutating its
    // tags makes Helmet append duplicates and leave a stale title on screen.
    var attrs = ['href', 'src', 'alt', 'title', 'aria-label', 'content', 'placeholder'];
    if (!document.body) return;
    var els = document.body.querySelectorAll('[href],[src],[alt],[title],[aria-label],[content],[placeholder]');
    for (var i = 0; i < els.length; i++) {
      for (var j = 0; j < attrs.length; j++) {
        var name = attrs[j];
        var value = els[i].getAttribute(name);
        if (value == null) continue;
        var next = convert(value);
        if (next !== value) els[i].setAttribute(name, next);
      }
    }
  }

  function apply() {
    if (!Object.keys(map).length) return;
    applyText();
    applyAttrs();
  }

  function load() {
    fetch('/content/overrides.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (data) {
        map = data && typeof data === 'object' && !Array.isArray(data) ? data : {};
        buildPattern();
        // Expose to React Helmet so <head> is updated by React, not by DOM
        // mutation (which used to create duplicate title/meta tags).
        window.__AWGZO_OVERRIDES__ = map;
        document.dispatchEvent(new Event('awgzo:overrides'));
        apply();
      })
      .catch(function () {});
  }

  // Start the fetch immediately (this script is in <head>) instead of waiting
  // for DOMContentLoaded, so admin text is ready as early as possible.
  load();

  // Throttle, never debounce: the page mutates DOM continuously (motion,
  // assistant, Helmet). Clearing the timer on every mutation would starve
  // `apply()` forever, leaving old/source text on the screen after navigation.
  var scheduled = false;
  if (typeof MutationObserver === 'function') {
    new MutationObserver(function () {
      if (scheduled) return;
      scheduled = true;
      setTimeout(function () {
        scheduled = false;
        apply();
      }, 120);
    }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  }

  /* The static build has no form endpoint configured. Route the contact form
     through the same PHP API that the admin panel reads from. */
  function cmsStatus(form, text, ok) {
    var el = form.querySelector('[data-cms-status]');
    // Also look right after the form (we place it there to avoid breaking flex-row layouts).
    if (!el && form.parentNode) {
      var sib = form.nextElementSibling;
      if (sib && sib.getAttribute && sib.getAttribute('data-cms-status') !== null) el = sib;
    }
    if (!el) {
      el = document.createElement('div');
      el.setAttribute('data-cms-status', '');
      el.style.cssText = 'padding:10px 12px;border-radius:8px;margin-top:10px;font-size:14px;line-height:1.4;width:100%;box-sizing:border-box;';
      if (form.parentNode) form.parentNode.insertBefore(el, form.nextSibling);
      else form.appendChild(el);
    }
    el.textContent = text;
    el.style.display = 'block';
    el.style.background = ok ? '#d9f2e1' : '#fbdcdc';
    el.style.color = ok ? '#1c6b36' : '#9b1c1c';
  }

  document.addEventListener('submit', function (event) {
    var form = event.target;
    if (!form || !form.querySelector || !form.querySelector('#contact-name')) return;
    event.preventDefault();
    event.stopImmediatePropagation();

    function pick(id, fallback) {
      var el = form.querySelector(id) || (fallback ? form.querySelector(fallback) : null);
      return el ? String(el.value || '').trim() : '';
    }
    var payload = {
      name: pick('#contact-name', 'input[name="name"]'),
      email: pick('#contact-email', 'input[type="email"]'),
      service: pick('#contact-service', 'select') || 'General enquiry',
      message: pick('#contact-message', 'textarea'),
      _gotcha: pick('#awgzo-company-hp', 'input[name="_gotcha"]')
    };
    if (payload._gotcha) { cmsStatus(form, 'Thanks.', true); return; }
    if (payload.name.length < 2) { cmsStatus(form, 'Please enter your full name (at least 2 characters).', false); return; }
    if (payload.email.indexOf('@') < 0) { cmsStatus(form, 'Please enter a valid email address.', false); return; }
    if (payload.message.length < 10) { cmsStatus(form, 'Please describe your project (at least 10 characters).', false); return; }
    cmsStatus(form, 'Sending...', true);
    fetch('/api/contact.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) {
      return r.json().then(function (d) { return { ok: r.ok, data: d }; }).catch(function () {
        return { ok: r.ok, data: { message: r.ok ? 'Thanks: your brief is with us.' : 'Could not send. Please try again.' } };
      });
    }).then(function (res) {
      cmsStatus(form, res.data && res.data.message ? res.data.message : (res.ok ? 'Thanks: your brief is with us.' : 'Could not send. Please try again.'), !!res.ok);
      if (res.ok) {
        ['#contact-name', '#contact-email', '#contact-message'].forEach(function (id) {
          var el = form.querySelector(id);
          if (!el) return;
          var proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
          var setter = Object.getOwnPropertyDescriptor(proto, 'value');
          if (setter && setter.set) setter.set.call(el, ''); else el.value = '';
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
        });
      }
    }).catch(function () {
      cmsStatus(form, "Couldn't submit right now. Please email hello@awgzo.com.", false);
    });
  }, true);

  // Newsletter forms (footer): the built JS may call an extensionless URL that
  // Apache does not map, so intercept here and post to the real PHP endpoint.
  document.addEventListener('submit', function (event) {
    var form = event.target;
    if (!form || form.tagName !== 'FORM' || form.querySelector('#contact-name')) return;
    var emailEl = form.querySelector('input[type="email"]');
    if (!emailEl) return;
    var btn = form.querySelector('button[type="submit"], input[type="submit"]');
    var label = btn ? String(btn.value || btn.textContent || '') : '';
    var text = String(form.textContent || '') + ' ' + label;
    if (!/subscri|newsletter/i.test(text)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    var email = String(emailEl.value || '').trim();
    if (!email || email.indexOf('@') < 0) { cmsStatus(form, 'Please enter a valid email address.', false); return; }
    cmsStatus(form, 'Subscribing...', true);
    fetch('/api/newsletter.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email: email })
    }).then(function (r) {
      return r.json().then(function (d) { return { ok: r.ok, data: d }; }).catch(function () {
        return { ok: r.ok, data: { message: r.ok ? 'Subscribed to AWGZO updates.' : "Couldn't subscribe right now. Please try again." } };
      });
    }).then(function (res) {
      var ok = !!res.ok && (!res.data || res.data.success !== false);
      cmsStatus(form, res.data && res.data.message ? res.data.message : (ok ? 'Subscribed to AWGZO updates.' : "Couldn't subscribe right now. Please try again."), ok);
      if (ok) {
        var proto = HTMLInputElement.prototype;
        var setter = Object.getOwnPropertyDescriptor(proto, 'value');
        if (setter && setter.set) setter.set.call(emailEl, ''); else emailEl.value = '';
        emailEl.dispatchEvent(new Event('input', { bubbles: true }));
        emailEl.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }).catch(function () {
      cmsStatus(form, "Couldn't subscribe right now. Please try again.", false);
    });
  }, true);
})();
