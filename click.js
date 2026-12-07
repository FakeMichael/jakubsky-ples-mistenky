import * as fc from './script.js';


let button = document.querySelectorAll('.but');
const prvek = document.querySelector('.check');

button.forEach(but => {
    but.addEventListener('click' , function() {
        if (but.classList.contains('xmark')) {
          fc.reset();  
        }

        if (but.classList.contains('check')) {
            fc.sumbit();
        }

        if (but.classList.contains('ocicko')) {
            fc.uka();
        }
    });
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.repeat) {
        event.preventDefault(); // Přidat toto!
        prvek.classList.add('isactive');
        fc.sumbit();
    }
});