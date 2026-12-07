/* Společná konfigurace Firebase a pomocné funkce pro přihlašování.
   Hesla řeší Firebase Authentication (hashuje je server), do databáze se neukládají. */

const firebaseConfig = {
  apiKey: "AIzaSyATPyU8b943bcxKU9Gr5DLZxxnTXHH78EM",
  authDomain: "mychairs.firebaseapp.com",
  databaseURL: "https://mychairs-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "mychairs",
  storageBucket: "mychairs.firebasestorage.app",
  messagingSenderId: "223523771158",
  appId: "1:223523771158:web:0c156deb8a479e887ab637",
  measurementId: "G-2RVWCZT08Y"
};

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

export const auth = firebase.auth();
export const db = firebase.database();

/* Účet "michal" v Authentication → Users se jmenuje michal@mychairs.local.
   Když do přihlášení napíšeš celý e-mail, použije se přesně tak, jak je. */
export const DOMENA_UCTU = 'mychairs.local';

/* kořen aplikace = složka, ve které leží tento soubor */
const koren = new URL('./', import.meta.url);

export function naEmail(uzivatel) {
    const v = String(uzivatel || '').trim();
    return v.includes('@') ? v : v.toLowerCase() + '@' + DOMENA_UCTU;
}

export function pockejNaAuth() {
    return new Promise((resolve) => {
        const zrusit = auth.onAuthStateChanged((user) => {
            zrusit();
            resolve(user || null);
        });
    });
}

export async function roleUzivatele(uid) {
    try {
        const snap = await db.ref('roles/' + uid).once('value');
        return snap.val();
    } catch (err) {
        console.error('Roli se nepodařilo načíst (chybí pravidla pro roles?):', err);
        return null;
    }
}

/* Vrátí přihlášeného uživatele, nebo přesměruje na login a vrátí null. */
export async function vyzadujPrihlaseni() {
    const user = await pockejNaAuth();
    if (!user) {
        window.location.replace(koren.href);
        return null;
    }
    return user;
}

/* Totéž, ale navíc vyžaduje roli z uzlu "roles/<uid>" (např. "admin"). */
export async function vyzadujRoli(role) {
    const user = await vyzadujPrihlaseni();
    if (!user) return null;

    const moje = await roleUzivatele(user.uid);
    if (moje !== role) {
        console.warn('Chybí role "' + role + '" v roles/' + user.uid);
        window.location.replace(new URL('spectator/', koren).href);
        return null;
    }
    return user;
}
