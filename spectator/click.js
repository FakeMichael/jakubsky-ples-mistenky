import {zoom , toggleFullscreen , resizeSVG , reset , sumbit , klikS , blockReset , oznacSeat , removeOznac , doubleclick , handleTripleClick} from './script.js';

let selectedB = 0;
const allzidle = document.querySelectorAll('.zidle-svg');
let kont = document.querySelectorAll('.kontrol');
const jedna = document.getElementById('jedna');
const roz = document.querySelector('.plan-svg');
const adm = document.querySelector('.admin');

allzidle.forEach(zidle => {
    zidle.addEventListener('click' , function() {
        klikS(zidle);
    });
});

kont.forEach(kontrol => {
    kontrol.addEventListener('click' , function() {
        if (kontrol.classList.contains('Pkon')) {
            zoom(5, false);
        };

        if (kontrol.classList.contains('Mkon')) {
            zoom(-5, false);
        };

        if (kontrol.classList.contains('Fkon')) {
            toggleFullscreen();
        };

        if (kontrol.classList.contains('Rkon')) {
            resizeSVG();
        };

        if (kontrol.classList.contains('xmark')) {
            reset();
        };

        if (kontrol.classList.contains('check')) {
            sumbit();
        };
    });
});

roz.addEventListener('dblclick', function() {
  doubleclick();
});

jedna.addEventListener('click', function(event) {
    const noButton = event.target.closest('.ne');
    const blokButton = event.target.closest('.zidleblok');
    
    if (noButton) {
        blockReset(noButton);
        removeOznac(noButton, null);
        
    }

    if (blokButton) {
        oznacSeat(blokButton);
    }
});


adm.addEventListener('click' , function() {
    handleTripleClick();
});