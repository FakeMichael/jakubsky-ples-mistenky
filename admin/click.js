import {
    zoom, resizeSVG, doubleclick, bylTah,
    vyber, vyberPodleSedadla, zrusitSkupinu, zrusitSedadlo,
    upravJmeno, nastavHledani, exportCSV
} from './script.js';

/* Toolbar */
document.querySelectorAll('.kontrol').forEach(kontrol => {
    kontrol.addEventListener('click', function () {
        if (kontrol.classList.contains('Pkon')) zoom(5);
        if (kontrol.classList.contains('Mkon')) zoom(-5);
        if (kontrol.classList.contains('Rkon')) resizeSVG();
        if (kontrol.classList.contains('Ekon')) exportCSV();
    });
});

/* Plán: klik na sedadlo vybere rezervaci, dvojklik zoom */
const plan = document.getElementById('rozlozeni-mistnosti');

plan.addEventListener('click', (e) => {
    if (bylTah()) return;
    const sedadlo = e.target.closest('#Plocha > g');
    if (sedadlo) vyberPodleSedadla(sedadlo.id);
});

plan.addEventListener('dblclick', doubleclick);

/* Seznam rezervací (delegace událostí) */
document.getElementById('seznam').addEventListener('click', (e) => {
    const karta = e.target.closest('.karta');
    if (!karta) return;
    const klic = karta.dataset.klic;
    const tlacitko = e.target.closest('[data-akce]');

    if (!tlacitko) {
        vyber(klic, false);
        return;
    }

    switch (tlacitko.dataset.akce) {
        case 'edit':           upravJmeno(klic); break;
        case 'zrusit-vse':     zrusitSkupinu(klic); break;
        case 'zrusit-sedadlo': zrusitSedadlo(tlacitko.dataset.seat); break;
    }
});

/* Hledání */
document.getElementById('hledat').addEventListener('input', (e) => nastavHledani(e.target.value));
