// Přístup do rezervací: stačí být přihlášený (Firebase Authentication).
// Token v URL se už nepoužívá.
import { vyzadujPrihlaseni } from '../auth.js';

vyzadujPrihlaseni().catch((err) => console.error('Kontrola přístupu selhala:', err));
