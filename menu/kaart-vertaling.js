/* ============================================================
   Kosmopoliet — de kaartteksten zelf vertalen (gerechten, omschrijvingen, categorieën).

   De schermteksten van de gastkaart staan in js/i18n.js. Wat de zaak zelf op de kaart zet (namen, omschrijvingen,
   categorieën) verandert elke week en kan daar niet staan. Dat komt uit twee bronnen, de eerste wint:
     1. visual.kaartVertaling in de kaartgegevens: { "<Nederlandse tekst>": { en, fr, de, es, pt, ne } }
        Gevuld vanuit Menukaart-beheer (knop "Vertaal met AI"); reist mee naar de gastkaart en de website.
     2. de vaste basis in menu/kaart-vertaling-basis.js: { "<Nederlandse tekst>": [en, fr, de, es, pt, ne] | 1 }
   De gastkaart geeft beide aan I18N; die vertaalt elke tekst op het scherm zodra de gast een taal kiest
   (of de taal van zijn telefoon niet Nederlands is). Ontbreekt een taal, dan toont I18N het Engels.
   Sleutels mogen {n} bevatten (elk getal), net als in js/i18n.js.
   ============================================================ */
(function () {
  'use strict';
  var TALEN = ['en', 'fr', 'de', 'es', 'pt', 'ne'];
  var NUM = /\d+(?:[.,]\d+)*/g;
  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function basis() { return window.KosmoKaartBasis || {}; }
  function eigen(D) {
    try { var v = (D && D.getVisual && D.getVisual()) || {}; return v.kaartVertaling && typeof v.kaartVertaling === 'object' ? v.kaartVertaling : {}; } catch (e) { return {}; }
  }

  // "MRF-Nederlands / English" -> het Nederlandse en het Engelse deel, zonder voorvoegsel.
  function delen(naam) {
    var d = norm(naam).replace(/^(?:KR|BR|MRF|MRD|BRF|BRD)-\s*/i, '').split(' / ');
    return { nl: d[0].trim(), en: d.slice(1).join(' / ').trim() };
  }
  // De ingrediënten en basisrecepten die een gast bij de allergenen van een gerecht ziet.
  function sporen(it) {
    var uit = [];
    ((it.allergenInfo && it.allergenInfo.sporen) || []).forEach(function (s) { if (s.i) uit.push(s.i); if (s.b) uit.push(s.b); });
    return uit;
  }

  // Alle teksten die een gast kan zien: categorienamen, naam/omschrijving van beschikbare gerechten, ingrediënten bij de
  // allergenen (v0.155.0), kaartvoet.
  function teksten(D) {
    var uit = {}, v = {};
    try { v = D.getVisual() || {}; } catch (e) {}
    function zet(s) { s = norm(s); if (s && /[A-Za-zÀ-ÿ]{2}/.test(s)) uit[s] = 1; }
    (D.getCategories() || []).forEach(function (c) { if (!c.verborgen) zet(c.name); });
    (D.getItems(null, true) || []).forEach(function (it) { zet(it.name); zet(it.short); zet(it.long); zet(it.extra); sporen(it).forEach(function (n) { zet(delen(n).nl); }); });
    zet(v.disclaimer);
    return Object.keys(uit);
  }

  // De vertaling van één tekst in één taal, of null. 1 in de basis = blijft hetzelfde.
  function vind(D, s, taal) {
    s = norm(s);
    var e = eigen(D), b = basis(), i = TALEN.indexOf(taal), t = s.replace(NUM, '{n}');
    var x = (e[s] && e[s][taal]) || (e[t] && e[t][taal]);
    if (x) return x;
    var y = b[s] != null ? b[s] : b[t];
    if (y === 1) return s;
    return (y && y[i]) || null;
  }
  // Met de hand (v0.161.0): per taal een vertaling voor één tekst. Leeg, of gelijk aan wat de ingebouwde lijst al geeft,
  // = geen eigen vertaling voor die taal. Talen die niet in 'per' staan, blijven zoals ze waren.
  function zetVertaling(D, s, per) {
    s = norm(s); if (!s || !per) return false;
    var v = (D.getVisual && D.getVisual()) || {}, kv = Object.assign({}, v.kaartVertaling || {}), cur = Object.assign({}, kv[s] || {});
    var b = basis(), y = b[s] != null ? b[s] : b[s.replace(NUM, '{n}')];
    TALEN.forEach(function (l, i) {
      if (!Object.prototype.hasOwnProperty.call(per, l)) return;
      var x = norm(per[l]).slice(0, 600), uitBasis = y === 1 ? s : ((y && y[i]) || '');
      if (!x || x === uitBasis) delete cur[l]; else cur[l] = x;
    });
    if (Object.keys(cur).length) kv[s] = cur; else delete kv[s];
    D.setVisual({ kaartVertaling: kv });
    return true;
  }
  // Teksten die in minstens één taal nog geen vertaling hebben.
  function ontbrekend(D) {
    return teksten(D).filter(function (s) { return TALEN.some(function (l) { return !vind(D, s, l); }); });
  }

  // Op de gastkaart: alle vertalingen aan I18N geven. Opnieuw roepen na elke wijziging van de kaart.
  var laatste = '';
  function toepassen(D) {
    if (!window.I18N || !window.I18N.add) return;
    var e = eigen(D), b = basis(), per = {};
    TALEN.forEach(function (l, i) {
      var m = {};
      Object.keys(b).forEach(function (k) { var y = b[k]; if (y !== 1 && y && y[i]) m[k] = y[i]; });
      Object.keys(e).forEach(function (k) { var x = e[k] && e[k][l]; if (typeof x === 'string' && x.trim()) m[norm(k)] = x.trim(); });
      per[l] = m;
    });
    // v0.155.0: een nieuwe naam "Nederlands / English" zonder vertaling toont in elke andere taal het Engelse deel (I18N valt
    // terug op het Engels), nooit het Nederlands.
    var zelf = {};
    function engels(sleutel, en) { if (en && vind(D, sleutel, 'en') == null) zelf[norm(sleutel)] = en; }
    ((D.getItems && D.getItems(null, true)) || []).forEach(function (it) {
      engels(it.name, delen(it.name).en);
      sporen(it).forEach(function (n) { var d = delen(n); engels(d.nl, d.en); });
    });
    Object.keys(zelf).forEach(function (k) { per.en[k] = zelf[k]; });
    var sig = ''; try { sig = JSON.stringify([e, zelf]); } catch (x) {}
    if (sig === laatste && toepassen._klaar) return;
    laatste = sig; toepassen._klaar = true;
    TALEN.forEach(function (l) { window.I18N.add(l, per[l]); });
  }

  /* ---------- in het OS: ontbrekende teksten laten vertalen door de AI-koppeling (/ai/lees) ----------
     Per keer 5 teksten × 6 talen = 30 velden (de koppeling neemt er hoogstens 40). Het resultaat komt in
     visual.kaartVertaling; de mens kan het daarna altijd nog aanpassen of wissen. */
  var NAAM = { en: 'Engels', fr: 'Frans', de: 'Duits', es: 'Spaans', pt: 'Portugees (Europees)', ne: 'Nepalees (Devanagari)' };
  function aiPakket(lijst) {
    var velden = [], tekst = [];
    lijst.forEach(function (s, n) {
      tekst.push('t' + n + ': ' + s);
      TALEN.forEach(function (l) { velden.push({ id: 't' + n + '_' + l, label: 'tekst t' + n + ' vertaald naar het ' + NAAM[l], type: 'tekst' }); });
    });
    return {
      taak: 'Vertaal de kaartteksten van een plantaardig eetcafé in Brugge. Merknamen, eigennamen en cocktailnamen blijven ongewijzigd; getallen, % en cl blijven staan. ' +
        'Staat er "NL / EN", geef dan enkel de vertaling (zonder schuine streep). Kort en natuurlijk, zoals op een menukaart.',
      velden: velden, tekst: tekst.join('\n')
    };
  }
  function aiLees(lijst, velden) {
    var uit = {};
    lijst.forEach(function (s, n) {
      var r = {};
      TALEN.forEach(function (l) { var x = velden && velden['t' + n + '_' + l]; if (typeof x === 'string' && x.trim()) r[l] = x.trim().slice(0, 600); });
      if (Object.keys(r).length) uit[s] = r;
    });
    return uit;
  }
  // Vertaalt de ontbrekende teksten; voortgang(klaar, totaal) na elk pakket. Geeft een belofte met het aantal vertaalde teksten.
  // Eén vertaalronde tegelijk (v0.143.0): een tweede klik (of een knop die opnieuw getekend werd terwijl de eerste ronde liep)
  // krijgt dezelfde ronde terug in plaats van dezelfde teksten nog eens naar de AI te sturen.
  var _bezig = null;
  function vertaalMetAI(D, voortgang) {
    if (_bezig) return _bezig;
    _bezig = vertaalRonde(D, voortgang);
    var los = function () { _bezig = null; };
    _bezig.then(los, los);
    return _bezig;
  }
  function vertaalRonde(D, voortgang) {
    var lijst = ontbrekend(D), totaal = lijst.length, gedaan = 0;
    function volgende() {
      if (!lijst.length) return Promise.resolve(gedaan);
      var pak = lijst.splice(0, 5);
      return fetch('/ai/lees', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(aiPakket(pak)) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'De AI kon dit niet vertalen.'); return j; }); })
        .then(function (j) {
          var nieuw = aiLees(pak, j.velden), v = D.getVisual() || {}, kv = Object.assign({}, v.kaartVertaling || {});
          Object.keys(nieuw).forEach(function (k) { kv[k] = Object.assign({}, kv[k] || {}, nieuw[k]); gedaan++; });
          D.setVisual({ kaartVertaling: kv });
          if (voortgang) voortgang(totaal - lijst.length, totaal);
          return volgende();
        });
    }
    return volgende();
  }

  window.KosmoKaartVertaling = { TALEN: TALEN, delen: delen, teksten: teksten, vind: vind, ontbrekend: ontbrekend, zetVertaling: zetVertaling, toepassen: toepassen, aiPakket: aiPakket, aiLees: aiLees, vertaalMetAI: vertaalMetAI };
})();
