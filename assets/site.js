// minmoske.com – litt JavaScript for meny, butikklenker og skjemaet.
(function () {
  var C = window.MINMOSKE || {};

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
  if (location.pathname.replace(/\/$/, '') === '/app') {
    var ua = navigator.userAgent || '';
    var ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var target = ios ? C.appStoreUrl : /Android/.test(ua) ? C.playUrl : '';
    var msg = document.getElementById('appmsg');
    if (target) location.replace(target);
    else if (msg && (ios || /Android/.test(ua))) msg.textContent = 'Appen kommer snart i butikken. Prøv igjen om litt.';
  }

  // Forhåndsvalgte moduler fra prisdelen på forsiden (?m=Nyheter&m=Skole)
  var form = document.getElementById('tilbud');
  if (!form) return;
  var pre = new URLSearchParams(location.search).getAll('m');
  form.querySelectorAll('input[name=modules]').forEach(function (i) { if (pre.indexOf(i.value) >= 0) i.checked = true; });

  var err = document.getElementById('feil');
  var send = document.getElementById('send');
  function fail(t) { err.textContent = t; err.hidden = false; send.disabled = false; send.textContent = 'Send forespørsel'; }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    err.hidden = true;
    var f = new FormData(form);
    var data = {
      org: (f.get('org') || '').trim(), city: (f.get('city') || '').trim(), name: (f.get('name') || '').trim(),
      role: (f.get('role') || '').trim(), email: (f.get('email') || '').trim(), message: (f.get('message') || '').trim(),
      modules: f.getAll('modules'), website: f.get('website') || ''
    };
    if (data.org.length < 2) return fail('Skriv navnet på moskeen.');
    if (data.name.length < 2) return fail('Skriv navnet ditt.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return fail('Sjekk e-postadressen.');
    if (!C.supabaseUrl || !C.supabaseKey) return fail('Skjemaet er ikke koblet til ennå. Send oss en e-post på post@minmoske.com.');

    send.disabled = true; send.textContent = 'Sender …';
    fetch(C.supabaseUrl.replace(/\/$/, '') + '/rest/v1/rpc/web_quote_request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: C.supabaseKey, Authorization: 'Bearer ' + C.supabaseKey },
      body: JSON.stringify({ p: data })
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (res.ok && res.j && res.j.ok) { form.hidden = true; document.getElementById('takk').hidden = false; window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
        var code = res.j && (res.j.error || res.j.message) || '';
        if (/FOR_MANGE/.test(code)) return fail('Det er sendt mange forespørsler nå. Prøv igjen om en time, eller send e-post til post@minmoske.com.');
        if (/UGYLDIG/.test(code)) return fail('Sjekk at navn og e-post er riktig fylt ut.');
        fail('Noe gikk galt. Prøv igjen, eller send e-post til post@minmoske.com.');
      })
      .catch(function () { fail('Fikk ikke kontakt. Sjekk nettet og prøv igjen.'); });
  });
})();
