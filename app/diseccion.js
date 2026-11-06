// Disección: todo lo que se mueve depende de la posición del scroll, nada se reproduce solo.
// Cada escena con data-scrub recibe su progreso en --p (0 a 1):
//   pegado → de que la escena toca el borde superior a que se suelta (escenas sticky)
//   paso   → de que asoma por abajo a que sale por arriba (escenas que pasan)
// Las láminas con data-enfoque reciben --d: 0 a la altura del centro de la pantalla, 1 lejos de él.
// Sólo cuenta la altura (en una fila, las de los lados se aclaran a la vez que la del medio), salvo en
// la pista horizontal de «La carne», donde cuenta la distancia en horizontal.

const raiz = document.documentElement;
const mueve = raiz.classList.contains('scrub');
const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

const escenas = $$('[data-scrub]').map(el => ({ el, tipo: el.dataset.scrub, fx: el.dataset.fx || el.id, top: 0, alto: 0, p: -1 }));
const actos = $$('section[data-acto]');
const enfoques = $$('[data-enfoque]');
const enPista = new Set(enfoques.filter(el => el.closest('[data-pista]')));
const hud = {
    num: $('[data-acto-num]'), nombre: $('[data-acto-nombre]'), cm: $('[data-cm]'),
    pulso: $('[data-pulso]'), temp: $('[data-temp]'), pm: $('[data-pm]'),
};

let vh = innerHeight, vw = innerWidth, docAlto = 1, actoActual = null;
const pista = { el: $('[data-pista]'), ancho: 0 };

function medir() {
    vh = innerHeight; vw = innerWidth;
    for (const e of escenas) {
        const r = e.el.getBoundingClientRect();
        e.top = r.top + scrollY;
        e.alto = e.el.offsetHeight;
    }
    docAlto = Math.max(1, raiz.scrollHeight - vh);
    if (pista.el) pista.ancho = pista.el.scrollWidth;
    for (const a of actos) a._top = a.getBoundingClientRect().top + scrollY;
}

function progreso(e, y) {
    if (e.tipo === 'pegado') return limitar((y - e.top) / Math.max(1, e.alto - vh));
    return limitar((y + vh - e.top) / (e.alto + vh));
}

/* ── Efectos de cada escena ─────────────────────────────────────── */

const capas = $$('[data-capas] .capa');
const capasLista = $$('.capas-lista li');
const bisturi = $('[data-capas]');
function piel(p) {
    // cuatro cortes repartidos entre el 6 % y el 94 % del recorrido
    const tramo = 0.22, inicio = 0.06;
    let activa = 0, corte = 0, cortando = 0;
    capas.forEach((c, i) => {
        if (i === 0) return;
        const r = limitar((p - inicio - (i - 1) * tramo) / (tramo * 0.82));
        c.style.setProperty('--r', r.toFixed(4));
        if (r > 0) activa = i;
        if (r > 0 && r < 1) { corte = r; cortando = 1; }
    });
    if (bisturi) {
        bisturi.style.setProperty('--corte', corte.toFixed(4));
        bisturi.style.setProperty('--corte-on', cortando);
    }
    capasLista.forEach((li, i) => li.classList.toggle('on', i <= activa));
}

function carne(p) {
    if (!pista.el) return;
    // la pista espera un poco al principio y al final para que se lean la entrada y la última lámina
    const recorrido = Math.max(0, pista.ancho - vw);
    const t = limitar((p - 0.08) / 0.84);
    pista.el.style.setProperty('--x', `${(-t * recorrido).toFixed(1)}px`);
}

const pesos = $$('.pesos li');
function zoom(p) { pesos.forEach(li => li.classList.toggle('on', p >= +li.dataset.desde)); }

const heridos = $$('[data-herido]');
const gotas = [];
function crearGotas() {
    const caja = $('[data-gotas]');
    if (!caja) return;
    // Siempre las mismas gotas: una semilla fija en vez de Math.random
    let s = 1793;
    const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const n = vw < 700 ? 9 : 16;
    for (let i = 0; i < n; i++) {
        const g = document.createElement('span');
        g.className = 'gota';
        g.style.left = `${(i + 0.2 + azar() * 0.6) * (100 / n)}%`;
        g.style.setProperty('--w', `${(3 + azar() * 9).toFixed(1)}px`);
        g.style.setProperty('--largo', `${(22 + azar() * 70).toFixed(0)}vh`);
        caja.append(g);
        gotas.push({ g, retraso: azar() * 0.45, ritmo: 0.8 + azar() * 1.6 });
    }
}
function herir(p) {
    const n = heridos.length;
    heridos.forEach((h, i) => {
        // cada hombre herido ocupa un tercio; se funden en los bordes
        const centro = (i + 0.5) / n;
        const o = limitar(1.6 - Math.abs(p - centro) * n * 1.9);
        h.style.setProperty('--o', o.toFixed(3));
    });
    for (const { g, retraso, ritmo } of gotas) {
        g.style.setProperty('--s', limitar((p - retraso) * ritmo * 1.6).toFixed(4));
    }
}

const lenguas = $('[data-lenguas]');
const fase = $('[data-fase]');
const romanos = ['I', 'II', 'III', 'IV'];
function lenguasFx(p) {
    if (!lenguas) return;
    // la lámina tiene cuatro filas: se destapa de fila en fila
    const filas = limitar(Math.ceil((p - 0.04) * 4.4), 0, 4);
    lenguas.style.setProperty('--rev', (filas / 4).toFixed(2));
    if (fase) fase.textContent = romanos[Math.max(0, filas - 1)];
}

const linterna = $('[data-linterna]');
let luzManual = false;
function linternaFx(p) {
    if (!linterna || luzManual) return;
    // sin ratón la luz recorre el pasillo sola, siguiendo el scroll
    const x = 50 + Math.sin(p * Math.PI * 2.2) * 28;
    const y = 30 + p * 40;
    linterna.style.setProperty('--lx', `${x.toFixed(1)}%`);
    linterna.style.setProperty('--ly', `${y.toFixed(1)}%`);
}
if (linterna && mueve) {
    const mover = ev => {
        const r = linterna.getBoundingClientRect();
        luzManual = true;
        linterna.style.setProperty('--lx', `${ev.clientX - r.left}px`);
        linterna.style.setProperty('--ly', `${ev.clientY - r.top}px`);
    };
    linterna.addEventListener('pointermove', mover, { passive: true });
    linterna.addEventListener('pointerdown', mover, { passive: true });
    linterna.addEventListener('pointerleave', () => { luzManual = false; pedir(); });
}

const aldini = $('.aldini-lamina');
const descargas = [0.34, 0.42, 0.47, 0.58, 0.61, 0.7];
function aldiniFx(p) {
    if (!aldini) return;
    // descargas breves en puntos fijos del recorrido: al subir y bajar se repiten igual
    let f = 0;
    for (const d of descargas) f = Math.max(f, 1 - Math.abs(p - d) / 0.012);
    aldini.style.setProperty('--flash', limitar(f).toFixed(3));
}

const efectos = { umbral() {}, piel, carne, zoom, heridos: herir, lenguas: lenguasFx, linterna: linternaFx, aldini: aldiniFx };

/* ── Constantes vitales e incisión ──────────────────────────────── */

const dosCifras = n => String(Math.floor(n)).padStart(2, '0');
const coma = (n, d = 1) => n.toFixed(d).replace('.', ',');
function constantes(y, total) {
    const umbral = escenas.find(e => e.fx === 'umbral');
    const vivo = umbral ? 1 - progreso(umbral, y) : 1 - total;
    const pulso = Math.round(72 * vivo);
    if (hud.pulso) {
        hud.pulso.textContent = pulso > 0 ? pulso : '0';
        hud.pulso.parentElement.classList.toggle('parado', pulso === 0);
    }
    // el cuerpo pierde algo menos de un grado por hora hasta la temperatura de la sala
    const horas = total * 72;
    if (hud.temp) hud.temp.textContent = coma(Math.max(18, 37 - horas * 0.8));
    if (hud.pm) hud.pm.textContent = `${dosCifras(horas)}:${dosCifras((horas % 1) * 60)}`;
    if (hud.cm) hud.cm.textContent = coma(total * 62);
    raiz.style.setProperty('--total', total.toFixed(4));
}

function actoVisible(y) {
    let actual = actos[0];
    for (const a of actos) if (a._top <= y + vh * 0.45) actual = a;
    if (actual !== actoActual && actual) {
        actoActual = actual;
        if (hud.num) hud.num.textContent = actual.dataset.acto;
        if (hud.nombre) hud.nombre.textContent = actual.dataset.nombre;
    }
}

/* ── Bucle ──────────────────────────────────────────────────────── */

let pendiente = false;
function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(cuadro); } }

function cuadro() {
    pendiente = false;
    const y = scrollY;
    const total = limitar(y / docAlto);

    // primero se lee todo (posiciones) y después se escribe, para no forzar maquetaciones
    const distancias = mueve ? enfoques.map(el => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2 || r.right < -vw || r.left > vw * 2) return null;
        if (enPista.has(el)) return limitar(Math.abs(r.left + r.width / 2 - vw / 2) / (vw * 0.6));
        return limitar(Math.abs(r.top + r.height / 2 - vh / 2) / (vh * 0.62));
    }) : [];

    constantes(y, total);
    actoVisible(y);
    if (!mueve) return;

    enfoques.forEach((el, i) => { if (distancias[i] !== null) el.style.setProperty('--d', distancias[i].toFixed(3)); });
    for (const e of escenas) {
        const p = progreso(e, y);
        if (p === e.p) continue;
        e.p = p;
        e.el.style.setProperty('--p', p.toFixed(4));
        efectos[e.fx]?.(p);
    }
}

// Las láminas de la pista se inclinan un poco, alternando
$$('.en-pista').forEach((f, i) => f.style.setProperty('--lado', i % 2 ? 1 : -1));

if (mueve) crearGotas();
medir();
cuadro();
addEventListener('scroll', pedir, { passive: true });
addEventListener('resize', () => { medir(); for (const e of escenas) e.p = -1; pedir(); });
addEventListener('load', () => { medir(); pedir(); });
// Las imágenes perezosas cambian la altura de las escenas que pasan: se vuelve a medir al cargar
$$('img').forEach(img => { if (!img.complete) img.addEventListener('load', () => { medir(); pedir(); }, { once: true }); });

// Si cambias de pestaña, la lección te llama
const tituloOriginal = document.title;
document.addEventListener('visibilitychange', () => {
    document.title = document.hidden ? 'No hemos terminado contigo.' : tituloOriginal;
});
