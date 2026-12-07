// minmoske.com – litt JavaScript for meny, butikklenker og skjemaet.
(function () {
  var C = window.MINMOSKE || {};
  var L = (document.documentElement.lang || 'nb').slice(0, 2);
  var T = {
    nb: { soonStore: 'Appen kommer snart i butikken. Prøv igjen om litt.', send: 'Send forespørsel', sending: 'Sender …', org: 'Skriv navnet på moskeen.', name: 'Skriv navnet ditt.', email: 'Sjekk e-postadressen.', off: 'Skjemaet er ikke koblet til ennå. Send oss en e-post på post@minmoske.com.', many: 'Det er sendt mange forespørsler nå. Prøv igjen om en time, eller send e-post til post@minmoske.com.', invalid: 'Sjekk at navn og e-post er riktig fylt ut.', wrong: 'Noe gikk galt. Prøv igjen, eller send e-post til post@minmoske.com.', net: 'Fikk ikke kontakt. Sjekk nettet og prøv igjen.' },
    en: { soonStore: 'The app is coming to the store soon. Please try again later.', send: 'Send request', sending: 'Sending …', org: 'Enter the name of the mosque.', name: 'Enter your name.', email: 'Check the email address.', off: 'The form is not connected yet. Please email us at post@minmoske.com.', many: 'Too many requests right now. Try again in an hour, or email post@minmoske.com.', invalid: 'Check that your name and email are filled in correctly.', wrong: 'Something went wrong. Try again, or email post@minmoske.com.', net: 'Could not connect. Check your connection and try again.' },
    ar: { soonStore: 'سيتوفر التطبيق في المتجر قريبًا. حاول مرة أخرى لاحقًا.', send: 'أرسل الطلب', sending: 'جارٍ الإرسال …', org: 'اكتب اسم المسجد.', name: 'اكتب اسمك.', email: 'تحقق من البريد الإلكتروني.', off: 'النموذج غير متصل بعد. راسلنا على post@minmoske.com.', many: 'أُرسلت طلبات كثيرة الآن. حاول بعد ساعة، أو راسل post@minmoske.com.', invalid: 'تحقق من كتابة الاسم والبريد بشكل صحيح.', wrong: 'حدث خطأ. حاول مرة أخرى، أو راسل post@minmoske.com.', net: 'تعذر الاتصال. تحقق من الإنترنت وحاول مرة أخرى.' }
  }[L] || {};

  // Mobilmeny
  var btn = document.querySelector('.menu-btn');
  var menu = document.getElementById('meny');
  if (btn && menu) {
    btn.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') menu.classList.remove('open'); });
  }

  // År i bunnteksten
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // Butikklenker
  var urls = { ios: C.appStoreUrl, android: C.playUrl };
  document.querySelectorAll('.store[data-store]').forEach(function (a) {
    var u = urls[a.getAttribute('data-store')];
    if (u) { a.href = u; a.target = '_blank'; a.rel = 'noopener'; }
    else { a.setAttribute('data-soon', ''); a.removeAttribute('href'); a.setAttribute('aria-disabled', 'true'); }
  });

  // /app/: send telefonen rett til riktig butikk
  if (/(^|\/)app$/.test(location.pathname.replace(/\/$/, ''))) {
    var ua = navigator.userAgent || '';
    var ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var target = ios ? C.appStoreUrl : /Android/.test(ua) ? C.playUrl : '';
    var msg = document.getElementById('appmsg');
    if (target) location.replace(target);
    else if (msg && (ios || /Android/.test(ua))) msg.textContent = T.soonStore;
  }

  // Forhåndsvalgte moduler fra prisdelen på forsiden (?m=Nyheter&m=Skole)
  var form = document.getElementById('tilbud');
  if (!form) return;
  var pre = new URLSearchParams(location.search).getAll('m');
  form.querySelectorAll('input[name=modules]').forEach(function (i) { if (pre.indexOf(i.value) >= 0) i.checked = true; });

  var err = document.getElementById('feil');
  var send = document.getElementById('send');
  function fail(t) { err.textContent = t; err.hidden = false; send.disabled = false; send.textContent = T.send; }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    err.hidden = true;
    var f = new FormData(form);
    var data = {
      org: (f.get('org') || '').trim(), city: (f.get('city') || '').trim(), name: (f.get('name') || '').trim(),
      role: (f.get('role') || '').trim(), email: (f.get('email') || '').trim(), message: (f.get('message') || '').trim(),
      modules: f.getAll('modules'), website: f.get('website') || ''
    };
    if (data.org.length < 2) return fail(T.org);
    if (data.name.length < 2) return fail(T.name);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return fail(T.email);
    if (!C.supabaseUrl || !C.supabaseKey) return fail(T.off);

    send.disabled = true; send.textContent = T.sending;
    fetch(C.supabaseUrl.replace(/\/$/, '') + '/rest/v1/rpc/web_quote_request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: C.supabaseKey, Authorization: 'Bearer ' + C.supabaseKey },
      body: JSON.stringify({ p: data })
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (res.ok && res.j && res.j.ok) { form.hidden = true; document.getElementById('takk').hidden = false; window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
        var code = res.j && (res.j.error || res.j.message) || '';
        if (/FOR_MANGE/.test(code)) return fail(T.many);
        if (/UGYLDIG/.test(code)) return fail(T.invalid);
        fail(T.wrong);
      })
      .catch(function () { fail(T.net); });
  });
})();
