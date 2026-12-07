// Přístup do adminu: přihlášený uživatel s rolí "admin" v uzlu roles/<uid>.
// Token v URL ani sessionStorage se už nepoužívá.
import { vyzadujRoli } from '../auth.js';

vyzadujRoli('admin').catch((err) => console.error('Kontrola přístupu selhala:', err));
