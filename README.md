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
- Bajar a la avenida Pedro de Heredia desde **Vistas → Avenida** y ver pasar los carros, las motos y los buses de Transcaribe.
- Tocar un lugar para ir hasta allá: la Plaza de Todos (la plaza de toros), el Pollito en la tarima, el inflable de Electrolit, el Dollarcity, la estación de Transcaribe, un bus o la avenida.
- Poner un video en la pantalla de la tarima: de la lista de la página, de un archivo del propio equipo o de un enlace.
- Tocar el bus parado para que se dañe y explote. Eso se apaga en **Ajustes**.
- Subir la nitidez con el botón **HD**, que aparece en celulares y pantallas de alta densidad. Puede ir más lento.
- Usar el teclado: `M` abre el mapa de asientos, `H` atenúa los controles, las flechas miran alrededor desde el asiento, `+` y `-` acercan y alejan, y `Esc` cierra lo que esté abierto.

## Correrlo en tu equipo, paso a paso

Necesitas:

- Un navegador con WebGL2: Chrome, Edge, Firefox o Safari actualizados.
- Git, para bajar el código. También sirve el botón **Code → Download ZIP** de GitHub.
- Python 3, u otro servidor de archivos como `npx serve`.
- Conexión a internet: Three.js 0.170 llega desde jsDelivr (está en el `importmap` de `index.html`).

1. Baja el código:

   ```
   git clone https://github.com/santequera1/estadio-jaime-moron-3d.git
   cd estadio-jaime-moron-3d
   ```

2. Levanta un servidor local en esa carpeta. Las medidas y los modelos `.glb` se cargan con `fetch`, así que abrir `index.html` con doble clic no funciona:

   ```
   python -m http.server 5173
   ```

   En Windows también puede ser `py -m http.server 5173`, y con Node, `npx serve -l 5173`.

3. Abre http://127.0.0.1:5173. La pantalla de carga va diciendo qué está armando y en unos segundos aparece el estadio.

4. Cambia algo, por ejemplo una medida en `plano/medidas.json`, y recarga la página. Si sigue saliendo lo de antes, recarga con `Ctrl+F5` para saltarte la caché.

No hay nada que compilar ni que instalar con npm: los archivos se sirven tal cual.

### Verlo en el celular

Con el servidor del paso 2 andando, un celular conectado al mismo Wi-Fi puede abrir `http://IP-DEL-COMPUTADOR:5173`. La IP sale con `ipconfig` en Windows o con `ip addr` en Linux. La primera vez Windows puede pedir permiso en el firewall.

Para ver la consola de un Android, conéctalo por USB con la depuración USB activada y abre `chrome://inspect` en el computador.

## Enlaces y opciones

El enlace guarda dónde estás: `#SECCIÓN/FILA/SILLA/VISTA`.

La sección es el código de la tribuna más un número: `OCA-7` es la sección 7 de la occidental alta. La fila es una letra y la silla, un número.

| Código | Tribuna |
|---|---|
| `OCA` / `OCB` | Occidental alta / baja |
| `ORA` / `ORB` | Oriental alta / baja |
| `NOA` / `NOB` | Norte alta / baja |
| `SUA` / `SUB` | Sur alta / baja |

La vista es opcional; sin ella, la página abre desde la silla. Puede ser:

- `aerea`, `cancha`, `porteria-norte`, `porteria-sur`, `esquina-no`, `esquina-ne`, `esquina-so`, `esquina-se` o `plaza-dentro`.
- El nombre de un lugar: `plaza`, `pollito`, `inflable`, `dollarcity`, `estacion`, `transcaribe` o `avenida`.

Por ejemplo, `#OCA-6/F/10` abre desde esa silla y `#OCA-7/L/14/avenida` abre en la avenida.

Antes del `#` se pueden poner opciones, unidas con `&` (por ejemplo `?basico&medir#OCA-7/L/14/aerea`):

| Opción | Qué hace |
|---|---|
| `?completo`, `?liviano`, `?basico` | Fuerzan un modo de calidad (ver abajo). |
| `?presentacion` | Abre sin la explosión del bus y sin el botón de Ajustes, para mostrarlo en público. |
| `?medir` | Muestra los tiempos de carga y los cuadros por segundo. |
| `?diagnostico` | Se queda quieto en la vista aérea y mide los cuadros por segundo quitando una cosa a la vez (árboles, sillas, sombras…), para saber qué pesa en ese equipo. Tarda un minuto. |
| `?debug` | Revisa los errores de los sombreadores y deja `window.__estadio` en la consola, con la cámara, la escena y las funciones que llevan a cada vista. |

### Modos de calidad

La página elige sola según el equipo:

- **Completo**, en computadores, iPhone y iPad: sombras, brillo de las luces y sombra de contacto.
- **Liviano**, en Android y en equipos con 4 GB de memoria o menos: menos detalle donde en un celular casi no se nota.
- **Básico**, en Android con tarjeta gráfica sencilla o con 3 GB de memoria o menos: dibuja directo en la pantalla, sin brillo ni sombra de contacto, y con aún menos detalle.

Además, la calidad automática baja los píxeles si los cuadros por segundo caen; el botón HD la deja en lo más nítido.

## Cómo está hecho, paso a paso

1. **Medir.** La planta y las alturas del estadio se midieron en cuatro fotos aéreas; las fachadas y los detalles salen de fotos desde el suelo y de capturas de Street View. Todas las medidas están en `plano/medidas.json`, en metros, con origen en el centro de la cancha: +X es el oriente, +Z el sur y +Y arriba. Tienen un margen de unos 2 m. Este es el plano que sale de esas medidas:

   ![Plano del estadio con las medidas tomadas de las fotos aéreas](plano/plano.png)

2. **Armar las gradas con código.** `index.html` lee esas medidas y arma cada tribuna como un perfil de escalones que se barre a lo largo de una línea: el óvalo del anillo bajo, arcos para la occidental, la norte alta y la sur alta, y una recta para la oriental alta. De ese barrido salen las filas, las escaleras entre secciones y el sitio de cada silla con su código.

3. **Modelar en Blender.** La silla y el techo de la occidental se hacen con scripts que corren Blender sin abrir la ventana y dejan los `.glb` en `modelos/`:

   ```
   blender -b --factory-startup -P modelos/silla.py
   blender -b --factory-startup -P modelos/techo.py
   ```

   La silla sale en tres niveles de detalle (cerca, media y lejos), y el visor usa el que corresponda según la distancia. Las miles de sillas son copias de un mismo modelo que se pintan amarillas o verdes una por una.

4. **Construir los alrededores.** `entorno.js` arma el suelo, las calles, los árboles y el barrio, y llama a un archivo por cada pieza (`dollarcity.js`, `plaza-toros.js`, `transcaribe.js`…). Cada archivo exporta una función `crearAlgo({world, MED, noche, basico})` que recibe el grupo donde va y las medidas. Las texturas de concreto se dibujan con ruido desde el código, y los letreros, en un `<canvas>`; las únicas imágenes son las lonas, los logos y la bandera de `imagenes/`.

5. **Iluminar.** Los tres momentos del día (día, atardecer y noche) son tres juegos de valores en `PRESETS`, dentro de `index.html`: sol, cielo, niebla, reflectores y brillo.

6. **Mover el tráfico.** Carros, buses y motos andan por la avenida (`carros.js`, `transcaribe.js`, `motos.js`), y el semáforo de `semaforo.js` los detiene en la cebra. Cuántos son, a qué velocidad van y qué tan imprudentes son las motos se cambia en `medidas.json`.

## Cómo cambiar cosas

- **Mover algo o cambiarle el tamaño:** busca su bloque en `plano/medidas.json`, cámbialo y recarga. Muchos bloques traen una `nota` que explica sus campos.
- **Más o menos motos, carros o buses:** bloques `motos`, `trafico` y `transcaribe.marcha`. La cantidad de motos es la del computador; en el celular salen menos.
- **Tiempos del semáforo:** bloque `semaforo`.
- **Videos de la tarima:** `videos/lista.json`.
- **Apagar la explosión para todos:** `"explota": false` en el bloque `transcaribe`.
- **Silla con la que abre la página:** `defaultSeat` en `CONFIG`, al comienzo del script de `index.html`.
- **Agregar una pieza nueva:** crea, por ejemplo, `mi-pieza.js` con `export function crearMiPieza({world, MED}){ … }`, que agregue sus mallas a `world`. Impórtala en `entorno.js` y llámala dentro de `crearEntorno`, junto a las demás. Sus medidas van en un bloque nuevo de `medidas.json`.
- **Buscar errores:** abre la consola del navegador (`F12`) y carga la página con `?debug`.

## Publicarlo

Es un sitio estático: basta con servir la carpeta tal cual en cualquier hosting de archivos (GitHub Pages, Netlify, un servidor con nginx…). Todas las rutas son relativas, así que también funciona dentro de una subcarpeta.

## Archivos

- `index.html`: la página, la cancha, las gradas, las sillas, la luz y la pantalla de carga.
- `entorno.js`: el exterior del estadio, la plaza de toros, las calles, los árboles y el barrio.
- `cancha-detalles.js`: las porterías con su red, los bancos de suplentes y las banderas.
- `occidental-detalles.js`: entre la occidental baja y la alta, el muro con baranda, los descansos con escalera, los letreros de módulo y las barandas de los extremos.
- `inflable.js`: la botella inflable de la terraza entre la oriental y la norte.
- `dollarcity.js`: el Dollarcity que queda frente a la tribuna norte, cruzando la calle.
- `calles.js`: el pavimento de la avenida y de las dos calles del estadio: asfalto, losas del solobús, andenes con sardinel, cebras y letreros de SOLO BUS. Carriles y ancho en `medidas.json`, bloque `avenida`.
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
- `pollito.js`: el Pollito del video, parado en la tarima. Su altura y su sitio se cambian en `medidas.json`, bloque `plaza_de_toros.eventos.pollito` (la tarima está en `plaza_de_toros.eventos`).
- `pantalla.js`: reproduce videos en esa pantalla, de un archivo o de un enlace (YouTube, Vimeo, Google Drive, un `.mp4` directo o un canal en vivo de Kick o Twitch). El archivo que elige un visitante no se sube: se abre solo en su navegador.
- `videos/lista.json`: los videos que aparecen para todo el mundo. Cada uno es `{"titulo":"…","enlace":"https://…"}`; el enlace también puede ser un archivo de la misma carpeta, como `videos/feria.mp4`. Los `.mp4` que ya están ahí son los de esa lista.
- `diagnostico.js`: la prueba de rendimiento de `?diagnostico`. Solo se descarga cuando se pide.
- `rejas.js`: la reja baja (norte y occidental) y la reja curva de la calle, con sus portones y bolardos. El recorrido está en `medidas.json`.
- `plano/medidas.json`: todas las medidas, en metros, con origen en el centro de la cancha (+X oriente, +Z sur). Si algo cambia de tamaño o de sitio, se cambia aquí.
- `plano/plano.png`: el plano con las medidas de las fotos aéreas.
- `modelos/`: el techo de la tribuna occidental y las sillas en `.glb`, con sus fuentes de Blender (`.blend` y los scripts `.py`).
- `imagenes/`: el escudo, el icono, la foto de la pantalla de carga, las lonas de los bancos y del inflable y la bandera de Cartagena.
- `capturas/`: las imágenes de este README, sacadas del propio visor.

Las fotos de referencia que se usaron para medir y modelar son de terceros y no están en el repositorio. Algunos comentarios del código las nombran, pero no hacen falta para correrlo.

## Aportar

Se reciben issues y pull requests. Ayuda sobre todo:

- Corregir una medida, con la foto o la referencia de donde sale.
- Reportar un celular donde vaya lento o se vea mal, con el modelo del celular y una captura de `?medir` o de `?diagnostico`.
- Agregar piezas del barrio que falten.

Antes de mandar un cambio:

- Pon las medidas en `plano/medidas.json`, no como números sueltos en el código.
- Haz cambios pequeños, uno por tema.
- Pruébalo en los tres modos (`?completo`, `?liviano` y `?basico`) y revisa que la consola quede sin errores.

## Licencia

El código está bajo la licencia [PolyForm Noncommercial 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0) (ver [LICENSE](LICENSE)): se puede usar, copiar y modificar para uso personal, educativo o de investigación, pero no con fines comerciales. Los logos, los escudos y la foto de la pantalla de carga no forman parte de esa licencia.

## Aviso

Proyecto no oficial, sin relación con Real Cartagena ni con la administración del estadio. Las medidas salen de fotos aéreas y tienen un margen de unos 2 m.

El código es abierto para uso personal y educativo, no comercial. Este proyecto no busca financiación ni ganancias. Los logos y escudos de Real Cartagena, la Alcaldía de Cartagena, la Gobernación de Bolívar, Electrolit y Dollarcity pertenecen a sus dueños; que aparezcan no significa que patrocinen o respalden el proyecto.
