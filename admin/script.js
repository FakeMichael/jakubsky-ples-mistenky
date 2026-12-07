import { addplan } from "../addplan.js";
import { db, vyzadujRoli } from "../auth.js";

addplan();


/* ---------- Stav ---------- */
const CENA = 400;          // Kč za lístek (stejně jako ve spectatoru)
let rezervace = {};        // obsah větve "seats"
let vybrana = null;        // klíč vybrané skupiny (jméno|přijal)
let hledani = '';

const roz = document.querySelector('.rozlozeni-mistnosti');
const svg = document.querySelector('.plan-svg');
const seznam = document.getElementById('seznam');

/* ---------- Zoom + posun plánu ---------- */
let zoomed = 0;
const maxZ = 30;   // maximum zoomu (meritko = 1 + zoomed/10 => az 4x)
let translateX = 0, translateY = 0;
let isDown = false, startX = 0, startY = 0, tazeno = false;

function aktualizujTransformaci() {
    const meritko = 1 + (zoomed / 10);
    // menime sirku i vysku stejne, aby se kresba opravdu zvetsila
    // (pri meritku 1 je vysledek stejny jako driv: presne do okna)
    svg.style.transform = `translate(${translateX}px, ${translateY}px)`;
    svg.style.width = `calc(${meritko} * 100%)`;
    svg.style.height = `calc(${meritko} * 100%)`;
}

function zoom(hodnota) {
    zoomed = Math.max(0, Math.min(maxZ, zoomed + hodnota));
    aktualizujTransformaci();
}

function resizeSVG() {
    zoomed = 0;
    translateX = 0;
    translateY = 0;
    aktualizujTransformaci();
}

function doubleclick() {
    if (zoomed === 0) zoom(22); else resizeSVG();
}

function getPos(e) {
    const p = (e.touches && e.touches.length > 0) ? e.touches[0] : e;
    return { x: p.clientX, y: p.clientY };
}

function startDragging(e) {
    isDown = true;
    tazeno = false;
    roz.style.cursor = 'grabbing';
    const pos = getPos(e);
    startX = pos.x - translateX;
    startY = pos.y - translateY;
}

function stopDragging() {
    isDown = false;
    roz.style.cursor = 'grab';
}

function moveDragging(e) {
    if (!isDown) return;
    if (e.type === 'touchmove') e.preventDefault();
    const pos = getPos(e);
    const nx = pos.x - startX;
    const ny = pos.y - startY;
    if (Math.abs(nx - translateX) + Math.abs(ny - translateY) > 3) tazeno = true;
    translateX = nx;
    translateY = ny;
    aktualizujTransformaci();
}

// po tažení plánem se nemá "kliknout" na sedadlo
function bylTah() {
    const t = tazeno;
    tazeno = false;
    return t;
}

roz.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoom(e.deltaY > 0 ? -2 : 2);
}, { passive: false });

roz.addEventListener('mousedown', startDragging);
window.addEventListener('mouseup', stopDragging);
window.addEventListener('mousemove', moveDragging);
roz.addEventListener('touchstart', startDragging, { passive: false });
window.addEventListener('touchend', stopDragging);
window.addEventListener('touchmove', moveDragging, { passive: false });

/* ---------- Data: skupiny rezervací ---------- */
const cmpSeat = (a, b) => parseInt(a.slice(1), 10) - parseInt(b.slice(1), 10);

function jeObsazene(s) {
    return !!s && s.free === false;
}

function skupiny() {
    const mapa = new Map();
    Object.entries(rezervace).forEach(([id, s]) => {
        if (!jeObsazene(s)) return;
        const jmeno = (s.Name || '').trim();
        const prijal = (s.By || '').trim();
        const klic = jmeno.toLowerCase() + '|' + prijal.toLowerCase();
        if (!mapa.has(klic)) {
            mapa.set(klic, { klic, name: jmeno || '(bez jména)', by: prijal, date: s.Date || '', seats: [] });
        }
        mapa.get(klic).seats.push(id);
    });
    mapa.forEach(g => g.seats.sort(cmpSeat));
    return [...mapa.values()].sort((a, b) => a.name.localeCompare(b.name, 'cs'));
}

const najdiSkupinu = (klic) => skupiny().find(g => g.klic === klic);

/* ---------- Vykreslení ---------- */
function vsechnaSedadla() {
    return document.querySelectorAll('#Plocha > g');
}

function vykresliPlan() {
    const sk = vybrana ? najdiSkupinu(vybrana) : null;
    vsechnaSedadla().forEach(g => {
        const off = jeObsazene(rezervace[g.id]);
        g.classList.toggle('zidle-svg', !off);
        g.classList.toggle('zidle-svgoff', off);
        g.classList.toggle('obrys', !!(sk && sk.seats.includes(g.id)));
    });
}

function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;   // textContent => žádné XSS z jmen
    return e;
}

function ikonaTlacitko(ikona, akce, titulek, cls) {
    const b = el('button', 'ikonka ' + (cls || ''));
    b.type = 'button';
    b.dataset.akce = akce;
    b.title = titulek;
    const i = el('i', ikona);
    b.appendChild(i);
    return b;
}

function karta(g) {
    const k = el('div', 'karta' + (g.klic === vybrana ? ' vybrana' : ''));
    k.dataset.klic = g.klic;

    const hlava = el('div', 'karta-hlava');
    hlava.appendChild(el('strong', 'karta-jmeno', g.name));
    const akce = el('div', 'karta-akce');
    akce.appendChild(ikonaTlacitko('fa-solid fa-pen', 'edit', 'Upravit jméno'));
    akce.appendChild(ikonaTlacitko('fa-solid fa-trash', 'zrusit-vse', 'Zrušit celou rezervaci', 'nebezpecne'));
    hlava.appendChild(akce);
    k.appendChild(hlava);

    const meta = [];
    if (g.by) meta.push('Přijal(a): ' + g.by);
    if (g.date) meta.push(g.date);
    if (meta.length) k.appendChild(el('div', 'karta-meta', meta.join(' · ')));

    const chips = el('div', 'chips');
    g.seats.forEach(id => {
        const c = el('span', 'chip');
        c.appendChild(el('span', null, id));
        const x = el('button', 'chip-x');
        x.type = 'button';
        x.dataset.akce = 'zrusit-sedadlo';
        x.dataset.seat = id;
        x.title = 'Uvolnit sedadlo ' + id;
        x.appendChild(el('i', 'fa-solid fa-xmark'));
        c.appendChild(x);
        chips.appendChild(c);
    });
    k.appendChild(chips);

    k.appendChild(el('div', 'karta-cena',
        `${g.seats.length}× ${CENA} Kč = ${g.seats.length * CENA} Kč`));
    return k;
}

function vykresliSeznam() {
    const q = hledani.trim().toLowerCase();
    const vse = skupiny();
    const sk = q
        ? vse.filter(g => `${g.name} ${g.by} ${g.seats.join(' ')}`.toLowerCase().includes(q))
        : vse;

    seznam.replaceChildren();
    if (!sk.length) {
        seznam.appendChild(el('div', 'prazdno',
            vse.length ? 'Nic nenalezeno.' : 'Zatím žádné rezervace.'));
        return;
    }
    sk.forEach(g => seznam.appendChild(karta(g)));
}

function vykresliStatistiky() {
    const celkem = vsechnaSedadla().length;
    const obs = Object.values(rezervace).filter(jeObsazene).length;
    document.getElementById('s-obsazeno').textContent = obs;
    document.getElementById('s-volno').textContent = Math.max(0, celkem - obs);
    document.getElementById('s-trzba').textContent = obs * CENA;
}

function obnov() {
    if (vybrana && !najdiSkupinu(vybrana)) vybrana = null;
    vykresliPlan();
    vykresliSeznam();
    vykresliStatistiky();
}

/* ---------- Akce ---------- */
function vyber(klic, posunout) {
    vybrana = (vybrana === klic) ? null : klic;
    vykresliPlan();
    vykresliSeznam();
    if (vybrana && posunout) {
        const k = [...seznam.children].find(c => c.dataset.klic === vybrana);
        if (k) k.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
}

function vyberPodleSedadla(id) {
    const g = skupiny().find(s => s.seats.includes(id));
    if (g) vyber(g.klic, true);
}

function uvolni(ids, otazka) {
    if (!ids.length || !confirm(otazka)) return;
    const zmeny = {};
    ids.forEach(id => { zmeny[id] = null; });     // null = smazání větve
    db.ref('seats').update(zmeny).catch(zobrazChybu);
}

function zrusitSkupinu(klic) {
    const g = najdiSkupinu(klic);
    if (!g) return;
    uvolni(g.seats, `Zrušit celou rezervaci „${g.name}“ (${g.seats.length}× sedadlo: ${g.seats.join(', ')})?`);
}

function zrusitSedadlo(id) {
    const s = rezervace[id];
    uvolni([id], `Uvolnit sedadlo ${id}${s && s.Name ? ' (' + s.Name + ')' : ''}?`);
}

function upravJmeno(klic) {
    const g = najdiSkupinu(klic);
    if (!g) return;
    const nove = prompt('Nové jméno:', g.name === '(bez jména)' ? '' : g.name);
    if (nove === null || nove.trim() === '') return;
    const zmeny = {};
    g.seats.forEach(id => { zmeny[id + '/Name'] = nove.trim(); });
    vybrana = null;
    db.ref('seats').update(zmeny).catch(zobrazChybu);
}

function nastavHledani(text) {
    hledani = text;
    vykresliSeznam();
}

function csvBunka(v) {
    let s = String(v ?? '');
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;      // ochrana proti CSV/Excel injection
    return '"' + s.replace(/"/g, '""') + '"';
}

function exportCSV() {
    const radky = [['Sedadlo', 'Jméno', 'Přijal(a)', 'Datum', 'Cena (Kč)']];
    Object.keys(rezervace).filter(id => jeObsazene(rezervace[id])).sort(cmpSeat).forEach(id => {
        const s = rezervace[id];
        radky.push([id, s.Name, s.By, s.Date, CENA]);
    });
    const csv = '\uFEFF' + radky.map(r => r.map(csvBunka).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rezervace.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

function zobrazChybu(err) {
    console.error(err);
    const box = document.getElementById('chyba');
    box.hidden = false;
    box.textContent = 'Chyba databáze: ' + (err && err.message ? err.message : err);
}

/* ---------- Start ---------- */
async function init() {
    resizeSVG();

    const user = await vyzadujRoli('admin');
    if (!user) return;   // nepřihlášeného nebo ne-admina přesměruje token.js

    db.ref('seats').on('value', (snapshot) => {
        rezervace = snapshot.val() || {};
        document.getElementById('chyba').hidden = true;
        obnov();
    }, zobrazChybu);
}

export {
    zoom, resizeSVG, doubleclick, bylTah,
    vyber, vyberPodleSedadla, zrusitSkupinu, zrusitSedadlo,
    upravJmeno, nastavHledani, exportCSV
};

init();
