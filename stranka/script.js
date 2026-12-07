import { auth, naEmail } from './auth.js';

let pole = document.querySelectorAll('.pole2');
let loginMessage = document.getElementById('login-message');
let check = document.getElementById('check');
let xmark = document.getElementById('xmark');

pole.forEach(element => {
    element.addEventListener('input', function() {
    if (element.value.length > 0) {
        check.classList.add('on');
        xmark.classList.add('on');
    } else {
        nic('');
    }
});
});

let oko = document.getElementById('oko');

export function uka() {
    if (oko.classList.contains('fa-eye')) {
        oko.classList.remove('fa-eye');
        oko.classList.add('fa-eye-slash');
        document.getElementById('P').setAttribute('type', 'text');
    } else {
        oko.classList.remove('fa-eye-slash');
        oko.classList.add('fa-eye');
        document.getElementById('P').setAttribute('type', 'password');
    }
}

export function reset() {
    nic('');
}

function nic(textv) {
    pole.forEach(element => {
        element.value = '';
    });
    loginMessage.innerHTML = textv;
    check.classList.remove('on');
    xmark.classList.remove('on');
}

const CHYBY = {
    'auth/invalid-email': 'Neplatný e-mail.',
    'auth/invalid-login-credentials': 'Špatné jméno nebo heslo.',
    'auth/wrong-password': 'Špatné jméno nebo heslo.',
    'auth/user-not-found': 'Špatné jméno nebo heslo.',
    'auth/user-disabled': 'Účet je zablokovaný.',
    'auth/too-many-requests': 'Příliš mnoho pokusů, zkus to za chvíli.',
    'auth/operation-not-allowed': 'V Firebase není zapnuté přihlašování e-mailem a heslem.',
    'auth/configuration-not-found': 'Chybí nastavení Firebase Authentication (zapni Email/Password).',
    'auth/network-request-failed': 'Chyba sítě, zkontroluj připojení.'
};

export function sumbit() {
    const uzivatel = document.getElementById('N').value.trim();
    const heslo = document.getElementById('P').value;

    if (!uzivatel || !heslo) {
        nic('<strong>Zadej jméno i heslo.</strong>');
        return;
    }
    if (heslo.length < 6) {
        nic('<strong>Heslo musí mít aspoň 6 znaků.</strong>');
        return;
    }

    loginMessage.innerHTML = '<strong>Přihlašuji…</strong>';

    auth.signInWithEmailAndPassword(naEmail(uzivatel), heslo)
        .then(() => {
            window.location.href = './spectator/';
        })
        .catch((err) => {
            console.error('Přihlášení se nezdařilo:', err);
            nic('<strong>' + (CHYBY[err.code] || 'Přihlášení se nezdařilo.') + '</strong>');
        });
}
