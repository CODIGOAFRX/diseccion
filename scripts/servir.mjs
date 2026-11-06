// Vista local de dist/ con las mismas rutas que el Worker: http://localhost:8020/proyecto/diseccion/
// Uso: npm run build && node scripts/servir.mjs
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, extname, join, normalize, resolve } from 'node:path';

const dist = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const puerto = Number(process.env.PORT) || 8020;
const tipos = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };

createServer(async (req, res) => {
    let ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (ruta === '/') { res.writeHead(302, { Location: '/proyecto/diseccion/' }); return res.end(); }
    let archivo = normalize(join(dist, ruta));
    if (!archivo.startsWith(dist)) { res.writeHead(403); return res.end(); }
    try {
        if ((await stat(archivo)).isDirectory()) {
            if (!ruta.endsWith('/')) { res.writeHead(301, { Location: ruta + '/' }); return res.end(); }
            archivo = join(archivo, 'index.html');
        }
        const cuerpo = await readFile(archivo);
        res.writeHead(200, { 'Content-Type': tipos[extname(archivo)] || 'application/octet-stream' });
        res.end(cuerpo);
    } catch {
        res.writeHead(404); res.end('No encontrado');
    }
}).listen(puerto, () => console.log(`http://localhost:${puerto}/proyecto/diseccion/`));
