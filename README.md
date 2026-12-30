# Estadio Jaime Morón León en 3D

Recorrido 3D del estadio de Real Cartagena (Cartagena, Colombia): eliges tribuna, fila y asiento, y ves la cancha desde ahí.

**En vivo:** https://estadio3d.stiven.app

[![Vista aérea del estadio de día, con el pin del asiento elegido](capturas/aerea-dia.webp)](https://estadio3d.stiven.app)

## Así se ve

<p align="center">
  <a href="https://estadio3d.stiven.app"><img src="capturas/recorrido.webp" width="720" alt="Recorrido: la vista aérea gira, pasa de día a noche y baja a la cancha"></a>
</p>

<table>
  <tr>
    <td width="50%"><img src="capturas/desde-occidental-baja.webp" alt="Vista desde la occidental baja hacia la oriental"><br><sub>Desde la occidental baja, frente a los bancos</sub></td>
    <td width="50%"><img src="capturas/desde-occidental-alta.webp" alt="Vista desde la occidental alta, bajo el techo"><br><sub>Desde la occidental alta, bajo el techo</sub></td>
  </tr>
  <tr>
    <td><img src="capturas/desde-oriental.webp" alt="Vista desde la oriental hacia la occidental"><br><sub>Desde la oriental, mirando a la occidental</sub></td>
    <td><img src="capturas/centro-cancha.webp" alt="Vista desde el centro de la cancha"><br><sub>Centro de la cancha</sub></td>
  </tr>
  <tr>
    <td><img src="capturas/porteria.webp" alt="Vista desde detrás de la portería"><br><sub>Detrás de la portería</sub></td>
    <td><img src="capturas/tiro-de-esquina.webp" alt="Vista desde el banderín de tiro de esquina"><br><sub>Tiro de esquina, al atardecer</sub></td>
  </tr>
  <tr>
    <td><img src="capturas/noche-norte.webp" alt="Vista nocturna desde la tribuna norte"><br><sub>De noche, desde la tribuna norte</sub></td>
    <td><img src="capturas/noche-sur.webp" alt="Vista nocturna desde la tribuna sur"><br><sub>De noche, desde la tribuna sur</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="capturas/aerea-noche.webp" alt="Vista aérea de noche con los reflectores encendidos"><br><sub>Vista aérea de noche, con los reflectores encendidos</sub></td>
  </tr>
</table>

## Qué se puede hacer

- Buscar un asiento por sección, fila y número, o tocándolo en el mapa de asientos.
- Mirar desde el asiento, desde el centro de la cancha, detrás de cada portería, desde los cuatro banderines de tiro de esquina o desde el aire.
- Cambiar entre día, atardecer y noche (con los reflectores encendidos).
- Compartir un asiento con el enlace, por ejemplo `#OCA-6/F/10`.
- Atenuar los controles con el botón del ojo (o la tecla H) para que no tapen la vista.
- Guardar una captura de la vista con el botón de la cámara.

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
- `occidental-detalles.js`: entre la occidental baja y la alta, el muro con baranda, los descansos con escalera, los letreros de módulo y las barandas de los extremos.
- `inflable.js`: la botella inflable de la terraza entre la oriental y la norte.
- `dollarcity.js`: el Dollarcity que queda frente a la tribuna norte, cruzando la calle.
- `transcaribe.js`: los buses de Transcaribe de la avenida: uno parado y los que andan por el carril central, padrones de 12 m y articulados de 18 m. Cuántos son, por dónde van y a qué velocidad se cambia en `medidas.json`.
- `motos.js`: las motos de la avenida (de trabajo, con parrillero, deportiva y automática): se cuelan entre los carros, se adelantan en el semáforo y se meten al carril de Transcaribe. Cuántas son y qué tan imprudentes se cambia en `medidas.json`, bloque `motos`. Para verlas de cerca se toca la avenida o se elige Avenida en Vistas: la cámara baja a la calzada (en `entorno.js` la vía lleva una franja invisible que recibe el toque), y tocando otra parte de la vía avanza hasta allá sin girar.
- `semaforo.js`: el semáforo de la cebra que queda detrás del bus parado; carros, buses y casi todas las motos lo respetan. Tiempos en `medidas.json`, bloque `semaforo`.
- `averia.js`: el bus parado que se daña al tocarlo: tose, explota y queda varado echando humo. Se apaga en el botón Ajustes; con `?presentacion` en el enlace la página abre con eso apagado y sin ese botón, y con `"explota": false` en `medidas.json` queda apagado para todos. Apagado, el bus parado no aparece: solo está ahí para dañarse.
- `carros.js`: los carros de las calles y los parqueaderos (sedán, compacto, camioneta, pickup y taxi); de cerca se ven detallados y de lejos usan una versión liviana. Los de la avenida circulan: velocidad y distancia entre ellos se cambian en `medidas.json`, bloque `trafico`.
- `estacion.js`: la estación Villa Olímpica de Transcaribe y los separadores amarillos de su carril.
- `acceso-norte.js`: los portones de la tribuna norte y el edificio de persianas amarillas que tienen al lado.
- `costillas.js`: la fachada de la occidental, con sus pliegues, costillas y entradas.
- `fachada-sur.js`: el lado sur por fuera, hacia la avenida: el edificio de entrada con rejilla amarilla y portón, el bloque beige con columnas del muro y de la espalda de la sur alta, y el muro bajo con talud de pasto.
- `espalda-norte.js`: la espalda de la norte alta por fuera: el muro de bloque con columnas y franjas bajo la gradería que vuela, las vigas de la losa y el talud de tierra.
- `fachada-oriental.js`: la espalda de la oriental alta, hacia la plaza de toros: locales bajos de techo plano, techos azules en los extremos y dos entradas con marquesina (la del medio con escalinata).
- `plaza-toros.js`: la plaza de toros. Se puede entrar y mirar desde la arena, la gradería o la galería.
- `tarima.js`: la tarima de eventos dentro de la plaza, con techo, parlantes y pantalla.
- `pollito.js`: el Pollito del video, parado en la tarima. Su altura y su sitio se cambian en `medidas.json`, bloque `pollito`.
- `pantalla.js`: reproduce videos en esa pantalla, de un archivo o de un enlace (YouTube, Vimeo, Google Drive, un `.mp4` directo o un canal en vivo de Kick o Twitch). El archivo que elige un visitante no se sube: se abre solo en su navegador.
- `videos/lista.json`: los videos que aparecen para todo el mundo. Cada uno es `{"titulo":"…","enlace":"https://…"}`; el enlace también puede ser un archivo de la misma carpeta, como `videos/feria.mp4`.
- `rejas.js`: la reja baja (norte y occidental) y la reja curva de la calle, con sus portones y bolardos. El recorrido está en `medidas.json`.
- `plano/medidas.json`: todas las medidas, en metros, con origen en el centro de la cancha (+X oriente, +Z sur). Si algo cambia de tamaño o de sitio, se cambia aquí.
- `modelos/`: el techo de la tribuna occidental y las sillas en `.glb`, con sus fuentes de Blender (`.blend` y los scripts `.py`).
- `imagenes/`: el escudo, el icono, la foto de la pantalla de carga, las lonas de los bancos y del inflable y la bandera de Cartagena.
- `capturas/`: las imágenes de este README, sacadas del propio visor.

## Licencia

El código está bajo la licencia [PolyForm Noncommercial 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0) (ver [LICENSE](LICENSE)): se puede usar, copiar y modificar para uso personal, educativo o de investigación, pero no con fines comerciales. Los logos, los escudos y la foto de la pantalla de carga no forman parte de esa licencia.

## Aviso

Proyecto no oficial, sin relación con Real Cartagena ni con la administración del estadio. Las medidas salen de fotos aéreas y tienen un margen de unos 2 m.

El código es abierto para uso personal y educativo, no comercial. Este proyecto no busca financiación ni ganancias. Los logos y escudos de Real Cartagena, la Alcaldía de Cartagena, la Gobernación de Bolívar, Electrolit y Dollarcity pertenecen a sus dueños; que aparezcan no significa que patrocinen o respalden el proyecto.
