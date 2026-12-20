(function () {
  'use strict';
  var doc = document.documentElement;
  var hdr = document.querySelector('[data-hdr]');
  function onScroll() { if (hdr) hdr.classList.toggle('scrolled', (window.pageYOffset || doc.scrollTop) > 24); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var mbtn = document.querySelector('[data-menu]');
  if (mbtn) mbtn.addEventListener('click', function () {
    var open = doc.classList.toggle('menu-open');
    mbtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  [].slice.call(document.querySelectorAll('[data-nav] a')).forEach(function (a) {
    a.addEventListener('click', function () { doc.classList.remove('menu-open'); });
  });

  var rv = [].slice.call(document.querySelectorAll('[data-rv]'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.07, rootMargin: '0px 0px -4% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }

  [].slice.call(document.querySelectorAll('[data-cnt]')).forEach(function (el) {
    var to = parseFloat(el.getAttribute('data-cnt'));
    if (isNaN(to)) return;
    var fmt = function (v) { return Math.round(v).toLocaleString('ru-RU'); };
    if (!('IntersectionObserver' in window)) { el.textContent = fmt(to); return; }
    var started = false;
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting || started) return; started = true; io2.unobserve(el);
        var t0 = null;
        function step(ts) { if (!t0) t0 = ts; var k = Math.min(1, (ts - t0) / 850); el.textContent = fmt(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.35 });
    io2.observe(el);
  });

  [].slice.call(document.querySelectorAll('[data-tabs]')).forEach(function (root) {
    var btns = [].slice.call(root.querySelectorAll('[data-tab]'));
    var pans = [].slice.call(root.querySelectorAll('[data-panel]'));
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-tab');
        btns.forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); });
        pans.forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-panel') === id); });
      });
    });
  });

  var groups = {};
  [].slice.call(document.querySelectorAll('[data-folio]')).forEach(function (el) {
    var g = el.getAttribute('data-folio') || 'g';
    var src = el.getAttribute('data-src') || el.getAttribute('href') || el.getAttribute('src');
    if (!src) return;
    (groups[g] = groups[g] || []).push({ src: src, alt: el.getAttribute('data-alt') || '' });
    var gi = groups[g].length - 1;
    el.style.cursor = 'zoom-in';
    el.addEventListener('click', function (e) { e.preventDefault(); openLB(g, gi); });
  });
  var lb, lbImg, lbCap, cur = [], idx = 0;
  function ensureLB() {
    if (lb) return;
    lb = document.createElement('div'); lb.className = 'lb';
    lb.innerHTML = '<button class="lb-x" type="button" aria-label="Закрыть">×</button><button class="lb-p" type="button" aria-label="Назад">‹</button><img alt=""><button class="lb-n" type="button" aria-label="Вперёд">›</button><div class="lb-c"></div>';
    document.body.appendChild(lb);
    lbImg = lb.querySelector('img'); lbCap = lb.querySelector('.lb-c');
    lb.querySelector('.lb-x').onclick = closeLB;
    lb.querySelector('.lb-p').onclick = function () { show(idx - 1); };
    lb.querySelector('.lb-n').onclick = function () { show(idx + 1); };
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLB(); });
    document.addEventListener('keydown', function (e) { if (!lb.classList.contains('on')) return; if (e.key === 'Escape') closeLB(); if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1); });
  }
  function show(i) { if (!cur.length) return; idx = (i + cur.length) % cur.length; lbImg.src = cur[idx].src; lbImg.alt = cur[idx].alt || ''; lbCap.textContent = cur[idx].alt || ''; }
  function openLB(g, i) { ensureLB(); cur = groups[g] || []; show(i < 0 ? 0 : i); lb.classList.add('on'); doc.classList.add('lb-open'); }
  function closeLB() { if (!lb) return; lb.classList.remove('on'); doc.classList.remove('lb-open'); }

  [].slice.call(document.querySelectorAll('[data-ba]')).forEach(function (root) {
    var rng = root.querySelector('input[type=range]'); if (!rng) return;
    function upd() { root.style.setProperty('--p', rng.value + '%'); }
    rng.addEventListener('input', upd); upd();
  });

  [].slice.call(document.querySelectorAll('details.acc')).forEach(function (d) {
    d.addEventListener('toggle', function () { if (d.open) [].slice.call(document.querySelectorAll('details.acc')).forEach(function (o) { if (o !== d) o.open = false; }); });
  });

  var prog = document.getElementById('prog');
  function onProg() { if (!prog) return; var h = document.documentElement.scrollHeight - window.innerHeight; var y = window.pageYOffset || document.documentElement.scrollTop || 0; prog.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')'; }
  window.addEventListener('scroll', onProg, { passive: true }); window.addEventListener('resize', onProg); onProg();

  var links = [].slice.call(document.querySelectorAll('[data-nav] a[href^="#"]'));
  var secs = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  function spy() { var y = (window.pageYOffset || 0) + window.innerHeight * 0.35; var best = -1; secs.forEach(function (s, i) { if (s && s.offsetTop <= y) best = i; }); links.forEach(function (a, i) { a.classList.toggle('cur', i === best); }); }
  window.addEventListener('scroll', spy, { passive: true }); spy();

  var tt = document.getElementById('totop');
  if (tt) {
    tt.addEventListener('click', function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
    window.addEventListener('scroll', function () { tt.classList.toggle('on', (window.pageYOffset || 0) > 700); }, { passive: true });
  }

  [].slice.call(document.querySelectorAll('[data-calc]')).forEach(function (root) {
    var boxes = [].slice.call(root.querySelectorAll('input[data-p]'));
    var out = root.querySelector('[data-sum]'); var link = root.querySelector('[data-wa]');
    var num = root.getAttribute('data-num') || ''; var msg = root.getAttribute('data-msg') || 'Здравствуйте! Пишу с сайта. Интересует: ';
    function upd() {
      var sum = 0, names = [];
      boxes.forEach(function (b) { if (b.checked) { sum += (+b.getAttribute('data-p')) || 0; names.push(b.getAttribute('data-n')); } });
      if (out) out.textContent = sum ? sum.toLocaleString('ru-RU') + ' ₽' : '0 ₽';
      if (link && num) link.href = 'https://wa.me/' + num + '?text=' + encodeURIComponent(msg + (names.length ? names.join(', ') : 'консультация'));
    }
    boxes.forEach(function (b) { b.addEventListener('change', upd); }); upd();
  });

  [].slice.call(document.querySelectorAll('[data-range]')).forEach(function (root) {
    var rng = root.querySelector('input[type=range]'); var tiers = JSON.parse(root.getAttribute('data-tiers') || '[]');
    var out = root.querySelector('[data-rout]'); var price = root.querySelector('[data-rprice]'); var link = root.querySelector('[data-rwa]');
    var num = root.getAttribute('data-num') || '';
    function upd() { var t = tiers[+rng.value] || tiers[0]; if (!t) return; if (out) out.textContent = t[0]; if (price) price.textContent = (+t[1]).toLocaleString('ru-RU') + ' ₽'; if (link && num) link.href = 'https://wa.me/' + num + '?text=' + encodeURIComponent('Здравствуйте! Пишу с сайта. Вмятина ' + String(t[0]).toLowerCase() + ' — подскажите, когда можно подъехать на осмотр.'); }
    rng.addEventListener('input', upd); upd();
  });

  [].slice.call(document.querySelectorAll('[data-quiz]')).forEach(function (root) {
    var btns = [].slice.call(root.querySelectorAll('[data-q]'));
    var box = root.querySelector('[data-qres]'); var tEl = root.querySelector('[data-qtitle]'); var dEl = root.querySelector('[data-qdesc]'); var link = root.querySelector('[data-qwa]');
    var num = root.getAttribute('data-num') || '';
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.classList.toggle('on', x === b); });
        if (tEl) tEl.textContent = b.getAttribute('data-qt') || '';
        if (dEl) dEl.textContent = b.getAttribute('data-qd') || '';
        if (box) box.classList.add('on');
        if (link && num) link.href = 'https://wa.me/' + num + '?text=' + encodeURIComponent(b.getAttribute('data-qm') || 'Здравствуйте! Пишу с сайта.');
      });
    });
  });

  [].slice.call(document.querySelectorAll('[data-wform]')).forEach(function (form) {
    var fields = [].slice.call(form.querySelectorAll('input, select, textarea'));
    var link = form.querySelector('[data-wsend]'); var num = form.getAttribute('data-num') || '';
    var hint = form.querySelector('[data-whint]');
    function compose() {
      var parts = [];
      fields.forEach(function (f) { if (f.value) parts.push((f.getAttribute('data-label') || f.name || '') + ': ' + f.value); });
      return (form.getAttribute('data-msg') || 'Здравствуйте! Пишу с сайта.') + '\n' + parts.join('\n');
    }
    function upd() {
      var text = compose();
      if (link && num) link.href = 'https://wa.me/' + num + '?text=' + encodeURIComponent(text);
      if (link && !num) link.setAttribute('data-text', text);
    }
    if (link && !num) link.addEventListener('click', function () {
      var text = link.getAttribute('data-text') || compose();
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { if (hint) hint.textContent = 'Заявка скопирована — вставьте её в чат бота или отправьте мастеру.'; }, function () {});
    });
    fields.forEach(function (f) { f.addEventListener('input', upd); f.addEventListener('change', upd); }); upd();
  });

  [].slice.call(document.querySelectorAll('[data-year]')).forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
