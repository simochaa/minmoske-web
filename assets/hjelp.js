// Bruksanvisningen på minmoske.com/hjelp. Innholdet ligger i /assets/hjelp.json,
// samme fil som appen bruker (src/constants/hjelp.json). Adresser: #k=<emne>, #a=<artikkel>.
(function () {
  var lang = (document.documentElement.lang || 'nb').slice(0, 2);
  if (lang === 'no') lang = 'nb';
  var T = {
    nb: { board: 'For styret', hits: '{n} treff', none: 'Fant ingenting. Prøv et annet ord.', back: '‹ Tilbake', tip: 'Tips', rel: 'Les også', n: '{n} artikler', app: 'Finnes i appen under Meny › Hjelp, på norsk, engelsk og arabisk.',
      roles: { alle: 'Alle', forelder: 'Forelder', laerer: 'Lærer', styret: 'Styret', admin: 'Admin', imam: 'Imam', kasse: 'Kasserer og styret', leder: 'Gruppeleder', forlaer: 'Forelder og lærer', medlem: 'Medlemsansvarlig' } },
    en: { board: 'For the board', hits: '{n} results', none: 'Nothing found. Try another word.', back: '‹ Back', tip: 'Tip', rel: 'Read also', n: '{n} articles', app: 'Also in the app under Menu › Help, in Norwegian, English and Arabic.',
      roles: { alle: 'Everyone', forelder: 'Parent', laerer: 'Teacher', styret: 'Board', admin: 'Admin', imam: 'Imam', kasse: 'Treasurer and board', leder: 'Group leader', forlaer: 'Parent and teacher', medlem: 'Membership officer' } },
    ar: { board: 'للمجلس', hits: '{n} نتائج', none: 'لا نتائج. جرّب كلمة أخرى.', back: '› رجوع', tip: 'نصيحة', rel: 'اقرأ أيضًا', n: '{n} مقالات', app: 'متوفر أيضًا في التطبيق في القائمة › المساعدة، بالنرويجية والإنجليزية والعربية.',
      roles: { alle: 'الجميع', forelder: 'ولي الأمر', laerer: 'المعلم', styret: 'المجلس', admin: 'المشرف', imam: 'الإمام', kasse: 'أمين الصندوق والمجلس', leder: 'قائد المجموعة', forlaer: 'ولي الأمر والمعلم', medlem: 'مسؤول العضوية' } }
  }[lang];
  var ICON = {
    rocket: 'M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2M9 15l-3-3c1-4 5-9 13-9 0 8-5 12-9 13z', home: 'M3 11l9-7 9 7v9H3zM9 20v-6h6v6',
    people: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7.5M18 14a6 6 0 0 1 4 7', school: 'M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5',
    chatbubbles: 'M4 5h16v11H8l-4 4z', book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5', calendar: 'M4 6h16v15H4zM4 10h16M9 3v4M15 3v4',
    moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z', 'people-circle': 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6.5 18a6 6 0 0 1 11 0',
    notifications: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4', 'id-card': 'M3 5h18v14H3zM8 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5 16a3 3 0 0 1 6 0M14 9h4M14 13h4',
    'lock-closed': 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4', 'calendar-number': 'M4 6h16v15H4zM4 10h16M9 3v4M15 3v4M10 14h4v4',
    'shield-checkmark': 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5', wallet: 'M3 7h18v13H3zM3 7l3-4h12l3 4M16 13h2', briefcase: 'M3 7h18v13H3zM8 7V4h8v3M3 12h18',
    clipboard: 'M8 4h8v3H8zM6 5H5v16h14V5h-1M9 12h6M9 16h4'
  };
  var svg = function (k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (ICON[k] || ICON.book) + '"/></svg>'; };
  var chev = '<svg class="hj-chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var rich = function (s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); };
  var fill = function (s, n) { return s.replace('{n}', n); };
  var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\*\*/g, ''); };

  function role(a) {
    var n = a.need.join(' ');
    if (/regmember/.test(n)) return T.roles.medlem;
    if (/\badmin\b(?!:)/.test(n.replace('tab:admin', ''))) return T.roles.admin;
    if (/tab:kasse/.test(n)) return T.roles.kasse;
    if (/tab:admin|tab:styret|arrmaker/.test(n)) return T.roles.styret;
    if (/tab:undervisning/.test(n)) return T.roles.laerer;
    if (/tab:vakter/.test(n)) return T.roles.imam;
    if (/leader/.test(n)) return T.roles.leder;
    if (/canmsg/.test(n)) return T.roles.forlaer;
    if (/tab:skole/.test(n) || a.cat === 'familie') return T.roles.forelder;
    return T.roles.alle;
  }

  var H, byId = {}, side = document.getElementById('hj-side'), main = document.getElementById('hj-main'), input = document.getElementById('hj-q'), clear = document.getElementById('hj-clear');

  function score(a, tokens) {
    var b = a[lang], title = norm(b.title), kw = norm(a.kw || ''), body = norm([b.intro].concat(b.steps, [b.tip || '']).join(' ')), t = 0;
    for (var i = 0; i < tokens.length; i++) {
      var tk = tokens[i];
      var hit = function (s) { return s.split(/[\s.,:;!?«»"“”()›/-]+/).some(function (w) { return w.indexOf(tk) === 0; }) || (tk.length >= 4 && s.indexOf(tk) >= 0); };
      var v = (hit(title) ? 6 : 0) + (hit(kw) ? 3 : 0) + (hit(body) ? 1 : 0);
      if (!v) return 0;
      t += v;
    }
    return t;
  }
  function catName(id) { var c = H.cats.filter(function (x) { return x.id === id; })[0]; return c ? c[lang] : ''; }
  function card(a, sub) {
    return '<a class="hj-card" href="#a=' + a.id + '"><span><span class="hj-tag">' + esc(role(a)) + '</span><b>' + esc(a[lang].title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>' + chev + '</a>';
  }
  function renderSide(cur) {
    var h = '', board = false;
    H.cats.forEach(function (c) {
      if (c.board && !board) { board = true; h += '<div class="hj-group">' + esc(T.board) + '</div>'; }
      h += '<a href="#k=' + c.id + '"' + (c.id === cur ? ' aria-current="true"' : '') + '>' + svg(c.icon) + esc(c[lang]) + '</a>';
    });
    side.innerHTML = h;
  }
  function render() {
    var hash = decodeURIComponent(location.hash.slice(1)), m, q = input.value.trim();
    clear.hidden = !q;
    var reading = !q && /^a=/.test(hash);
    main.parentNode.classList.toggle('hj-reading', reading);
    if (q) {
      var tokens = norm(q).split(/\s+/).filter(function (w) { return w.length >= 2; });
      var res = H.articles.map(function (a) { return [a, score(a, tokens)]; }).filter(function (r) { return r[1]; }).sort(function (x, y) { return y[1] - x[1]; });
      renderSide('');
      main.innerHTML = '<h2>' + esc(fill(T.hits, res.length)) + '</h2><p class="hj-sub">' + esc(q) + '</p>' +
        (res.length ? '<div class="hj-grid">' + res.slice(0, 40).map(function (r) { return card(r[0], catName(r[0].cat)); }).join('') + '</div>' : '<p class="hj-empty">' + esc(T.none) + '</p>');
      return;
    }
    if ((m = /^a=(.+)$/.exec(hash)) && byId[m[1]]) {
      var a = byId[m[1]], b = a[lang];
      renderSide(a.cat);
      var rel = (a.rel || []).map(function (id) { return byId[id]; }).filter(Boolean);
      H.articles.forEach(function (x) { if (x.cat === a.cat && x.id !== a.id && rel.indexOf(x) < 0 && rel.length < 3) rel.push(x); });
      main.innerHTML = '<div class="hj-art"><a class="hj-back" href="#k=' + a.cat + '">' + esc(T.back) + '</a><div class="hj-tag">' + esc(catName(a.cat)) + ' · ' + esc(role(a)) + '</div><h2>' + esc(b.title) + '</h2><p class="hj-intro">' + rich(b.intro) + '</p><ol class="hj-steps">' +
        b.steps.map(function (s) { return '<li><span>' + rich(s) + '</span></li>'; }).join('') + '</ol>' +
        (b.tip ? '<div class="hj-tip"><b>' + esc(T.tip) + ':</b><span>' + rich(b.tip) + '</span></div>' : '') +
        (rel.length ? '<div class="hj-rel"><h3>' + esc(T.rel) + '</h3><div class="hj-grid">' + rel.map(function (x) { return card(x, ''); }).join('') + '</div></div>' : '') + '</div>';
      document.title = b.title + ' – Min moské';
      window.scrollTo(0, Math.min(window.scrollY, document.getElementById('hj-top').offsetTop));
      return;
    }
    var k = (m = /^k=(.+)$/.exec(hash)) ? m[1] : H.cats[0].id;
    var c = H.cats.filter(function (x) { return x.id === k; })[0] || H.cats[0];
    var list = H.articles.filter(function (x) { return x.cat === c.id; });
    renderSide(c.id);
    main.innerHTML = '<h2>' + esc(c[lang]) + '</h2><p class="hj-sub">' + esc(c.sub[lang]) + ' · ' + esc(fill(T.n, list.length)) + '</p><div class="hj-grid">' +
      list.map(function (x) { return card(x, x[lang].intro); }).join('') + '</div><p class="hj-note">' + esc(T.app) + '</p>';
  }
  fetch('/assets/hjelp.json').then(function (r) { return r.json(); }).then(function (d) {
    H = d;
    H.articles.forEach(function (a) { byId[a.id] = a; });
    render();
  });
  window.addEventListener('hashchange', function () { if (input.value) { input.value = ''; } render(); });
  input.addEventListener('input', render);
  clear.addEventListener('click', function () { input.value = ''; input.focus(); render(); });
})();
