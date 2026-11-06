// Se carga en <head> antes de pintar: con JavaScript y sin movimiento reducido, las escenas se
// vuelven pegadas y avanzan con el scroll (.scrub). Si no, la página se lee como una columna normal.
document.documentElement.classList.add('js');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('scrub');
