# Estadio Jaime Morón León en 3D

Recorrido 3D del estadio de Real Cartagena (Cartagena, Colombia): eliges tribuna, fila y asiento, y ves la cancha desde ahí.

**En vivo:** https://estadio3d.stiven.app

## Qué se puede hacer

- Buscar un asiento por sección, fila y número, o tocándolo en el mapa de asientos.
- Mirar desde el asiento, desde el centro de la cancha o desde el aire.
- Cambiar entre día, atardecer y noche (con los reflectores encendidos).
- Compartir un asiento con el enlace, por ejemplo `#OCA-6/F/10`.
- Atenuar los controles con el botón del ojo (o la tecla H) para que no tapen la vista.

## Correrlo en tu equipo

Las medidas y los modelos `.glb` se cargan con `fetch`, así que la página necesita un servidor local; con doble clic no abre:

```
python -m http.server 5173
```

Luego abre http://127.0.0.1:5173. No hay nada que compilar: los archivos se sirven tal cual y Three.js llega desde jsDelivr.

## Archivos

- `index.html`: la página, la cancha, las gradas, las sillas, la luz y la pantalla de carga.
- `entorno.js`: el exterior del estadio, la plaza de toros, las calles, los árboles y el barrio.
- `cancha-detalles.js`: las porterías con su red, los bancos de suplentes y las banderas.
- `plano/medidas.json`: todas las medidas, en metros, con origen en el centro de la cancha (+X oriente, +Z sur). Si algo cambia de tamaño o de sitio, se cambia aquí.
- `modelos/`: el techo de la tribuna occidental y las sillas en `.glb`, con sus fuentes de Blender (`.blend` y los scripts `.py`).
- `imagenes/`: el escudo, el icono, la foto de la pantalla de carga, las lonas de los bancos y la bandera de Cartagena.

## Licencia

El código está bajo licencia MIT (ver [LICENSE](LICENSE)). El escudo de Real Cartagena y la foto de la pantalla de carga no forman parte de esa licencia.

## Aviso

Proyecto no oficial, sin relación con Real Cartagena ni con la administración del estadio. Las medidas salen de fotos aéreas y tienen un margen de unos 2 m. El escudo y el nombre de Real Cartagena pertenecen a sus dueños.
