// Prepinani "panel" <-> "mapa" na telefonu.
// Na sirsim displeji je tlacitko skryte (viz CSS) a zobrazuji se obe casti vedle sebe.
const tlacitko = document.getElementById('prepnuti');

if (tlacitko) {
    const ikona = tlacitko.querySelector('i');

    tlacitko.addEventListener('click', () => {
        const mapa = document.body.classList.toggle('pohled-mapa');

        if (ikona) {
            ikona.classList.toggle('fa-map', !mapa);
            ikona.classList.toggle('fa-arrow-left', mapa);
        }

        const popis = mapa ? 'Zpět na panel' : 'Zobrazit mapu';
        tlacitko.title = popis;
        tlacitko.setAttribute('aria-label', popis);
    });
}
