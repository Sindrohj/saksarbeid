// Sakssiden. Tegner sakene i data.js (skrevet av /saker) som fire faner: Nå, Arbeid, Arbeidsganger og Oppsett.
// Siden leser bare. Den sender ingenting noe sted, og knappene kopierer en kommando du limer inn i Claude Code.
// Oppbygning: tilstanden (T) og dataene (D) → funksjoner som lager HTML → tegn() setter alt inn på nytt.
// Alle klikk fanges ett sted, nederst. All tekst fra dataene går gjennom esc() før den settes inn.
(() => {
'use strict';

// ---------- det som oftest tilpasses ----------
const BANER = ['du', 'claude', 'teamet'];   // banene, i rekkefølge. «hos» i dataene er en av disse
const BANENAVN = {du: 'Deg', claude: 'Claude', teamet: 'Teamet'};
const HOS = {du: 'deg', claude: 'Claude', teamet: 'teamet'};
const GRENSE_HOS_DEG = 2;    // dager en sak kan ligge hos deg før den blir rød
const GRENSE_REVIEW = 3;     // dager en PR kan vente på review før den blir rød
const GRENSE_I_ARBEID = 2;   // saker som kan være under bygging samtidig før siden sier fra
const HENT_HVERT = 20;       // sekunder mellom hver gang siden ser etter ny data.js
const FANER = [['naa', 'Nå'], ['arbeid', 'Arbeid'], ['ganger', 'Arbeidsganger'], ['oppsett', 'Oppsett']];

const GANGER = window.SAKSSIDE_GANGER || [];
const EKSEMPEL = window.SAKSSIDE;   // satt av eksempel-data.js
const T = {fane: 'naa', naa: null, aapne: new Set(), kopiert: null, kopifeil: null, kule: null, eksempel: false};
let D = null, FEIL = [], KILDE = '', sistLest = null, kopitid = 0;

// ---------- små hjelpere ----------
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g,
  c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
// tekst med `kode` i: alt annet vises som det står
const rik = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
const dager = n => `${n} ${n === 1 ? 'dag' : 'dager'}`;
// En knapp. «gjor» sier hva klikket skal gjøre (se nederst), «data» følger med. data-f brukes til å gi fokus
// tilbake til samme knapp etter at siden er tegnet på nytt.
function k(gjor, data, innhold, klasse, ekstra) {
  const d = Object.entries(data || {}).map(([n, v]) => ` data-${n}="${esc(v)}"`).join('');
  const f = [gjor].concat(Object.values(data || {})).join('|');
  return `<button type="button" class="${klasse || ''}" data-gjor="${gjor}"${d} data-f="${esc(f)}"${ekstra || ''}>${innhold}</button>`;
}
const modulhode = (tittel, ved) => `<div class="modulhode"><h2>${tittel}</h2>${ved ? `<span>${ved}</span>` : ''}</div>`;
function dagerSiden(dato) {
  if (!dato) return null;
  const d = new Date(String(dato).slice(0, 10) + 'T00:00:00');
  return isNaN(d) ? null : Math.max(0, Math.floor((Date.now() - d.getTime()) / 864e5));
}
// Lenker lages fra et mønster i dataene, som https://…/edit/{nr}. Bare vanlige nettadresser slipper gjennom.
function lenke(monster, nr, tekst) {
  if (typeof monster !== 'string' || !/^https?:\/\//.test(monster) || !monster.includes('{nr}') || !nr) return '';
  return `<a class="lenke" href="${esc(monster.replace('{nr}', encodeURIComponent(nr)))}" target="_blank" rel="noopener noreferrer">${tekst} ↗</a>`;
}

// ---------- sakene ----------
const sakId = x => (x.nr ? 's' + x.nr : '') + (x.pr ? 'p' + x.pr : '');
const gang = id => GANGER.find(g => g.id === id);
const aapne = () => D.saker.filter(x => !x.ferdig);
const finn = id => D.saker.find(x => sakId(x) === id);
function kommando(x) {
  const g = gang(x.gang);
  return `${g.kommando} ${g.arg === 'pr' ? x.pr || x.nr : x.nr || x.pr}`;
}
// Et steg kan starte med et kort navn og kolon («Bygg: …»). Navnet brukes som navn på hvor langt saken er kommet.
const STEGNAVN = /^([A-ZÆØÅ][a-zæøå]{2,11}):/;
const fase = (g, nr) => (STEGNAVN.exec(g.steg[nr - 1] || '') || [])[1] || '';
function hvor(x) {
  const g = gang(x.gang);
  if (!x.steg) return '';
  if (x.steg > g.steg.length) return 'alle steg gjort';
  return [`steg ${x.steg} av ${g.steg.length}${fase(g, x.steg) ? ': ' + fase(g, x.steg).toLowerCase() : ''}`, x.bolk].filter(Boolean).join(', ');
}
const merknad = x => [hvor(x), x.venter ? 'venter på ' + x.venter : ''].filter(Boolean).join(' · ');
const navnPaa = x => [x.nr ? 'Sak ' + x.nr : '', x.pr ? 'PR ' + x.pr : ''].filter(Boolean).join(', ') + (x.type ? ', ' + String(x.type).toLowerCase() : '');
const forLenge = (x, d) => d != null && ((x.hos === 'du' && d > GRENSE_HOS_DEG) || (x.hos === 'teamet' && d > GRENSE_REVIEW));
// Rekkefølgen i køen: det som haster først, så det som er klart til å sendes, så det en kollega venter på,
// så det som er kommet lengst, og til slutt det eldste.
function rang(x) {
  if (x.gang === 'hastefeil') return 0;
  if (x.gang === 'sak' && x.steg >= gang('sak').steg.length) return 1;
  if (x.gang === 'review-pr') return 2;
  if (x.gang === 'review-svar') return 3;
  return 4;
}
const iKo = (a, b) => rang(a) - rang(b) || (b.steg || 0) - (a.steg || 0) || String(a.siden || '9').localeCompare(String(b.siden || '9'));

// ---------- kontroll av dataene, så en feil i data.js gir en melding og ikke en tom side ----------
function sjekkData(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return ['data.js ble lest, men satte ikke window.SAKSSIDE til et objekt. Fila har trolig en skrivefeil.'];
  if (!Array.isArray(d.saker)) return ['Feltet «saker» mangler, eller er ikke en liste.'];
  const feil = [], sett = new Set();
  d.saker.forEach((x, i) => {
    const hvem = `Oppføring ${i + 1} i «saker»` + (x && (x.nr || x.pr) ? ` (${x.nr ? 'sak ' + x.nr : 'PR ' + x.pr})` : '');
    if (!x || typeof x !== 'object') { feil.push(`${hvem} er ikke et objekt.`); return; }
    if (!x.nr && !x.pr) feil.push(`${hvem} mangler både «nr» og «pr».`);
    else if (sett.has(sakId(x))) feil.push(`${hvem} står to ganger.`);
    sett.add(sakId(x));
    if (!x.tittel || typeof x.tittel !== 'string') feil.push(`${hvem} mangler «tittel».`);
    if (!gang(x.gang)) feil.push(`${hvem} har «gang» lik «${x.gang}». Den må være en av: ${GANGER.map(g => g.id).join(', ')}.`);
    if (!BANER.includes(x.hos)) feil.push(`${hvem} har «hos» lik «${x.hos}». Den må være en av: ${BANER.join(', ')}.`);
    if (x.steg != null && !(Number.isInteger(x.steg) && x.steg >= 1)) feil.push(`${hvem} har «steg» som ikke er et helt tall fra 1.`);
    ['siden', 'ferdig'].forEach(f => {
      if (x[f] != null && !/^\d{4}-\d{2}-\d{2}/.test(String(x[f]))) feil.push(`${hvem} har «${f}» som ikke er en dato på formen ÅÅÅÅ-MM-DD.`);
    });
    const b = x.kontrollert;
    if (b != null && (typeof b !== 'object' || !b.commit || !Array.isArray(b.punkter) || b.punkter.some(p => !Array.isArray(p) || p.length < 1)
      || (b.ikke != null && !Array.isArray(b.ikke)) || (b.se_paa != null && !Array.isArray(b.se_paa)))) {
      feil.push(`${hvem} har «kontrollert» i feil form. Den skal ha «commit», «punkter» som en liste av par, og listene «ikke» og «se_paa».`);
    }
  });
  if (d.sjekker != null && (!Array.isArray(d.sjekker) || d.sjekker.some(s => !s || !s.navn || !['ok', 'avvik', 'ukjent'].includes(s.tilstand)))) {
    feil.push('Feltet «sjekker» skal være en liste der hver har «navn», «tekst» og «tilstand» lik ok, avvik eller ukjent.');
  }
  return feil;
}

// ---------- avvik: det siden regner ut selv, pluss det /saker har lagt i «sjekker» ----------
function sjekker() {
  const ut = [], aa = aapne(), ny = (navn, tilstand, tekst) => ut.push({navn, tilstand, tekst});
  const hva = x => (x.nr ? 'Sak ' + x.nr : 'PR ' + x.pr);
  if (KILDE === 'eksempel') ny('Ferske data', 'ok', 'Dette er eksempelet. Egne saker leses med `/saker`.');
  else {
    const d = dagerSiden(D.hentet);
    if (d == null) ny('Ferske data', 'ukjent', 'Feltet «hentet» mangler, så siden vet ikke hvor gamle sakene er.');
    else if (d >= 1) ny('Ferske data', 'avvik', `Sakene ble hentet for ${dager(d)} siden. Skriv \`/saker\` i Claude Code for å hente dem på nytt.`);
    else ny('Ferske data', 'ok', `Hentet ${D.hentet}.`);
  }
  const lenge = aa.filter(x => x.hos === 'du' && dagerSiden(x.siden) > GRENSE_HOS_DEG);
  ny('Ventetid hos deg', lenge.length ? 'avvik' : 'ok', lenge.length
    ? lenge.map(x => `${hva(x)} har ligget hos deg i ${dager(dagerSiden(x.siden))}.`).join(' ')
    : `Ingenting har ligget hos deg i mer enn ${dager(GRENSE_HOS_DEG)}.`);
  const review = aa.filter(x => x.hos === 'teamet' && x.pr && dagerSiden(x.siden) > GRENSE_REVIEW);
  ny('Ventetid på review', review.length ? 'avvik' : 'ok', review.length
    ? review.map(x => `PR ${x.pr} har ventet ${dager(dagerSiden(x.siden))}.`).join(' ') + ' Purr, eller be en annen se på den.'
    : `Ingen PR har ventet i mer enn ${dager(GRENSE_REVIEW)}.`);
  const kontrollerte = aa.filter(x => x.kontrollert), flyttet = kontrollerte.filter(x => x.siste_commit && x.siste_commit !== x.kontrollert.commit);
  const uvisst = kontrollerte.filter(x => !x.siste_commit);
  if (flyttet.length) ny('Kontroll på siste commit', 'avvik', flyttet.map(x => `${hva(x)} er kontrollert på ${x.kontrollert.commit}, men grenen står på ${x.siste_commit}.`).join(' ') + ' Kjør kontrollen på nytt før PR-en sendes.');
  else if (uvisst.length) ny('Kontroll på siste commit', 'ukjent', `${uvisst.map(hva).join(', ')}: siste commit på grenen er ikke lest, så siden kan ikke sammenligne.`);
  else if (kontrollerte.length) ny('Kontroll på siste commit', 'ok', 'Det som er kontrollert, er kontrollert på den siste commiten på grenen.');
  const bygges = aa.filter(x => x.gang === 'sak' && x.steg >= 4 && x.steg <= 5);
  ny('Samtidig arbeid', bygges.length > GRENSE_I_ARBEID ? 'avvik' : 'ok', bygges.length > GRENSE_I_ARBEID
    ? `${bygges.length} saker er under bygging samtidig. Gjør én ferdig før den neste startes.`
    : `${bygges.length === 1 ? '1 sak er' : bygges.length + ' saker er'} under bygging.`);
  ny('Kontrollkommando', D.kontroll ? 'ok' : 'avvik', D.kontroll
    ? 'Claude vet hva som skal gå før en PR sendes.'
    : 'Kontrollen står ikke i `CLAUDE.md` i repoet. Uten den vet ikke Claude hva som skal gå før en PR sendes.');
  return ut.concat((D.sjekker || []).map(s => ({navn: s.navn, tilstand: s.tilstand, tekst: s.tekst || ''})));
}

// ---------- linja øverst og hodet ----------
function tak() {
  const d = D || {};
  // skiltet sier hvilket repo sakene gjelder
  return `<span class="skilt">${esc(d.repo || d.navn || 'Saksarbeid')}</span>
    <span class="luft"></span><span class="hentet">${KILDE === 'eksempel' ? 'Oppdiktede saker' : d.hentet ? 'Hentet ' + esc(d.hentet) : ''}</span>`;
}
function hode() {
  return `<header class="hode"><h1>${esc(D.navn || 'Saksarbeid')}</h1>${D.om ? `<p class="om">${esc(D.om)}</p>` : ''}
    ${KILDE === 'eksempel' ? `<p class="merk">Dette er oppdiktede saker, så du ser hvordan siden virker. Skriv <code>/saker</code> i Claude Code, så leses dine egne.
      ${kopiknapp('/saker', 'lenke', 'hode', 'Kopier kommandoen')}</p>` : ''}</header>`;
}

// ---------- kopiering: slik snakker siden med Claude Code ----------
// merke utelatt: «Kopier /sak 4127». merke '': bare kommandoen (for trange rader). Ellers teksten i merke.
function kopiknapp(tekst, klasse, id, merke) {
  const kopiert = T.kopiert === id;
  const inn = kopiert ? (merke === undefined ? 'Kopiert. Lim inn i Claude Code' : 'Kopiert')
    : merke === undefined ? `Kopier <code>${esc(tekst)}</code>` : merke === '' ? `<code>${esc(tekst)}</code>` : esc(merke);
  return k('kopier', {tekst, id}, inn, klasse, merke === '' && !kopiert ? ` title="Kopier kommandoen" aria-label="Kopier ${esc(tekst)}"` : '');
}
function kopier(tekst, id) {
  const ferdig = ok => {
    T.kopiert = ok ? id : null;
    T.kopifeil = ok ? null : tekst;
    $('#si').textContent = ok ? `Kopiert: ${tekst}` : `Kunne ikke kopiere. Teksten er: ${tekst}`;
    tegn(`kopier|${tekst}|${id}`);
    clearTimeout(kopitid);
    if (ok) kopitid = setTimeout(() => { T.kopiert = null; tegn(); }, 4000);
  };
  // utklippstavla i nettleseren først, og den eldre måten hvis nettleseren ikke gir tilgang fra en fil
  const gammel = () => {
    const t = document.createElement('textarea');
    t.value = tekst; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(t); t.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    t.remove();
    ferdig(ok);
  };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(tekst).then(() => ferdig(true), gammel);
  else gammel();
}

// ---------- kula og banen: hvem som har ballen ----------
function kule(x) {
  const tekst = `Ligger hos ${HOS[x.hos]}${x.venter ? ', venter' : ''}`;
  return `<i class="kule${x.venter ? ' venter' : x.hos === 'du' ? ' deg' : ''}" role="img" aria-label="${tekst}" title="${tekst}"></i>`;
}
function bane(plass) {
  return `<div class="bane" style="--antall:${BANER.length}" role="img" aria-label="Ballen er hos ${HOS[BANER[plass]]}">
    <ol>${BANER.map((b, i) => `<li class="${i === plass ? 'paa' : ''}">${BANENAVN[b]}</li>`).join('')}</ol>
    <div class="spor">${BANER.map((b, i) => `<span class="stopp" style="--i:${i}"></span>`).join('')}<span class="kule${plass === 0 ? ' deg' : ''}" style="--plass:${plass}" data-plass="${plass}"></span></div></div>`;
}
function flyttKula() {
  // kula ruller fra der den sto sist til der den står nå, når ballen har byttet hender
  const el = $('.bane .kule');
  if (!el) { T.kule = null; return; }
  const plass = +el.dataset.plass, forrige = T.kule;
  T.kule = plass;
  if (forrige == null || forrige === plass || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  el.style.setProperty('--plass', forrige);
  el.getBoundingClientRect();
  el.style.setProperty('--plass', plass);
}

// ---------- «Nå»: saken du holder på med øverst, og resten av køen din som én linje hver ----------
function stegliste(g, nr) {
  return `<ol class="steg">${g.steg.map((t, i) =>
    `<li${!nr ? '' : i < nr - 1 ? ' class="gjort"' : i === nr - 1 ? ' class="her" aria-current="step"' : ''}>${esc(t).replace(STEGNAVN, '<b>$1:</b>')}</li>`).join('')}</ol>`;
}
// Beviset: det som er kontrollert før PR-en sendes, og det som ikke er det. Det samme går inn i PR-teksten,
// så revieweren ser hva som alt er gjort på denne commiten og slipper å gjøre det en gang til.
function bevis(b) {
  const ikke = b.ikke || [];
  return `<div class="bevis"><h4>Kontrollert på commit <code>${esc(b.commit)}</code></h4>
    <ul>${b.punkter.map(([hva, hvordan]) => `<li>${esc(hva)}${hvordan ? `<span>${esc(hvordan)}</span>` : ''}</li>`).join('')}</ul>
    ${ikke.length ? `<h4>Ikke kontrollert</h4><ul class="ikke">${ikke.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}</div>`;
}
function prTekst(x) {
  const b = x.kontrollert, liste = (l, tomt) => ((l || []).length ? l.map(t => '- ' + t) : ['- ' + tomt]);
  return [b.hva || '', '', x.nr ? `Løser #${x.nr}.` : '', '', `## Kontrollert på commit ${b.commit}`,
    ...b.punkter.map(([hva, hvordan]) => `- [x] ${hva}${hvordan ? '. ' + hvordan : ''}`), '',
    '## Ikke kontrollert', ...liste(b.ikke, 'Ingenting er utelatt'), '', '## Se særlig på', ...liste(b.se_paa, 'Ingenting spesielt')].join('\n').replace(/^\n+/, '');
}
function punktet(x) {
  const g = gang(x.gang), d = dagerSiden(x.siden), b = x.kontrollert, id = sakId(x), visPr = b && T.aapne.has('pr-' + id);
  const kropp = [x.trenger, x.notat, x.hos === 'teamet' && x.venter && !x.trenger ? `Venter på ${x.venter}.` : ''].filter(Boolean);
  const meta = [esc(navnPaa(x))];
  if (d != null) meta.push(`<span class="${forLenge(x, d) ? 'gammel' : ''}">${d === 0 ? 'kom i dag' : 'har ventet ' + dager(d)}</span>`);
  if (merknad(x)) meta.push(esc(merknad(x)));
  if (x.gren) meta.push(`<code>${esc(x.gren)}</code>`);
  const lenker = lenke(D.kilde && D.kilde.saklenke, x.nr, 'Åpne saken') + lenke(D.kilde && D.kilde.prlenke, x.pr, 'Åpne PR-en');
  const knapper = (x.hos === 'teamet' ? '' : kopiknapp(kommando(x), 'knapp hoved', 'naa'))
    + (b ? k('vis', {id: 'pr-' + id}, visPr ? 'Skjul utkastet til PR-tekst' : 'Vis utkastet til PR-tekst', 'knapp', ` aria-expanded="${!!visPr}"`) : '') + lenker;
  const forst = x.hos === 'teamet'
    ? (x.pr && x.gang === 'sak' ? `Kommer det kommentarer på PR-en, skriver du <code>/review-svar ${esc(x.pr)}</code> i Claude Code.` : '')
    : 'Lim kommandoen inn i Claude Code i repoet. ' + (b ? 'Claude viser den endelige PR-teksten, og sender først når du har sagt ja.'
      : 'Claude fortsetter der saken står, og stopper når det trengs noe fra deg.');
  return `<div class="punktet"><h3 class="utsagn" tabindex="-1">${esc(x.tittel)}</h3>
    ${kropp.map(t => `<p class="hvorfor">${rik(t)}</p>`).join('')}
    <p class="meta">${meta.join(' · ')}</p>
    ${knapper ? `<div class="handlinger">${knapper}</div>` : ''}
    ${forst ? `<p class="forst">${forst}</p>` : ''}
    ${visPr ? `<pre>${esc(prTekst(x))}</pre><p class="under">${kopiknapp(prTekst(x), 'lenke', 'prtekst', 'Kopier teksten')}</p>` : ''}
    ${b ? bevis(b) : ''}
    <div class="slik"><h4>Slik gjøres det: ${esc(g.navn)}${hvor(x) ? ' · ' + esc(hvor(x).split(':')[0]) : ''}</h4>${stegliste(g, x.steg)}</div></div>`;
}
function korad(x) {
  const d = dagerSiden(x.siden), notat = merknad(x), id = sakId(x);
  return `<li class="korad">${kule(x)}
    <span class="hva">${k('naa', {id}, `<span class="nr">${esc(x.nr || 'PR ' + x.pr)}</span>${esc(x.tittel)}`, 'tekst')}${notat ? `<span class="vent">${esc(notat)}</span>` : ''}</span>
    ${d != null ? `<span class="alder${forLenge(x, d) ? ' gammel' : ''}" title="Siden ${esc(x.siden)}">${d} d</span>` : '<span class="alder"></span>'}
    <span class="gjor">${kopiknapp(kommando(x), 'knapp smaa', 'ko-' + id, '')}</span></li>`;
}
function naafane() {
  const aa = aapne(), ko = aa.filter(x => x.hos === 'du').sort(iKo), start = aa.filter(x => x.hos === 'claude').sort(iKo);
  const x = aa.find(y => sakId(y) === T.naa) || ko[0] || start[0] || aa[0];
  if (!x) return `<section>${modulhode('Neste steg')}<p class="stille">Ingen åpne saker. Nye saker kommer hit når de er tildelt deg og du har skrevet <code>/saker</code>.</p></section>`;
  const andre = ko.filter(y => y !== x), kan = start.filter(y => y !== x);
  return `<section>${modulhode('Neste steg', `Ballen er hos ${HOS[x.hos]}`)}${bane(BANER.indexOf(x.hos))}${punktet(x)}</section>
    ${andre.length ? `<section>${modulhode(x.hos === 'du' ? 'Også hos deg' : 'Hos deg', `${andre.length} venter`)}<ul>${andre.map(korad).join('')}</ul></section>` : ''}
    ${kan.length ? `<section>${modulhode('Kan startes hos Claude', 'Trenger bare at du starter dem')}<ul>${kan.map(korad).join('')}</ul></section>` : ''}`;
}

// ---------- «Arbeid»: alle sakene, med banen som viser hvem som har hver av dem ----------
function detalj(x) {
  const g = gang(x.gang), d = dagerSiden(x.siden), rader = [];
  if (x.nr) rader.push(['Sak', esc(x.nr) + (x.type ? ', ' + esc(String(x.type).toLowerCase()) : '') + ' ' + lenke(D.kilde && D.kilde.saklenke, x.nr, 'Åpne')]);
  if (x.pr) rader.push(['PR', esc(x.pr) + ' ' + lenke(D.kilde && D.kilde.prlenke, x.pr, 'Åpne')]);
  if (x.gren) rader.push(['Gren', `<code>${esc(x.gren)}</code>`]);
  if (x.siden) rader.push(['Siden', `${esc(x.siden)}${d != null ? ` (${dager(d)})` : ''}`]);
  rader.push(['Arbeidsgang', esc(g.navn) + (hvor(x) ? ', ' + esc(hvor(x)) : '')]);
  if (x.hos !== 'teamet') rader.push(['Kommando', `<code>${esc(kommando(x))}</code> ${k('naa', {id: sakId(x)}, 'Vis under «Nå»', 'lenke')}`]);
  return `<div class="detalj">${[x.trenger, x.notat].filter(Boolean).map(t => `<p>${rik(t)}</p>`).join('')}
    <dl>${rader.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></div>`;
}
function rad(x) {
  const id = sakId(x), d = dagerSiden(x.siden), plass = BANER.indexOf(x.hos), aapen = T.aapne.has(id), notat = merknad(x);
  const felt = vis => BANER.map((b, i) => `<span class="felt">${vis && i === plass ? kule(x) : ''}</span>`).join('');
  const tittel = `<span class="nr">${esc(x.nr || 'PR ' + x.pr)}</span>${esc(x.tittel)}`;
  if (x.ferdig) {
    return `<li class="punkt ferdig"><div class="rad"><span class="hva"><span class="tekstlinje">${tittel}</span></span>
      <span class="alder" title="Ferdig ${esc(x.ferdig)}">${esc(String(x.ferdig).slice(5, 10))}</span>${felt(false)}<span class="gjor"></span></div></li>`;
  }
  return `<li class="punkt"><div class="rad">
    <span class="hva">${k('rad', {id}, tittel, 'tekst', ` aria-expanded="${aapen}"`)}${notat ? `<span class="vent">${esc(notat)}</span>` : ''}</span>
    ${d != null ? `<span class="alder${forLenge(x, d) ? ' gammel' : ''}" title="Siden ${esc(x.siden)}">${d} d</span>` : '<span class="alder"></span>'}
    ${felt(true)}<span class="gjor">${x.hos === 'teamet' ? '' : kopiknapp(kommando(x), 'knapp smaa', 'rad-' + id, '')}</span></div>
    ${aapen ? detalj(x) : ''}</li>`;
}
function arbeidfane() {
  const aa = aapne().sort((a, b) => BANER.indexOf(a.hos) - BANER.indexOf(b.hos) || iKo(a, b)), ferdige = D.saker.filter(x => x.ferdig);
  const vis = T.aapne.has('ferdige'), kilde = D.kilde;
  return `<section>${modulhode('Saker og PR-er', ferdige.length ? `${ferdige.length} av ${D.saker.length} ferdig` : `${aa.length} åpne`)}
    ${kilde && kilde.navn ? `<p class="stille kildelinje">Leses fra ${esc(kilde.navn)}${kilde.sporring ? ` med spørringen «${esc(kilde.sporring)}»` : ''}. Nye saker opprettes der, så det finnes bare én liste.</p>` : ''}
    ${aa.length || ferdige.length ? `<div class="baner" style="--antall:${BANER.length}">
      <div class="banehode"><span></span><span></span>${BANER.map(b => `<span class="felt">${BANENAVN[b]}</span>`).join('')}<span class="gjor">Kopier kommando</span></div>
      <ul>${aa.map(rad).join('')}${vis ? ferdige.map(rad).join('') : ''}</ul></div>` : '<p class="stille">Ingen saker</p>'}
    ${ferdige.length ? `<p class="under">${k('vis', {id: 'ferdige'}, vis ? 'Skjul de ferdige' : `Vis ${ferdige.length} ferdige`, 'lenke')}</p>` : ''}</section>`;
}

// ---------- «Arbeidsganger»: de faste måtene arbeidet gjøres på ----------
function gangfane() {
  const rader = GANGER.map(g => {
    const aapen = T.aapne.has('gang-' + g.id), bruker = aapne().filter(x => x.gang === g.id).length;
    const om = [`${g.steg.length} steg`, bruker ? (bruker === 1 ? '1 åpen sak bruker den' : `${bruker} åpne saker bruker den`) : ''].filter(Boolean).join(' · ');
    return `<li class="gang"><div class="gangrad">
      ${k('vis', {id: 'gang-' + g.id}, `<b>${esc(g.navn)}</b><span>${esc(g.naar)} · ${om}</span>`, 'gangnavn', ` aria-expanded="${aapen}"`)}
      ${kopiknapp(g.kommando, 'knapp smaa', 'gang-' + g.id, '')}</div>
      ${aapen ? `<div class="detalj">${stegliste(g)}<p class="liten under">Claude leser stegene fra <code>skills/${esc(g.id)}/SKILL.md</code>. Lista her står i <code>side/ganger.js</code>.</p></div>` : ''}</li>`;
  }).join('');
  return `<section>${modulhode('Arbeidsganger', `${GANGER.length} er satt opp`)}
    <p class="stille">Faste måter å gjøre arbeidet på. Hver er en kommando i Claude Code, og Claude følger de samme stegene som står her.</p>
    <ul class="gangliste">${rader}</ul>
    <p class="liten under">Trenger dere en ny, eller andre steg? Åpne Claude Code i mappa der pakka ligger, og beskriv arbeidet med egne ord.</p></section>`;
}

// ---------- «Oppsett»: avvik først, så hvor ting kommer fra ----------
function oppsettfane() {
  const alle = sjekker(), feil = alle.filter(s => s.tilstand !== 'ok'), ok = alle.filter(s => s.tilstand === 'ok'), vis = T.aapne.has('sjekker');
  const li = s => `<li class="sjekk ${s.tilstand}"><span class="prikk"></span><div><b>${esc(s.navn)}</b><p>${rik(s.tekst)}</p></div></li>`;
  const kilde = D.kilde || {}, lev = D.leveres || {}, mangler = '<span class="liten">Ikke satt</span>';
  const rader = [
    ['Saker fra', kilde.navn ? esc(kilde.navn) + (kilde.sporring ? `, «${esc(kilde.sporring)}»` : '') : mangler],
    ['Leveres som', lev.hvor ? `PR i ${esc(lev.hvor)}${lev.mot ? ` mot <code>${esc(lev.mot)}</code>` : ''}`
      + ((lev.krav || []).length ? `<span class="liten">Krav på grenen: ${esc(lev.krav.join(', ').toLowerCase())}</span>` : '') : mangler],
    ['Kontroll', D.kontroll ? rik(D.kontroll) : mangler],
    ['Repo', D.repo ? esc(D.repo) : mangler],
    ['Hentet', (KILDE === 'eksempel' ? 'Eksempelet vises, for <code>data.js</code> finnes ikke ennå' : esc(D.hentet || 'Ukjent'))
      + `<span class="liten">Skriv <code>/saker</code> i Claude Code for å hente på nytt. Siden oppdaterer seg selv.</span>`],
    ['Tilpasse', 'Åpne Claude Code i mappa der pakka ligger, og si hva du vil endre<span class="liten"><code>CLAUDE.md</code> der forklarer oppbygningen og reglene for utseendet.</span>'],
  ];
  return `<section>${modulhode('Avvik', `${alle.filter(s => s.tilstand === 'avvik').length} av ${alle.length} sjekker`)}
    ${feil.length ? `<ul>${feil.map(li).join('')}</ul>` : '<p class="stille">Ingen avvik</p>'}
    ${vis ? `<ul>${ok.map(li).join('')}</ul>` : ''}
    ${ok.length ? `<p class="under">${k('vis', {id: 'sjekker'}, vis ? 'Skjul det som er i orden' : `Vis ${ok.length} som er i orden`, 'lenke')}</p>` : ''}</section>
    <section>${modulhode('Oppsett')}<dl class="oppsett">${rader.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></section>`;
}

// ---------- hele siden ----------
function faner() {
  const avv = sjekker().filter(s => s.tilstand === 'avvik').length;
  const inn = {naa: naafane, arbeid: arbeidfane, ganger: gangfane, oppsett: oppsettfane}[T.fane]();
  return `<nav class="underfaner" aria-label="Deler av siden">${FANER.map(([id, navn]) =>
    k('fane', {id}, navn + (id === 'oppsett' && avv ? ` · ${avv} avvik` : ''), 'underfane' + (T.fane === id ? ' paa' : ''), T.fane === id ? ' aria-current="page"' : '')).join('')}</nav>
    <div class="hoved${T.fane === 'oppsett' ? ' smal' : ''}">${inn}</div>`;
}
function feilside() {
  return `<header class="hode"><h1>Kan ikke vise sakene</h1><p class="om">Siden leste <code>data.js</code>, men innholdet stemmer ikke med formatet.</p></header>
    <div class="hoved feil"><ul>${FEIL.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
    <p class="hvorfor">Be Claude rette fila etter <code>skills/saker/dataformat.md</code>, eller skriv <code>/saker</code> på nytt. Siden prøver igjen av seg selv.</p>
    <p class="under"><a class="lenke" href="#eksempel">Vis eksempelet i stedet</a></p></div>`;
}
const fot = () => `<p class="fot">Siden leser <code>data.js</code>, som <code>/saker</code> skriver, og ser etter en ny utgave hvert ${HENT_HVERT}. sekund.
  Den sender ingenting noe sted. Knappene kopierer en kommando som du limer inn i Claude Code.</p>`;

function tegn(fokus) {
  if (fokus === undefined) fokus = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.f : null;
  const hosDeg = D && !FEIL.length ? aapne().filter(x => x.hos === 'du').length : 0;
  document.title = `${hosDeg ? `(${hosDeg}) ` : ''}${(D && D.navn) || 'Saksarbeid'}`;
  $('#tak').innerHTML = tak();
  $('#rom').innerHTML = FEIL.length ? feilside() : hode() + faner() + fot();
  $('#lapp').innerHTML = T.kopifeil ? `Nettleseren ga ikke tilgang til utklippstavla. Merk teksten og kopier den selv: <code>${esc(T.kopifeil)}</code> ${k('lukk', {}, 'Lukk', 'lenke')}` : '';
  $('#lapp').hidden = !T.kopifeil;
  flyttKula();
  const el = fokus ? document.querySelector(`[data-f="${CSS.escape(fokus)}"]`) : null;
  if (el) el.focus({preventScroll: true});
}

// ---------- adressen: #arbeid, #ganger og #oppsett åpner en fane. #eksempel viser eksempelet uansett ----------
function lesAdresse() {
  const deler = location.hash.slice(1).split(':');
  T.fane = (FANER.find(([id]) => deler.includes(id)) || FANER[0])[0];
  T.eksempel = deler.includes('eksempel');
}
const skrivAdresse = () => history.replaceState(null, '', '#' + [T.fane === 'naa' ? '' : T.fane, T.eksempel ? 'eksempel' : ''].filter(Boolean).join(':'));

// ---------- dataene: data.js hvis den finnes, ellers eksempelet ----------
// En fil åpnet rett fra disken kan ikke hente JSON, men den kan laste et skript. Derfor er dataene en .js-fil.
function les() {
  const ta = (data, fra) => {
    const tekst = fra + JSON.stringify(data === undefined ? null : data);
    if (tekst === sistLest) return;
    sistLest = tekst; KILDE = fra;
    FEIL = sjekkData(data);
    D = FEIL.length ? null : data;
    tegn();
  };
  if (T.eksempel) { ta(EKSEMPEL, 'eksempel'); return; }
  window.SAKSSIDE = undefined;
  const s = document.createElement('script');
  s.src = 'data.js?' + Date.now();
  s.onload = () => { s.remove(); ta(window.SAKSSIDE, 'fil'); };
  s.onerror = () => { s.remove(); ta(EKSEMPEL, 'eksempel'); };
  document.head.appendChild(s);
}

// ---------- klikk ----------
document.addEventListener('click', e => {
  const el = e.target.closest('[data-gjor]');
  if (!el) return;
  const d = el.dataset, bytt = id => (T.aapne.has(id) ? T.aapne.delete(id) : T.aapne.add(id));
  switch (d.gjor) {
    // d.f gir fokus tilbake til knappen som ble trykket, også i nettlesere som ikke gir knapper fokus ved klikk
    case 'fane': T.fane = d.id; skrivAdresse(); tegn(d.f); break;
    case 'rad': case 'vis': bytt(d.id); tegn(d.f); break;
    case 'naa':
      // vis saken øverst under «Nå», og flytt fokus dit så tastatur og skjermleser følger med
      T.naa = d.id; T.fane = 'naa'; skrivAdresse(); tegn(null); scrollTo(0, 0);
      if ($('.utsagn')) $('.utsagn').focus({preventScroll: true});
      break;
    case 'kopier': kopier(d.tekst, d.id); break;
    case 'lukk': T.kopifeil = null; tegn(null); break;
  }
});
addEventListener('hashchange', () => { lesAdresse(); sistLest = null; les(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) les(); });
setInterval(() => { if (!document.hidden) les(); }, HENT_HVERT * 1000);

lesAdresse();
les();
})();
