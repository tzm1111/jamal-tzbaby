/* Unified nav behaviour + NEW markers generated from article dates. */
(function () {
  var header = document.querySelector('.site-chrome');
  if (header) {
    var toggle = header.querySelector('.site-chrome-toggle');
    var nav = header.querySelector('.site-chrome-nav');
    function close() {
      header.classList.remove('menu-open');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    }
    if (toggle) {
      toggle.addEventListener('click', function () {
        var open = header.classList.toggle('menu-open');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
      });
    }
    if (nav) nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) close();
    });
    document.addEventListener('click', function (e) {
      if (header.classList.contains('menu-open') && !header.contains(e.target)) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });
  }

  /* NEW badge: generated from data-date, within 14 days of today. */
  var today = new Date(); today.setHours(0, 0, 0, 0);
  document.querySelectorAll('[data-date]').forEach(function (el) {
    var d = new Date(el.getAttribute('data-date') + 'T00:00:00');
    if (isNaN(d)) return;
    var days = Math.round((today - d) / 86400000);
    if (days >= 0 && days <= 14 && !el.querySelector('.new-badge')) {
      var badge = document.createElement('span');
      badge.className = 'new-badge';
      badge.textContent = 'NEW';
      var target = el.querySelector('[data-new-target]') || el;
      target.appendChild(badge);
    }
  });
})();
