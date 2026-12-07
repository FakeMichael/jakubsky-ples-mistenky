// JavaScript
import { db, vyzadujPrihlaseni } from "../auth.js";
import { addplan } from "../addplan.js";

addplan();

let Freesedadla;
let nselected = 0;
let zoomed = 0;
let maxZ = 30;   // maximum zoomu (meritko = 1 + zoomed/10 => az 4x)
let lastblok = false;

// Proměnné pro dragging
let isDown = false;
let startX, startY;
let translateX = 0; 
let translateY = 0; 

const oblast = document.querySelector('.dva');
const roz = document.querySelector('.rozlozeni-mistnosti');
const svg = document.querySelector('.plan-svg');
const nadFull = document.querySelector('.nadFull');
const blokList = document.getElementById('zidlelist');


function aktualizujTransformaci() {
    let meritko = 1 + (zoomed / 10); 
    // menime sirku i vysku stejne, aby se kresba opravdu zvetsila
    // (pri meritku 1 je vysledek stejny jako driv: presne do okna)
    svg.style.transform = `translate(${translateX}px, ${translateY}px)`;
    svg.style.width = `calc(${meritko} *100%)`;
    svg.style.height = `calc(${meritko} *100%)`;
}


function zoom(hodnota , event) {
    zoomed += hodnota;
    if (zoomed >= maxZ) zoomed = maxZ;
    if (zoomed <= 0) zoomed = 0;

    let meritko = 1 + (zoomed / 20);
   
    aktualizujTransformaci();
}

function resizeSVG() {
    zoomed = 0;
    zoom(0);
    translateX = 0;
    translateY = 0;
    
    aktualizujTransformaci();
}

function doubleclick() {
    let planek = document.querySelector('.plan-svg');
    const rodic = planek.parentElement;

    if (zoomed === 0) {
        zoom(22, null);
    } else {
        resizeSVG();
    }
}


roz.addEventListener('wheel', (e) => {
    e.preventDefault();
    const smer = e.deltaY > 0 ? -2 : 2;
    zoom(smer, null);
}, { passive: false });


function getPos(e) {
    if (e.touches && e.touches.length > 0) {
        return { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
    return { x: e.clientX, y: e.clientY };
}

// START (mousedown / touchstart)
function startDragging(e) {
    isDown = true;
    if(roz) roz.style.cursor = 'grabbing';
    
    const pos = getPos(e);

    startX = pos.x - translateX;
    startY = pos.y - translateY;
}

// KONEC (mouseup / touchend)
function stopDragging() {
    isDown = false;
    if(roz) roz.style.cursor = 'grab';
}


// POHYB (mousemove / touchmove)
function moveDragging(e) {
    if (!isDown) return;
    
    // Zabrání scrollování stránky při posouvání plánu
    if (e.type === 'touchmove') e.preventDefault();

    const pos = getPos(e);

    translateY = pos.y - startY;
    translateX = pos.x - startX;

    aktualizujTransformaci();
}

// pro MYŠ
roz.addEventListener('mousedown', startDragging);
window.addEventListener('mouseup', stopDragging);
window.addEventListener('mousemove', moveDragging);

// pro DOTYK
roz.addEventListener('touchstart', startDragging, { passive: false });
window.addEventListener('touchend', stopDragging);
window.addEventListener('touchmove', moveDragging, { passive: false });

function nic() {
    const check = document.getElementById("check");
    const xmark = document.getElementById("xmark");
    const vybrane = document.getElementById("vybrane");
    const pocet = document.getElementById("pocet");
    const seznam = document.getElementById('zidlelist');

    if(check) check.classList.remove("on");
    if(xmark) xmark.classList.remove("on");
    if(vybrane) vybrane.classList.remove("on");
    if(pocet) pocet.innerHTML = 0;
    if(seznam) seznam.remove();
    nselected = 0;
}

function klikS(sedadlo) {
    const check = document.getElementById("check");
    const xmark = document.getElementById("xmark");
    const vybrane = document.getElementById("vybrane");
    const pocet = document.getElementById("pocet");

    if (sedadlo.classList.contains("zidle-svg")) {
        sedadlo.classList.toggle("on");
    } else {
        return;
    }
    if (sedadlo.classList.contains('on')) {
        AddBlock(sedadlo);
    } else {
        
        removeBlock(sedadlo.id);
        removeOznac(null, sedadlo);
    }
    nselected = document.querySelectorAll(".zidle-svg.on").length;

    if (nselected > 0) {
        if(check) check.classList.add("on");
        if(xmark) xmark.classList.add("on");
        if(vybrane) vybrane.classList.add("on");
        if(pocet) pocet.innerHTML = nselected;
    } else {
        nic();
    }
}

function AddBlock(sedadlo) {
    let seznam = document.getElementById('zidlelist');
    const d = document.createElement("div");

    if (seznam) {
        
    } else {
        addBlocklist();
        seznam = document.getElementById('zidlelist');
    } 

    d.classList.add("nadblok");
    d.id = "listek-" + sedadlo.id;
    
    d.innerHTML = `
        <div id="b${sedadlo.id}" class="zidleblok kontrol2">
            <div class="onezidle inblok"><svg width="20" height="20"><circle cx="10" cy="10" r="8" fill="rgba(238, 204, 0, 1)" /></svg></div>
            <div class="overflow-hidden inblok"><span>cena: 400Kč</span></div>
        </div>
        <div id="l${sedadlo.id}" class="ne inblok kontrol2"><i class="fa-solid fa-xmark redcircle"></i></div>
    `;
    
    
    
    seznam.appendChild(d);
}

function addBlocklist () {
    const jedna = document.getElementById('jedna');
    const l = document.createElement("div");

    l.id = 'zidlelist';

    jedna.appendChild(l);
}

function removeBlock(sedadloid) {
    let blokid = document.getElementById('listek-' + sedadloid)
    blokid.remove()
}

function blockReset(no) {
    let noid = no.id;
    let theseatId = noid.slice(1);
    let tenseat = document.getElementById(theseatId);
    
    if (tenseat) {
        tenseat.classList.remove('on');
        removeBlock(theseatId);

        nselected = document.querySelectorAll(".zidle-svg.on").length;
        const pocet = document.getElementById("pocet");
        if (pocet) pocet.innerHTML = nselected;
        
        if (nselected === 0) {
            nic();
        }
    }
}

function oznacSeat(blok) {
    document.querySelectorAll('.zidleblok').forEach(b => b.classList.remove('obrys'));
    
    document.querySelectorAll('.zidle-svg').forEach(s => s.classList.remove('obrys'));

    let blokid = blok.id; 
    let toseat = blokid.slice(1); 
    let znacseat = document.getElementById(toseat);

    if (znacseat) {
        if (lastblok) {
            if (lastblok !== blok) {
                znacseat.classList.add('obrys');
                blok.classList.add('obrys');
                lastblok = blok;
            } else {
                lastblok = false;
            }
        } else {
            znacseat.classList.add('obrys');
            blok.classList.add('obrys');
            lastblok = blok;
        }
    }

}

function removeOznac(blok, sedadelko) {
    if (blok) {
        let blokid = blok.id;
        let toseat = blokid.slice(1);
        let znacseat = document.getElementById(toseat);
        znacseat.classList.remove('obrys');
    }

    if (sedadelko) {
        sedadelko.classList.remove('obrys');
    }
}


function reset() {
    let sedadla = document.querySelectorAll(".zidle-svg.on");


    sedadla.forEach((sedadlo) => {
        sedadlo.classList.remove("on");
        removeBlock(sedadlo.id);
        removeOznac(null, sedadlo);
    });
    clearPole();
    nic();
}

function sumbit() {
    let sedadla = document.querySelectorAll(".zidle-svg.on");
    let nameINP = document.getElementById("nameIN");
    let byINP = document.getElementById("byIN");
    
    if (nameINP.value.length > 0 && byINP.value.length > 0) {
        sedadla.forEach((sedadlo) => {
            sedadlo.classList.remove("on");
            sedadlo.classList.remove("zidle-svg");
            sedadlo.classList.add("zidle-svgoff");
            rezervovat(sedadlo.id);
            removeBlock(sedadlo.id);
        });
        kolikListku();
        nic();
    }
}

function toggleFullscreen() {
    let elem = document.documentElement;
    let ikona = document.getElementById("full");
    if (!document.fullscreenElement) {
        elem.requestFullscreen().then(() => {
            zoom(0);
            ikona.classList.replace("fa-expand", "fa-compress");
            elem.classList.toggle('body-back');
        }).catch(err => console.log(err));
    } else {
        document.exitFullscreen().then(() => {
            zoom(0)
            ikona.classList.replace("fa-compress", "fa-expand");
            elem.classList.toggle('body-back');
        });
    }
}








function clearPole() {
    document.getElementById("nameIN").value = "";
    document.getElementById("byIN").value = "";
}

function rezervovat(idSedadla) {
    let nameText = document.getElementById("nameIN").value;
    let byText = document.getElementById("byIN").value;
    db.ref('seats/' + idSedadla).set({
        ID: idSedadla, 
        free: false,
        Date: new Date().toLocaleDateString(),                
        Name: nameText,
        By: byText
    }).then(() => clearPole()).catch((err) => {
        alert('Rezervaci se nepodařilo uložit: ' + err.message);
        console.error(err);
    });
}

function kolikListku() {
    let zbyva = document.getElementById('zbyva');
    Freesedadla = document.querySelectorAll('.zidle-svg').length; 
    zbyva.innerHTML = Freesedadla;
}

let clickCount = 0;
let clickTimer;

function handleTripleClick(element) {
    clickCount++;

    if (clickCount === 1) {
        clickTimer = setTimeout(() => {
            clickCount = 0; 
        }, 400); 
    } 

    if (clickCount === 3) {
        clearTimeout(clickTimer); 
        clickCount = 0;           

        
        window.location.href = "../admin/";
        console.log('aghoj')
    }
}

async function init() {
    resizeSVG();

    const user = await vyzadujPrihlaseni();
    if (!user) return;   // nepřihlášeného přesměruje token.js na login

    db.ref('seats').on('value', (snapshot) => {
        const vsechnaSedadla = snapshot.val() || {};
        document.querySelectorAll('#Plocha > g').forEach((sedadlo) => {
            const obsazene = vsechnaSedadla[sedadlo.id] && vsechnaSedadla[sedadlo.id].free === false;
            if (obsazene) {
                // sedadlo mezitím někdo zarezervoval - odeber ho z mého výběru
                if (sedadlo.classList.contains("on")) {
                    const blok = document.getElementById("listek-" + sedadlo.id);
                    if (blok) blok.remove();
                    sedadlo.classList.remove("on");
                    nselected = document.querySelectorAll(".zidle-svg.on").length;
                    if (nselected === 0) nic();
                    else document.getElementById("pocet").innerHTML = nselected;
                }
                sedadlo.classList.remove("zidle-svg");
                sedadlo.classList.add("zidle-svgoff");
            } else if (sedadlo.classList.contains("zidle-svgoff")) {
                // rezervace byla zrušena v adminu - sedadlo je zase volné
                sedadlo.classList.remove("zidle-svgoff");
                sedadlo.classList.add("zidle-svg");
            }
        });
        kolikListku();
    });
}

// Exporty pro modul
export { zoom, toggleFullscreen, resizeSVG, reset, sumbit, klikS , blockReset , oznacSeat , removeOznac , doubleclick , handleTripleClick};

init();