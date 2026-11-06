// Comprueba que cada lámina usada en la página existe, tiene sus archivos y su crédito,
// y que no queda ninguna marca sin rellenar. Uso: node test/diseccion.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { rellenar } from '../scripts/build.mjs';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const html = await readFile(resolve(repo, 'app/index.html'), 'utf8');
const laminas = JSON.parse(await readFile(resolve(repo, 'app/media/laminas.json'), 'utf8'));

test('todas las láminas de la página existen y tienen texto alternativo', () => {
    for (const [, atributos, id] of html.matchAll(/<img([^>]*?) data-l="([^"]+)"/g)) {
        assert.ok(laminas[id], `falta la lámina ${id}`);
        const resto = html.slice(html.indexOf(`data-l="${id}"`)).split('>')[0];
        assert.match(atributos + resto, /alt="[^"]{12,}"/, `la lámina ${id} no tiene alt`);
    }
});

test('los archivos de cada lámina están en app/media', async () => {
    for (const l of Object.values(laminas)) {
        assert.ok(l.titulo && l.autor && l.ficha.startsWith('https://pdimagearchive.org/'), `ficha incompleta: ${l.titulo}`);
        for (const f of l.archivos) await access(resolve(repo, 'app/media', f.archivo));
    }
});

test('rellenar pone src, srcset, pies y créditos', () => {
    const { html: salida, usadas } = rellenar(html, laminas);
    assert.ok(usadas.size >= 50);
    assert.doesNotMatch(salida, /data-l=|\{\{pie:|\{\{creditos\}\}/);
    assert.match(salida, /srcset="\{\{BASE\}\}\/media\/[a-z0-9-]+-800\.webp 800w/);
    assert.equal((salida.match(/<li><a href="https:\/\/pdimagearchive\.org/g) || []).length, usadas.size);
});
