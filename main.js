(function () {
  'use strict';

  var PHOTO_COUNT = 30;
  var EXT = 'jpeg';
  var WHATSAPP = '256772413450';

  // Add real guest reviews here, copied from Airbnb: { text: '...', author: 'Name, Month Year' }
  var REVIEWS = [];

  var $ = function (s, c) { return (c || document).querySelector(s); };

  /* Navigation */
  var toggle = $('.nav-toggle'), nav = $('#nav');
  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
  });

  /* Gallery and lightbox */
  var photos = [], grid = $('#galleryGrid');
  for (var i = 1; i <= PHOTO_COUNT; i++) {
    photos.push({ src: 'echo(' + i + ').' + EXT, alt: i === 2 ? 'The apartment block with the pool' : 'Echo Bubble apartment, photo ' + i });
  }
  photos.forEach(function (p, idx) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'View photo ' + (idx + 1) + ' of ' + PHOTO_COUNT);
    var img = new Image();
    img.src = p.src; img.alt = p.alt; img.loading = 'lazy'; img.decoding = 'async';
    b.appendChild(img);
    b.addEventListener('click', function () { show(idx); });
    grid.appendChild(b);
  });

  var lb = $('#lightbox'), lbImg = $('#lbImg'), lbCount = $('#lbCount'), cur = 0, opener = null;
  function show(i) {
    cur = (i + photos.length) % photos.length;
    lbImg.src = photos[cur].src; lbImg.alt = photos[cur].alt;
    lbCount.textContent = (cur + 1) + ' of ' + photos.length;
    if (!lb.open) { opener = document.activeElement; lb.showModal(); }
  }
  $('.lb-close').addEventListener('click', function () { lb.close(); });
  $('.lb-prev').addEventListener('click', function () { show(cur - 1); });
  $('.lb-next').addEventListener('click', function () { show(cur + 1); });
  lb.addEventListener('close', function () { if (opener) opener.focus(); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  document.addEventListener('keydown', function (e) {
    if (!lb.open) return;
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
  });

  /* Reviews (rendered only when real reviews are added above) */
  var list = $('#reviewList');
  REVIEWS.forEach(function (r) {
    var q = document.createElement('blockquote'), c = document.createElement('cite');
    q.textContent = r.text; c.textContent = r.author;
    q.appendChild(c); list.appendChild(q);
  });

  /* Enquiry form */
  var form = $('#enquiry'), inD = $('#in'), outD = $('#out');
  var today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  var todayStr = today.toISOString().slice(0, 10);
  inD.min = outD.min = todayStr;
  inD.addEventListener('change', function () { outD.min = inD.value || todayStr; });

  function err(id, field, msg) {
    $('#e-' + id).textContent = msg;
    field.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var nameF = $('#name'), name = nameF.value.trim().slice(0, 60);
    var ok = err('name', nameF, name.length < 2 ? 'Enter your full name.' : '');
    ok = err('in', inD, !inD.value ? 'Choose a check-in date.' : inD.value < todayStr ? 'Check-in cannot be in the past.' : '') && ok;
    ok = err('out', outD, !outD.value ? 'Choose a check-out date.' : outD.value <= inD.value ? 'Check-out must be after check-in.' : '') && ok;
    if (!ok) { form.querySelector('[aria-invalid="true"]').focus(); return; }
    var msg = $('#msg').value.trim().slice(0, 400);
    var text = 'Hello, I would like to book Echo Bubble.\nName: ' + name +
      '\nCheck-in: ' + inD.value + '\nCheck-out: ' + outD.value +
      '\nGuests: ' + $('#guests').value + (msg ? '\nMessage: ' + msg : '');
    window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
  });

  $('#year').textContent = new Date().getFullYear();
})();
