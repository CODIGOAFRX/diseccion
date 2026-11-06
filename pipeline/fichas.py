"""Pone en app/media/laminas.json los títulos en español y corrige autor, fecha y obra donde el archivo
se queda corto. Se ejecuta después de descargar.py: python pipeline/fichas.py"""
import json, os

A = 'Taller de John of Arderne'
ROLLO = 'Rollo de Suecia de John of Arderne'
PERRY = 'Graphic Illustrations of Abortion and the Diseases of Menstruation'
EMB = 'The Champion Text Book on Embalming'
FICHAS = {
    'gautier-cabeza': ('Músculos de la cabeza', None, None, 'Myologie complète en couleur et grandeur naturelle'),
    'arderne-desnudo': ('Figura anatómica: la piel', A, None, ROLLO),
    'arderne-venas': ('Figura anatómica: las venas', A, None, ROLLO),
    'arderne-musculos': ('Figura anatómica: los músculos', A, None, ROLLO),
    'arderne-visceras': ('Figura anatómica: las vísceras', A, None, ROLLO),
    'arderne-huesos': ('Figura anatómica: los huesos', A, None, ROLLO),
    'gautier-cuello': ('Músculos de la nuca', None, None, 'Myologie complète en couleur et grandeur naturelle'),
    'gautier-angel': ('Espalda desollada de una mujer, el «ángel anatómico»', None, None, 'Suite de l’essai d’anatomie'),
    'gautier-brazo': ('Músculos de la mano y el brazo', None, None, 'Myologie complète en couleur et grandeur naturelle'),
    'gautier-mano': ('Músculos de la mano', None, None, 'Myologie complète en couleur et grandeur naturelle'),
    'gautier-pierna': ('Músculos del pie y la pierna', None, None, 'Myologie complète en couleur et grandeur naturelle'),
    'juste-1': ('Pirámide de hombres I', None, None, None),
    'juste-2': ('Pirámide de hombres II', None, None, None),
    'juste-3': ('Pirámide de hombres III', None, None, None),
    'juste-4': ('Pirámide de hombres IV', None, None, None),
    'juste-giro': ('Hombre que vuelve la cabeza', None, None, None),
    'galle-ecorche': ('Desollado con el brazo izquierdo desprendido', None, None, None),
    'vesalio': ('Segunda lámina de los músculos', 'Taller de Tiziano', None, 'De humani corporis fabrica, de Andrés Vesalio'),
    'mascagni': ('Vísceras humanas', 'Paolo Mascagni', None, 'Anatomia universa'),
    'perry-a': ('Lámina sobre el aborto', None, None, PERRY),
    'perry-b': ('Lámina sobre el aborto', None, None, PERRY),
    'perry-c': ('Lámina sobre el aborto', None, None, PERRY),
    'perry-d': ('Lámina sobre el aborto', None, None, PERRY),
    'perry-e': ('Lámina sobre el aborto', None, None, PERRY),
    'serpiente': ('La serpiente del ventrículo izquierdo de John Pennant', None, None, 'A Most Certaine and True Relation of a Strange Monster or Serpent'),
    'parteras': ('Figuras del parto', 'Anónimo', None, 'The Expert Midwife'),
    'herido-ms290': ('Hombre herido', 'Anónimo', 'mediados del siglo XV', 'Wellcome MS 290'),
    'herido-feldbuch': ('Hombre herido', 'Hans von Gersdorff', None, 'Feldbuch der Wundarznei'),
    'herido-white': ('Hombre herido', None, None, 'A Compleat Discourse of Wounds'),
    'arderne-sangre': ('Paciente que sangra', A, None, ROLLO),
    'bartisch-1': ('Cirugía del ojo', None, None, 'Ophthalmodouleia, das ist Augendienst'),
    'bartisch-2': ('Cirugía del ojo', None, None, 'Ophthalmodouleia, das ist Augendienst'),
    'bartisch-3': ('Cirugía del ojo', None, None, 'Ophthalmodouleia, das ist Augendienst'),
    'lenguas': ('Fases de la lengua en la fiebre amarilla', None, None, 'Observations sur la fièvre jaune, faites à Cadix'),
    'mano-viruela': ('La mano de Sarah Nelmes, infectada de viruela vacuna', 'Edward Jenner (estudio de)', None, 'An Inquiry into the Causes and Effects of the Variolae Vaccinae'),
    'gomas': ('Tumores gomosos', 'Anónimo', None, 'Plain Home Talk'),
    'arderne-tabla': ('Paciente atado a la tabla', A, None, ROLLO),
    'arderne-fistula': ('Paciente con una herida en el vientre', A, None, ROLLO),
    'wren': ('La cara inferior del cerebro', None, None, 'Cerebri anatome, de Thomas Willis'),
    'balbi': ('Cabeza anatómica hecha de cuerpos', None, None, None),
    'radiaciones': ('Radiaciones interiores del cerebro', 'Edwin D. Babbitt', None, 'The Principles of Light and Color'),
    'cabezas': ('Dos cabezas con el cerebro al aire', "Jacques Fabien Gautier d'Agoty", None, 'Anatomie de la tête'),
    'frankenstein': ('Frankenstein', 'Theodor von Holst', None, 'Frankenstein; or, The Modern Prometheus'),
    'catacumbas': ('Catacumbas de París', None, None, None),
    'virgilio': ('Cita de Virgilio en las catacumbas de París', None, None, None),
    'media-calavera': ('Busto: mitad esqueleto, mitad mujer', 'Anónimo', None, None),
    'van-dyk': ('Esqueleto humano', None, None, 'Osteologia'),
    'sujeto': ('El sujeto y su esqueleto', 'Anónimo', None, 'Magic: Stage Illusions and Scientific Diversions'),
    'shunsho': ('El espíritu del monje renegado', 'Katsukawa Shunshō', None, None),
    'mascara-schiller': ('Máscara mortuoria de Friedrich Schiller', None, None, 'Colección Laurence Hutton'),
    'mascara-newton': ('Máscara mortuoria de Isaac Newton', None, None, 'Colección Laurence Hutton'),
    'harvey': ('William Harvey disecciona el cuerpo de Thomas Parr', 'Anónimo', None, None),
    'aldini': ('Experimentos de galvanismo sobre cadáveres, lámina IV', None, None, 'Essai théorique et expérimental sur le galvanisme'),
    'rowlandson': ('Ladrones de cadáveres, con la Muerte de sereno', None, 'finales del siglo XVIII', None),
    'embalsamar-1': ('Comienzo de una disección', 'Anónimo', None, EMB),
    'embalsamar-2': ('Aspiración de la sangre del corazón', 'Anónimo', None, EMB),
    'embalsamar-3': ('Inyección arterial por el ojo', 'Anónimo', None, EMB),
    'molde': ('Vaciado de un cuerpo a medio diseccionar', None, None, 'The Sack-’Em-Up Men'),
    'soutine': ('Res abierta en canal', 'Chaïm Soutine', None, None),
}
ruta = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'app', 'media', 'laminas.json')
laminas = json.load(open(ruta, encoding='utf-8'))
for clave, (titulo, autor, fecha, obra) in FICHAS.items():
    l = laminas[clave]
    l['titulo_original'] = l.get('titulo_original') or l['titulo']
    l['titulo'] = titulo
    if autor:
        l['autor'] = autor
    if fecha:
        l['fecha'] = fecha
    if obra:
        l['obra'] = obra
    l['autor'] = l['autor'].replace("d'Agoty'", "d'Agoty").replace('Anonymous', 'Anónimo')
    l['fecha'] = l['fecha'].replace('ca.', 'h.')
falta = set(laminas) - set(FICHAS)
assert not falta, falta
json.dump(laminas, open(ruta, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('Fichas:', len(FICHAS))
