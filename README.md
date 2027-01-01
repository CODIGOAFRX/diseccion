# Disección

**Lección pública de anatomía en nueve cortes, con láminas médicas reales de dominio público.**

Una sola página oscura que se abre con el scroll: la palabra *Disección* se parte por la mitad, un
cuerpo dibujado hacia 1430 pierde la piel, las venas, el músculo y las vísceras hasta quedarse en
hueso, los desollados de Gautier d'Agoty pasan en horizontal, el atlas de Mascagni se acerca hasta
meterte entre los órganos, gotea sangre sobre los hombres heridos, las lenguas de la fiebre amarilla
de Cádiz se destapan fila a fila, una linterna alumbra las catacumbas de París y la pila de Aldini
sacude el cadáver de un ahorcado. Mientras, un instrumental fijo cuenta el pulso, la temperatura del
cuerpo y las horas post mórtem, y una incisión roja baja por el borde de la pantalla.

En vivo: **[pedrogomez.dev/proyecto/diseccion](https://pedrogomez.dev/proyecto/diseccion/)**

## Los nueve cortes

| Acto | Escena | Láminas |
|---|---|---|
| 0 · El umbral | El título se abre y aparece una cabeza desollada | Gautier d'Agoty, 1745 |
| I · La piel | Cinco capas del mismo cuerpo que se cortan de arriba abajo | Rollo de John of Arderne, h. 1430 |
| II · La carne | Pista horizontal; cada lámina se ilumina al pasar por el centro | Mezzotintas de Gautier d'Agoty, 1745–1746 |
| III · Los desollados | Grabados en negativo con paralaje | Juste de Juste, Vesalio, Philips Galle |
| IV · Las vísceras | Zoom dentro del torso con el peso de los órganos; láminas veladas que se aclaran en el centro | Mascagni, Edward May, Joseph Perry |
| V · La sangre | Gotas que crecen con el scroll sobre tres hombres heridos | Hombres heridos de 1450 a 1678, Bartisch |
| VI · La enfermedad | Las lenguas se destapan por fases | Lasteyrie (Cádiz, 1819), Jenner, Arderne |
| VII · El cerebro | El cerebro de Wren gira | Wren, Balbi, Gautier d'Agoty, Frankenstein |
| VIII · El osario | Linterna que sigue al puntero (o al scroll en móvil) | Nadar, máscaras mortuorias, esqueletos |
| IX · El teatro | Descargas eléctricas en puntos fijos del recorrido | Harvey, Aldini, Rowlandson, embalsamadores |

Todo avanza y retrocede con la posición del scroll: nada se reproduce solo. Sin JavaScript o con
`prefers-reduced-motion`, la página se lee como una columna normal con todas las láminas.

## Láminas

Las 58 imágenes vienen del [Public Domain Image Archive](https://pdimagearchive.org/); todas son de
dominio público y el pie de la página enlaza a la ficha de cada una. Los hechos que cuenta la página
son reales.

1. `pipeline/seleccion.py`: las láminas elegidas a mano en hojas de contacto de unas 600 candidatas
   (etiquetas *anatomy*, *dissection*, *ecorche*, *blood*, *death*, *skeletons* y el estilo *mezzotint*).
2. `pipeline/descargar.py`: descarga y WebP de 800 y 1.600 px; escribe `app/media/laminas.json`.
3. `pipeline/fichas.py`: títulos en español y créditos.

## Desarrollo

```bash
npm test          # láminas, archivos, textos alternativos y créditos
npm run build     # genera dist/proyecto/diseccion desde app/
npm run dev       # build y servidor local en http://localhost:8020/proyecto/diseccion/
npm run deploy    # build y wrangler deploy
```

Sin dependencias ni frameworks: HTML, CSS y un módulo de JavaScript (`app/diseccion.js`).

## Despliegue

Worker de Cloudflare con archivos estáticos (`wrangler.jsonc`), enganchado a la ruta
`pedrogomez.dev/proyecto/diseccion` y también publicado en `workers.dev`.
GitHub Actions (`.github/workflows/ci.yml`) comprueba y construye en cada push y pull request.

© 2027 Pedro Gómez
