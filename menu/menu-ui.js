/* ============================================================
   Kosmopoliet — gedeeld stuk van de klantkaart (menu.html) en de inkijk-kaart (website-menu.html)
   1. Welke categorieën er zijn, in welke volgorde en van welke soort (special / drank / eten) — de soort bepaalt de kleur.
   2. Het onderste scherm (detail, mandje, bestelling): naar beneden schuiven sluit het, net als de terugknop van de telefoon.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- categorieën ---------- */
  function text(c) { return ((c.id || '') + ' ' + (c.name || '')).toLowerCase(); }
  /* Wat voor categorie is dit? v0.130.0: een eigen veld 'soort' ('specials' | 'suggestie' | 'promotie' | 'gewoon') wint altijd.
     Zonder dat veld wordt het uit de naam afgeleid, maar enkel vanaf het begin van een woord: vroeger telde elk stukje 'acti'
     in de naam, zodat bv. "Reacties" of "Attracties" als Promoties vooraan op de kaart kwam. */
  function soort(c) {
    c = c || {};
    if (/^(specials|shop|suggestie|promotie|gewoon)$/.test(c.soort || '')) return c.soort;
    var s = text(c);
    if (c.id === 'specials' || /\bspecials?\b/.test(s)) return 'specials';
    if (c.id === 'shop' || /\b(shop|winkel)\b/.test(s)) return 'shop';
    if (/\b(suggest|aanrad)/.test(s)) return 'suggestie';
    if (/\b(promo|acties?\b)/.test(s)) return 'promotie';
    return 'gewoon';
  }
  // 'special' = Specials, Shop, Suggesties en Promoties (bovenaan, eigen kleur); 'drink' = bar/zaal; 'food' = keuken.
  function kind(c) {
    if (soort(c) !== 'gewoon') return 'special';
    return c.source === 'barzaal' ? 'drink' : 'food';
  }
  // v0.133.0: Specials, daarnaast Shop, dan Suggesties en Promoties; daaronder de dranken, daaronder het eten.
  function rank(c) {
    var s = soort(c);
    if (s === 'specials') return 0;
    if (s === 'shop') return 1;
    if (s === 'suggestie') return 2;
    if (s === 'promotie') return 3;
    return c.source === 'barzaal' ? 4 : 5;
  }
  // De categorieën die gasten zien: Suggesties en Promoties blijven staan (ook leeg), de rest enkel met beschikbare gerechten.
  // Een categorie met verborgen: true (oogje in Items en categorieën, bv. Shop) ziet de gast niet.
  // Volgorde: Specials, Shop, Suggesties, Promoties, drank (bar/zaal), eten (keuken, voor → hoofd → dessert).
  function cats(D) {
    return D.getCategories().filter(function (c) {
      if (c.verborgen) return false;
      if (soort(c) === 'suggestie' || soort(c) === 'promotie') return true;
      return D.getItems(c.id, true).length > 0;
    }).map(function (c, i) { return { c: c, i: i, r: rank(c), course: c.course || 99 }; })
      .sort(function (a, b) {
        if (a.r !== b.r) return a.r - b.r;
        if (a.r === 5 && a.course !== b.course) return a.course - b.course;
        return a.i - b.i;
      }).map(function (o) { return o.c; });
  }
  // Vult de balk met categorie-knoppen, in rijen: bovenaan Specials en Shop, daaronder de dranken, daaronder het eten.
  // Elke rij schuift apart horizontaal; de schuifstand blijft behouden en de gekozen knop komt in beeld.
  // Meteen ook de vertaling van de kaartteksten (menu/kaart-vertaling.js) en de reviewknoppen bijwerken.
  function chips(bar, list, activeId, onPick) {
    if (window.KosmoKaartVertaling && window.KosmoData) { try { KosmoKaartVertaling.toepassen(window.KosmoData); } catch (e) {} }
    reviews();
    var keep = {}, active = null, rijen = {};
    bar.querySelectorAll('.cat-rij').forEach(function (r) { keep[r.getAttribute('data-rij')] = r.scrollLeft; });
    bar.innerHTML = '';
    list.forEach(function (c) {
      var k = kind(c), rij = rijen[k];
      if (!rij) { rij = rijen[k] = document.createElement('div'); rij.className = 'cat-rij rij-' + k; rij.setAttribute('data-rij', k); bar.appendChild(rij); }
      var b = document.createElement('button');
      b.className = 'cat-chip k-' + k + (c.id === activeId ? ' active' : '');
      b.textContent = c.name;
      if (c.id === activeId) active = b;
      b.addEventListener('click', function () { onPick(c); });
      rij.appendChild(b);
    });
    Object.keys(rijen).forEach(function (k) { if (keep[k] != null) rijen[k].scrollLeft = keep[k]; });
    if (active) {
      var r = active.parentNode, l = active.offsetLeft - r.offsetLeft, rr = l + active.offsetWidth;
      if (l < r.scrollLeft + 8 || rr > r.scrollLeft + r.clientWidth - 8) r.scrollLeft = Math.max(0, l - (r.clientWidth - active.offsetWidth) / 2);
    }
  }
  /* Onderaan elke kaartpagina: een review schrijven op Google of Tripadvisor.
     De links staan in Menu visual settings (reviewGoogle, reviewTripadvisor); zonder eigen link de standaard hieronder. */
  var REVIEW_GOOGLE = 'https://www.google.com/maps/search/?api=1&query=Kosmopoliet%2C+Hoogstraat+32%2C+8000+Brugge';
  var REVIEW_TRIPADVISOR = 'https://www.tripadvisor.com/UserReviewEdit-g188671-d32976434-Kosmopoliet-Bruges_West_Flanders_Province.html';
  function veiligeLink(u, std) { u = String(u || '').trim(); return /^https:\/\/[^\s"'<>]+$/i.test(u) ? u : std; }
  function reviewLinks(v) { v = v || {}; return { google: veiligeLink(v.reviewGoogle, REVIEW_GOOGLE), tripadvisor: veiligeLink(v.reviewTripadvisor, REVIEW_TRIPADVISOR) }; }
  function reviews() {
    var host = document.getElementById('reviews'); if (!host) return;
    var v = {}; try { v = window.KosmoData.getVisual() || {}; } catch (e) {}
    var l = reviewLinks(v), esc = window.KosmoHtml.esc, sig = l.google + '|' + l.tripadvisor;
    if (host.getAttribute('data-sig') === sig) return;
    host.setAttribute('data-sig', sig);
    host.innerHTML = '<p class="reviews-titel">Vond je het lekker? Laat een review achter</p><div class="reviews-knoppen">' +
      '<a class="review-knop google" target="_blank" rel="noopener" href="' + esc(l.google) + '"><span>Review op Google</span></a>' +
      '<a class="review-knop tripadvisor" target="_blank" rel="noopener" href="' + esc(l.tripadvisor) + '"><span>Review op Tripadvisor</span></a></div>';
  }

  // De gerechten van een categorie, in de volgorde van de kaart. Specials houdt de volgorde van de kaart (zelf te schuiven in
  // Menukaart-beheer); Suggesties/Promoties staan op gang (voor → hoofd → dessert → drank).
  function items(D, cat) {
    var list = D.getItems(cat.id, true);
    if ((soort(cat) === 'suggestie' || soort(cat) === 'promotie') && D.itemCourse) {
      list = list.map(function (it, i) { return { it: it, i: i, c: D.itemCourse(it) }; })
        .sort(function (a, b) { return a.c - b.c || a.i - b.i; })
        .map(function (o) { return o.it; });
    }
    return list;
  }
  // De prijs van een gerecht, met promotie (doorgestreepte prijs, percentage, einddatum) als die loopt.
  // opts.plain = zonder €-teken en zonder ,00 (voor de etalagekaart).
  function euro(n, plain) { n = Number(n || 0); return plain ? (n % 1 === 0 ? String(n) : n.toFixed(2).replace('.', ',')) : '€ ' + n.toFixed(2).replace('.', ','); }
  function price(D, it, cls, plain) {
    cls = cls || 'price';
    var eff = D.effectivePrice ? D.effectivePrice(it) : Number(it.price || 0);
    var pct = D.promoActivePct ? D.promoActivePct(it) : Number(it.promoPct || 0);
    if (pct > 0 && pct <= 100) {
      var pi = D.promoInfo ? D.promoInfo(it) : null, until = pi && pi.until ? ' <small class="promo-until">t/m ' + D.promoUntilLabel(pi.until) + '</small>' : '';
      return '<span class="' + cls + ' promo"><s>' + euro(it.price, plain) + '</s> ' + euro(eff, plain) + ' <b class="promo-badge">-' + Math.round(pct) + '%</b>' + until + '</span>';
    }
    return '<span class="' + cls + '">' + euro(it.price, plain) + '</span>';
  }

  /* ---------- onderste schermen ---------- */
  var pushed = false, closer = null;
  // Telefoonknop "terug" sluit het open scherm in plaats van de kaart te verlaten.
  function opened(sheet) {
    if (sheet) clean(sheet);
    if (!pushed) { try { history.pushState({ kosmoSheet: 1 }, ''); pushed = true; } catch (e) {} }
  }
  function closed() {
    if (pushed) { pushed = false; try { history.back(); } catch (e) {} }
  }
  window.addEventListener('popstate', function () {
    if (pushed) { pushed = false; if (closer) closer(); }
  });
  function clean(sheet) {
    sheet.style.transform = ''; sheet.style.transition = '';
    var b = document.getElementById('backdrop'); if (b) { b.style.opacity = ''; b.style.transition = ''; }
  }

  // Naar beneden schuiven: vanaf het streepje bovenaan altijd, en vanuit de inhoud zodra die bovenaan staat.
  function drag(sheet, close) {
    var inner = sheet.querySelector('.sheet-inner'), back = document.getElementById('backdrop');
    var y0 = 0, dy = 0, t0 = 0, tracking = false, dragging = false, fromGrip = false;
    function reset() { tracking = false; dragging = false; dy = 0; }
    sheet.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1 || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) { reset(); return; }
      tracking = true; dragging = false; dy = 0; y0 = e.touches[0].clientY; t0 = Date.now();
      fromGrip = !!(e.target.closest && e.target.closest('.grip'));
    }, { passive: true });
    sheet.addEventListener('touchmove', function (e) {
      if (!tracking) return;
      var y = e.touches[0].clientY;
      if (!dragging) {
        if ((!fromGrip && inner && inner.scrollTop > 0) || y <= y0) { y0 = y; t0 = Date.now(); return; }   // nog aan het lezen/scrollen: opnieuw beginnen te meten
        if (y - y0 < 6) return;
        dragging = true; sheet.style.transition = 'none'; if (back) back.style.transition = 'none';
      }
      dy = Math.max(0, y - y0);
      if (e.cancelable) e.preventDefault();
      sheet.style.transform = 'translateY(' + dy + 'px)';
      if (back) back.style.opacity = String(Math.max(0, 1 - dy / Math.max(240, sheet.offsetHeight)));
    }, { passive: false });
    function end() {
      if (!dragging) { reset(); return; }
      var far = dy, fast = dy / Math.max(1, Date.now() - t0) > 0.55;
      reset();
      if (far > 110 || (far > 40 && fast) || (sheet.getBoundingClientRect().top > window.innerHeight * 0.6)) {
        sheet.style.transition = ''; if (back) back.style.transition = '';
        sheet.style.transform = 'translateY(100%)';       // doorschuiven tot onderaan, dan echt sluiten
        close();
        setTimeout(function () { if (!sheet.classList.contains('show')) clean(sheet); }, 360);
      } else {                                              // te kort: terugveren
        sheet.style.transition = 'transform .25s cubic-bezier(.2,.7,.2,1)'; sheet.style.transform = 'translateY(0)';
        if (back) { back.style.transition = ''; back.style.opacity = ''; }
        setTimeout(function () { clean(sheet); }, 280);
      }
    }
    sheet.addEventListener('touchend', end);
    sheet.addEventListener('touchcancel', end);
  }

  function init(closeAll) {
    closer = closeAll;
    document.querySelectorAll('.sheet').forEach(function (s) { drag(s, closeAll); });
  }

  window.KosmoMenuUI = { soort: soort, kind: kind, rank: rank, cats: cats, items: items, price: price, euro: euro, chips: chips, init: init, opened: opened, closed: closed, reviews: reviews, reviewLinks: reviewLinks };
})();

/* ============================================================
   Allergie of intolerantie? — gedeeld door menu.html (met bestellen) en website-menu.html (enkel kijken).
   De keuze blijft op het toestel van de gast (sessionStorage); ze gaat enkel mee als de gast ze op de bon wil.
   De gast ziet altijd alle gerechten en altijd waar een allergeen in zit: hij beslist zelf (koffie zonder het koekje, of een alternatief vragen).
   De kaart zegt nooit "veilig": altijd "volgens onze recepten".
   ============================================================ */
(function () {
  'use strict';
  var UI = window.KosmoMenuUI; if (!UI) return;
  var KEY = 'kosmo-gast-allergeen';
  var LIJST = ['Gluten', 'Schaaldieren', 'Eieren', 'Vis', 'Pinda', 'Soja', 'Melk', 'Noten', 'Selderij', 'Mosterd', 'Sesam', 'Sulfiet', 'Lupine', 'Weekdieren'];
  var SUBS = { Gluten: ['Tarwe', 'Spelt', 'Kamut', 'Rogge', 'Gerst', 'Haver'], Noten: ['Amandel', 'Hazelnoot', 'Walnoot', 'Cashew', 'Pecan', 'Paranoot', 'Pistache', 'Macadamia'] };
  var opt = { bestellen: false, open: function () {}, close: function () {}, opnieuw: function () {} };
  function esc(s) { return window.KosmoHtml.esc(s); } // js/html.js
  function leeg() { return { lijst: [], subs: {}, soort: 'allergie', bon: false }; }
  function lees() { try { var o = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (o && Array.isArray(o.lijst)) { o.subs = o.subs || {}; return o; } } catch (e) {} return leeg(); }
  var st = lees();
  function bewaar() { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  // "NL / EN": in het Nederlands het eerste deel, anders het tweede (als dat er is).
  function deel(n) { var d = String(n || '').replace(/^\s*(?:KR|BR|MRF|MRD|BRF|BRD)-\s*/i, '').split(' / '), nl = !window.I18N || !window.I18N.getLang || window.I18N.getLang() === 'nl'; return (nl ? d[0] : (d[1] || d[0])).trim(); }
  // nee = bevat wat de gast koos; vraag = niet na te gaan; ok = volgens de recepten niet aanwezig.
  // De subgroepen van dit gerecht; leeg of met '?' = niet (volledig) gekend.
  function subsVan(it, a) {
    var uitRecept = (it.allergenInfo && it.allergenInfo.sub && it.allergenInfo.sub[a]) || [], hand = (it.allergenSub && it.allergenSub[a]) || [];
    return uitRecept.concat(hand.filter(function (x) { return uitRecept.indexOf(x) < 0; }));
  }
  // Koos de gast een subgroep, dan telt een gerecht enkel niet mee als we zeker weten dat het die subgroep niet bevat.
  function telt(it, a, keuze) {
    var wil = (keuze || {})[a], heeft = subsVan(it, a);
    if (!wil || !wil.length || !heeft.length || heeft.indexOf('?') >= 0) return true;
    return heeft.some(function (x) { return wil.indexOf(x) >= 0; });
  }
  function klasse(it, lijst, keuze) {
    if (keuze === undefined) keuze = st.subs;
    var hit = (it.allergens || []).filter(function (a) { return lijst.indexOf(a) >= 0 && telt(it, a, keuze); });
    if (hit.length) return { k: 'nee', hit: hit };
    if (!it.allergenInfo || it.allergenInfo.onbekend) return { k: 'vraag', hit: [] };
    return { k: 'ok', hit: [] };
  }
  // "Gluten (Tarwe, …)". Elk woord apart, zodat de vertaling het vindt.
  function naamHtml(it, a) {
    var s = subsVan(it, a), echt = s.filter(function (x) { return x !== '?'; });
    return '<span>' + esc(a) + '</span>' + (echt.length ? ' (' + echt.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join(', ') + (s.indexOf('?') >= 0 ? ', …' : '') + ')' : '');
  }
  // alles = ook de bronnen buiten de gekozen subgroep (het detailscherm toont alles wat er in het gerecht zit).
  function spoorHtml(it, hit, alles) {
    var sporen = (it.allergenInfo && it.allergenInfo.sporen) || [];
    return hit.map(function (a) {
      var wil = alles ? [] : (st.subs[a] || []);
      var regels = sporen.filter(function (s) { return s.a === a && (s.i || s.b) && (!wil.length || !s.s || s.s.some(function (x) { return wil.indexOf(x) >= 0; })); });
      if (!regels.length) return '<div class="alg-gast-spoor"><span class="allergen">' + naamHtml(it, a) + '</span></div>';
      return regels.map(function (s) {
        // Per regel enkel de subgroep van dat ingrediënt: Gluten (Tarwe) bij het koekje, Gluten (Haver) bij het melkje.
        var label = s.s && s.s.length ? '<span>' + esc(a) + '</span> (' + s.s.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join(', ') + ')' : naamHtml(it, a);
        return '<div class="alg-gast-spoor"><span class="allergen">' + label + '</span> ' + [s.i, s.b].filter(Boolean).map(function (x) { return '<span>' + esc(deel(x)) + '</span>'; }).join(' · ') + '</div>';
      }).join('');
    }).join('');
  }
  function aan() { return st.lijst.length > 0; }
  // Lijst van één categorie, gesplitst in drie groepen. kaartje(it) tekent het gerecht zoals de pagina dat gewoon doet.
  function groepen(wrap, items, kaartje) {
    var g = { ok: [], nee: [], vraag: [] };
    items.forEach(function (it) { var c = klasse(it, st.lijst); g[c.k].push({ it: it, hit: c.hit }); });
    var uitleg = document.createElement('p'); uitleg.className = 'alg-gast-uitleg';
    uitleg.textContent = st.soort === 'intolerantie' ? 'Volgens onze recepten. Kleine sporen zijn mogelijk.' : 'Kruisbesmetting is niet uit te sluiten. Meld je allergie aan de bediening.';
    wrap.appendChild(uitleg);
    [['ok', 'Geschikt volgens onze recepten'], ['nee', 'Bevat wat je koos'], ['vraag', st.soort === 'intolerantie' ? 'Vraag het aan de bediening' : 'Niet aangeraden: vraag het aan de bediening']].forEach(function (x) {
      if (!g[x[0]].length) return;
      var kop = document.createElement('p'); kop.className = 'block-title alg-gast-kop alg-gast-' + x[0]; kop.textContent = x[1];
      wrap.appendChild(kop);
      g[x[0]].forEach(function (r) {
        var c = kaartje(r.it);
        if (r.hit.length) { var info = c.querySelector('.info'); var s = document.createElement('div'); s.innerHTML = spoorHtml(r.it, r.hit); if (info) info.insertBefore(s, info.querySelector('.foot')); }
        wrap.appendChild(c);
      });
    });
  }
  // Het blok "Allergenen" in het detailscherm.
  function blok(it) {
    var alg = it.allergens || [], onbekend = !it.allergenInfo || it.allergenInfo.onbekend;
    if (!alg.length) return '<div class="allergens"><span class="allergen none">' + (onbekend ? 'Vraag het aan de bediening' : 'Geen van de 14 wettelijke allergenen gemeld') + '</span></div>';
    return '<div class="alg-gast-detail">' + spoorHtml(it, alg, true) + '</div>' + (onbekend ? '<div class="allergens"><span class="allergen none">Mogelijk meer: vraag het aan de bediening</span></div>' : '');
  }
  function bar() {
    var host = document.getElementById('alg-bar'); if (!host) return;
    host.innerHTML = aan()
      ? '<button type="button" class="alg-gast-knop on"><span>' + (st.soort === 'intolerantie' ? 'Intolerantie' : 'Allergie') + '</span>: ' + st.lijst.map(function (a) { return '<span>' + esc(a) + '</span>' + ((st.subs[a] || []).length ? ' (' + st.subs[a].map(function (x) { return '<span>' + esc(x) + '</span>'; }).join(', ') + ')' : ''); }).join(', ') + ' <u>Wijzig</u></button>'
      : '<button type="button" class="alg-gast-knop"><span>Allergie of intolerantie?</span></button>';
    host.firstChild.addEventListener('click', paneel);
  }
  function paneel() {
    var nu = JSON.parse(JSON.stringify(st)), body = document.getElementById('allergeen-body');
    function teken() {
      body.innerHTML =
        '<h2 class="detail-name">Allergie of intolerantie?</h2>' +
        '<p class="block-title">Welke allergenen?</p><div class="alg-gast-chips">' + LIJST.map(function (a) { return '<button type="button" class="alg-gast-chip' + (nu.lijst.indexOf(a) >= 0 ? ' on' : '') + '" data-a="' + a + '" aria-pressed="' + (nu.lijst.indexOf(a) >= 0) + '">' + a + '</button>'; }).join('') + '</div>' +
        nu.lijst.filter(function (a) { return SUBS[a]; }).map(function (a) {
          return '<div class="alg-gast-sub"><b>' + a + '</b> <small>Welke soort? Niets aangeduid = alle soorten</small><div class="alg-gast-chips">' + SUBS[a].map(function (s) {
            var op = (nu.subs[a] || []).indexOf(s) >= 0;
            return '<button type="button" class="alg-gast-chip klein' + (op ? ' on' : '') + '" data-sa="' + a + '" data-ss="' + s + '" aria-pressed="' + op + '">' + s + '</button>';
          }).join('') + '</div></div>';
        }).join('') +
        '<p class="block-title">Wat is het?</p><div class="alg-gast-soort">' +
          '<button type="button" class="' + (nu.soort !== 'intolerantie' ? 'on' : '') + '" data-s="allergie" aria-pressed="' + (nu.soort !== 'intolerantie') + '"><b>Allergie</b><small>Ook sporen kunnen gevaarlijk zijn</small></button>' +
          '<button type="button" class="' + (nu.soort === 'intolerantie' ? 'on' : '') + '" data-s="intolerantie" aria-pressed="' + (nu.soort === 'intolerantie') + '"><b>Intolerantie</b><small>Kleine hoeveelheden gaan meestal</small></button></div>' +
        (opt.bestellen ? '<label class="alg-gast-vink"><input type="checkbox" id="alg-bon"' + (nu.bon ? ' checked' : '') + '> <span>Zet dit op mijn bestelling, zodat de keuken het ziet</span></label>' : '') +
        '<div class="basket-actions"><button type="button" class="btn-ghost" id="alg-wis">Wissen</button><button type="button" class="btn-primary" id="alg-ok">Toon de kaart</button></div>';
      body.querySelectorAll('[data-a]').forEach(function (b) { b.addEventListener('click', function () { var a = b.getAttribute('data-a'), i = nu.lijst.indexOf(a); if (i >= 0) { nu.lijst.splice(i, 1); delete nu.subs[a]; } else nu.lijst.push(a); lees2(); teken(); }); });
      body.querySelectorAll('[data-ss]').forEach(function (b) { b.addEventListener('click', function () { var a = b.getAttribute('data-sa'), s = b.getAttribute('data-ss'), l = nu.subs[a] = nu.subs[a] || [], i = l.indexOf(s); if (i >= 0) l.splice(i, 1); else l.push(s); if (!l.length) delete nu.subs[a]; lees2(); teken(); }); });
      body.querySelectorAll('[data-s]').forEach(function (b) { b.addEventListener('click', function () { nu.soort = b.getAttribute('data-s'); lees2(); teken(); }); });
      document.getElementById('alg-wis').addEventListener('click', function () { pas(leeg()); });
      document.getElementById('alg-ok').addEventListener('click', function () { lees2(); pas(nu); });
    }
    function lees2() { var o = document.getElementById('alg-bon'); if (o) nu.bon = o.checked; }
    function pas(n) { st = n; bewaar(); bar(); opt.close(); opt.opnieuw(); }
    teken();
    opt.open();
  }
  UI.algInit = function (o) { opt = o; bar(); };
  UI.algAan = aan;
  UI.algGroepen = groepen;
  UI.algBlok = blok;
  UI.algKlasse = klasse;
  // De keuze van de gast toegepast op één gerecht; null als er niets gekozen is (menu/testmenu.js).
  UI.algKeur = function (it) { return aan() ? klasse(it, st.lijst) : null; };
  UI.algKeuze = function () { return { soort: st.soort, lijst: st.lijst.slice() }; };
  // Enkel als de gast het zelf aanvinkte: wat op de bon komt.
  UI.algBestelling = function () { return (aan() && st.bon) ? { soort: st.soort, lijst: st.lijst.slice(), subs: JSON.parse(JSON.stringify(st.subs)) } : null; };
  UI.ALLERGEEN_SUB = SUBS;
})();

/* ============================================================
   Delen — gedeeld door menu.html (met bestellen) en website-menu.html (enkel kijken).
   Elk gerecht krijgt een deelknop. De link wijst altijd naar de publieke kaart op de website (geen tafelnummer,
   geen bestelknop), zodat wie hem krijgt het gerecht meteen open ziet, waar hij ook is: ...?item=<id>.
   Op de telefoon opent het deelmenu van het toestel (WhatsApp, Messenger, mail...); anders wordt de link gekopieerd.
   ============================================================ */
(function () {
  'use strict';
  var UI = window.KosmoMenuUI; if (!UI) return;
  var PUBLIEK = 'https://kosmopolietbrugge-lab.github.io/kosmopoliet-menu/';
  var ICOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.8l7.4-4.4M8.3 13.2l7.4 4.4"/></svg>';
  function vt(s) { try { return window.I18N && I18N.getLang && I18N.getLang() !== 'nl' ? I18N.vertaal(I18N.getLang(), s) : s; } catch (e) { return s; } }
  function toast(s) { var t = document.getElementById('toast'); if (!t) return; t.textContent = vt(s); t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('show'); }, 2200); }
  // Staat deze pagina zelf op de website, dan die map; anders (QR-kaart in de zaak) het vaste webadres.
  function basis() { return /\.github\.io$/i.test(location.hostname) ? location.origin + location.pathname.replace(/[^/]*$/, '') : PUBLIEK; }
  function link(it) { return basis() + '?item=' + encodeURIComponent(it.id); }
  function kopieer(url) {
    function handmatig() { try { window.prompt('Kopieer deze link', url); } catch (e) {} }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { toast('Link gekopieerd'); }, handmatig);
    else handmatig();
  }
  function deel(it) {
    var url = link(it), naam = String(it.name || ''), wie = '';
    try { wie = (window.KosmoData && KosmoData.getVisual().name) || ''; } catch (e) {}
    var titel = naam + (wie ? ' · ' + wie : '');
    if (navigator.share) {
      navigator.share({ title: titel, text: titel + (it.short ? ' — ' + it.short : ''), url: url }).catch(function (e) { if (!e || e.name !== 'AbortError') kopieer(url); });
    } else kopieer(url);
  }
  // Een knop die het gerecht deelt; groot = de versie onderaan het detailscherm.
  function knop(it, groot) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'deel-btn' + (groot ? ' groot' : '');
    b.setAttribute('aria-label', 'Delen'); b.setAttribute('title', 'Delen');
    b.innerHTML = ICOON;
    b.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); deel(it); });
    return b;
  }
  // Het gerecht uit een gedeelde link (?item=...), als het nu op de kaart staat: { item, cat } of null.
  function uitLink(D) {
    var id = null; try { id = new URLSearchParams(location.search).get('item'); } catch (e) {}
    if (!id) return null;
    var it = D.getItem(id), cats = UI.cats(D), cat = null;
    if (it && it.available !== false && !it.archived) cat = cats.filter(function (c) { return UI.items(D, c).some(function (x) { return x.id === id; }); })[0] || null;
    if (!cat) { toast('Dit gerecht staat nu niet op de kaart'); return null; }
    return { item: it, cat: cat };
  }
  UI.deel = deel; UI.deelKnop = knop; UI.deelLink = link; UI.uitLink = uitLink;
})();
