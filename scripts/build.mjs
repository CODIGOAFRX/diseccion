// Genera dist/proyecto/diseccion (servido en pedrogomez.dev/proyecto/diseccion) desde app/:
// rellena cada <img data-l="…"> con src, srcset y medidas a partir de app/media/laminas.json,
// escribe los pies ({{pie:id}}) y la lista de créditos, versiona CSS y JS con un hash de su
// contenido y deja _headers y _redirects en la raíz de dist, donde los lee el Worker.
// Uso: node scripts/build.mjs
import { cp, readFile, rm, writeFile, rename } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const base = '/proyecto/diseccion';
const dist = resolve(repo, 'dist');
const out = resolve(dist, base.slice(1));

const escapar = s => String(s ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const fuente = l => [escapar(l.autor), escapar(l.fecha)].filter(Boolean).join(', ');

export function rellenar(html, laminas) {
    const usadas = new Set();
    html = html.replace(/<img([^>]*?) data-l="([^"]+)"([^>]*)>/g, (_, antes, id, despues) => {
        const l = laminas[id];
        if (!l) throw new Error(`Lámina desconocida: ${id}`);
        usadas.add(id);
        const a = l.archivos;
        const mayor = a.at(-1);
        const srcset = a.map(f => `{{BASE}}/media/${f.archivo} ${f.ancho}w`).join(', ');
        // data-pronto: la primera imagen, con prioridad; data-cargar: sin carga diferida (capas ocultas
        // que tienen que estar listas cuando el scroll las destapa); el resto, perezosas
        const pronto = /\sdata-pronto/.test(despues);
        const cargar = /\sdata-cargar/.test(despues);
        const resto = despues.replace(/\sdata-(pronto|cargar)/, '');
        const carga = pronto ? 'fetchpriority="high"' : cargar ? 'loading="eager"' : 'loading="lazy"';
        const sizes = /\ssizes=/.test(antes + resto) ? '' : ' sizes="(min-width: 900px) 50vw, 100vw"';
        return `<img${antes} src="{{BASE}}/media/${a[0].archivo}" srcset="${srcset}"${sizes} width="${mayor.ancho}" height="${mayor.alto}" ${carga} decoding="async"${resto}>`;
    });
    html = html.replace(/\{\{pie:([a-z0-9-]+)\}\}/g, (_, id) => {
        const l = laminas[id];
        if (!l) throw new Error(`Pie de una lámina desconocida: ${id}`);
        return `<span class="pie-fuente"><i>${escapar(l.titulo)}</i>. ${fuente(l)}.</span>`;
    });
    const creditos = Object.entries(laminas).filter(([id]) => usadas.has(id)).map(([, l]) =>
        `            <li><a href="${l.ficha}" rel="noopener">${escapar(l.titulo)}</a>. ${fuente(l)}.${l.obra ? ` <i>${escapar(l.obra)}</i>.` : ''}</li>`);
    html = html.replace('{{creditos}}', creditos.join('\n')).replaceAll('{{n}}', String(creditos.length));
    return { html, usadas };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    await rm(dist, { recursive: true, force: true });
    await cp(resolve(repo, 'app'), out, { recursive: true });
    await rename(resolve(out, '_headers'), resolve(dist, '_headers'));
    await writeFile(resolve(dist, '_redirects'), `/ ${base}/ 302\n`);
    await rm(resolve(out, 'media/laminas.json'));

    const laminas = JSON.parse(await readFile(resolve(repo, 'app/media/laminas.json'), 'utf8'));
    const hash = async file => createHash('sha256').update(await readFile(resolve(out, file))).digest('hex').slice(0, 10);

    let { html, usadas } = rellenar(await readFile(resolve(out, 'index.html'), 'utf8'), laminas);
    for (const [, file] of html.matchAll(/\{\{v:([^}]+)\}\}/g)) html = html.replace(`{{v:${file}}}`, await hash(file));
    html = html.replaceAll('{{BASE}}', base);
    if (/\{\{/.test(html)) throw new Error('Queda una marca sin rellenar en index.html');
    await writeFile(resolve(out, 'index.html'), html);

    // Las láminas que no salen en la página no se publican
    for (const [id, l] of Object.entries(laminas)) {
        if (!usadas.has(id)) for (const f of l.archivos) await rm(resolve(out, 'media', f.archivo));
    }
    console.log(`Generado ${out} (${usadas.size} láminas)`);
}
