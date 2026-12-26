/* Website Content editor v8 - inline edit, section context, unsaved counter */
(function () {
  var form = document.querySelector('[data-cms-form]');
  if (!form) return;
  var cards = [].slice.call(form.querySelectorAll('[data-card]'));
  var out = form.querySelector('[data-unsaved]');
  var saveBtn = form.querySelector('[data-savebtn]');

  function refresh() {
    var n = 0;
    cards.forEach(function (card) {
      var a = card.querySelector('[data-input]');
      var state = card.querySelector('[data-state]');
      var dirty = a.value !== a.defaultValue;
      card.classList.toggle('dirty', dirty);
      if (dirty) {
        n++;
        state.textContent = 'Unsaved change';
        state.className = 'badge b-unsaved';
      } else if (a.defaultValue !== card.dataset.original && a.value === card.dataset.original) {
        state.textContent = 'Will go back to default';
        state.className = 'badge b-default';
      } else if (card.classList.contains('live')) {
        state.textContent = 'On website: your text';
        state.className = 'badge b-live';
      } else {
        state.textContent = 'On website: default text';
        state.className = 'badge b-default';
      }
    });
    if (out) {
      out.textContent = n ? n + ' unsaved change' + (n === 1 ? '' : 's') : 'No unsaved changes';
      out.classList.toggle('zero', n === 0);
    }
    if (saveBtn) saveBtn.textContent = n ? 'Save & publish (' + n + ')' : 'Save & publish';
  }

  cards.forEach(function (card) {
    var a = card.querySelector('[data-input]');
    a.addEventListener('input', refresh);
    var btn = card.querySelector('[data-restore]');
    if (btn) {
      btn.addEventListener('click', function () {
        if (!window.confirm('Replace your text with the original website text? Press Save & publish to finish.')) return;
        a.value = card.dataset.original;
        refresh();
        a.focus();
      });
    }
  });

  var submitting = false;
  form.addEventListener('submit', function (e) {
    submitting = true;
    var act = e.submitter ? e.submitter.value : '';
    if (act === 'reset') return;
    if (out) out.textContent = 'Saving…';
  });

  window.addEventListener('beforeunload', function (e) {
    if (submitting) return;
    var n = cards.filter(function (c) {
      var a = c.querySelector('[data-input]');
      return a.value !== a.defaultValue;
    }).length;
    if (n) { e.preventDefault(); e.returnValue = ''; }
  });

  refresh();
})();
