// Lado sur por fuera, hacia la avenida Pedro de Heredia, según capturas de Street View (agosto y diciembre de 2025):
//  - edificio de entrada del centro: base blanca, paneles de rejilla amarilla en cuadrícula, portón de rejilla y viga gris;
//  - muro del anillo y espalda de la sur alta: bloque partido beige con columnas de concreto;
//  - del edificio hacia el occidente: muro bajo gris en el andén y un talud de pasto hasta el muro (ahí no hay reja curva).
// Medidas en plano/medidas.json ("fachada_sur"). Se agrega a las piezas fijas de entorno.js: una malla por material.
import * as THREE from 'three';

export function crearFachadaSur({MED, MT, pon, caja, std, sweep, ovalF, arcF, sampleS, accesos, enAv}){
  const S=MED.fachada_sur; if(!S) return;
  const L=MED.ovalo.media_recta, R=67.25;   // cara de afuera del muro del anillo (en entorno.js, R=67 más el grueso)
  // bloque partido beige, en hiladas de 40 x 20 cm (la textura mide 3.2 m: por eso la escala 3.2)
  const mBloque=matBloque(std);
  const mRejilla=std({map:rejilla(),roughness:.6});
  // columna de concreto pegada a un muro curvo: th = ángulo de la normal hacia afuera
  const columna=(cx,cz,r,th,h,w=.42)=>pon(MT.concreto,caja(.22,h,w,cx+Math.cos(th)*(r+.11),h/2,cz+Math.sin(th)*(r+.11),-th));

  /* ---- muro del anillo, de la sur alta al acceso suroccidental ---- */
  { const M=S.muros, s0=1+MED.sur_alta.angulos[1]/180, s1=accesos.sSW, alto=M.alto-M.remate;
    pon(mBloque,sweep(ovalF,sampleS(s0,s1,96),[[R+.03,alto],[R+.03,0]]),3.2);
    const t0=(s0-1)*Math.PI, t1=(s1-1)*Math.PI, n=Math.max(1,Math.round((t1-t0)*R/M.columnas));
    for(let i=0;i<=n;i++) columna(0,L,R,t0+(t1-t0)*i/n,alto+.02); }

  /* ---- espalda de la sur alta: base blanca, bloque y arriba la banda gris que ya tiene ---- */
  { const sa=MED.sur_alta, B=S.espalda, F=arcF(...sa.centro), [a0,a1]=sa.angulos, r=sa.radio_atras+.33, u=Array.from({length:41},(_,i)=>a0+(a1-a0)*i/40);
    pon(MT.blanco,sweep(F,u,[[r,B.base],[r,0]]));
    pon(mBloque,sweep(F,u,[[r,B.banda],[r,B.base]]),3.2);
    const n=Math.max(1,Math.round((a1-a0)*Math.PI/180*r/B.columnas));
    for(let i=0;i<=n;i++) columna(sa.centro[0],sa.centro[1],r,(a0+(a1-a0)*i/n)*Math.PI/180,B.banda); }

  /* ---- edificio de entrada: base blanca, rejilla entre columnas, portón, viga y bloque ---- */
  { const E=S.edificio, [xa,xb]=E.x, z=E.z+.04, P=E.porton, g0=P.x-P.ancho/2, g1=P.x+P.ancho/2, [r0,r1]=E.rejilla;
    for(const [a,b] of [[xa,g0],[g1,xb]]){ const n=Math.max(1,Math.round((b-a)/E.vano));
      pon(MT.blanco,caja(b-a,r0,.08,(a+b)/2,r0/2,z));
      for(let i=0;i<n;i++) pon(mRejilla,caja((b-a)/n-.3,r1-r0,.06,a+(b-a)*(i+.5)/n,(r0+r1)/2,z),E.celda);
      for(let i=0;i<=n;i++) pon(MT.concreto,caja(.4,E.viga,.3,a+(b-a)*i/n,E.viga/2,z+.1)); }
    // portón de dos hojas: la misma rejilla, un poco más menuda, con marco amarillo
    pon(mRejilla,caja(P.ancho,P.alto,.05,P.x,P.alto/2,z+.02),E.celda*.8);
    for(const x of [g0+.05,P.x,g1-.05]) pon(MT.amarillo,caja(.1,P.alto,.1,x,P.alto/2,z+.07));
    for(const y of [.06,P.alto/2,P.alto-.05]) pon(MT.amarillo,caja(P.ancho,.09,.09,P.x,y,z+.07));
    pon(MT.tope,caja(xb-xa+.4,E.viga-r1,.4,(xa+xb)/2,(r1+E.viga)/2,z+.15));
    pon(mBloque,caja(xb-xa,E.alto-.3-E.viga,.06,(xa+xb)/2,(E.viga+E.alto-.3)/2,z),3.2);
    pon(MT.tope,caja(xb-xa+.5,.35,.7,(xa+xb)/2,E.alto-.12,z-.15));
    // muritos a los lados de la rampa que llega al portón
    for(const x of [g0-.25,g1+.25]) pon(MT.claro,caja(.25,.9,E.rampa,x,.45,z+E.rampa/2));
    // costado occidental, el que se ve desde la avenida: base blanca y bloque
    const zc=E.z-E.fondo/2; pon(MT.blanco,caja(.08,r0,E.fondo,xa-.04,r0/2,zc)); pon(mBloque,caja(.06,E.alto-.3-r0,E.fondo,xa-.04,(r0+E.alto-.3)/2,zc),3.2); }

  /* ---- muro bajo del andén y talud de pasto hasta el muro del anillo ---- */
  { const W=S.muro_bajo, n=Math.max(2,Math.round((W.a-W.de)/4)), fuera=[], dentro=[], pos=[];
    for(let i=0;i<=n;i++){ const x=W.de+(W.a-W.de)*i/n, [px,pz]=enAv(x,W.avenida), [qx,qz]=enAv(x,W.avenida-.2), th=Math.atan2(qz-L,qx);
      fuera.push([px,pz]); dentro.push([qx,W.alto-.15,qz,Math.cos(th)*(R+.02),S.talud.alto,L+Math.sin(th)*(R+.02)]); }
    for(let i=1;i<=n;i++){ const [x0,z0]=fuera[i-1], [x1,z1]=fuera[i], l=Math.hypot(x1-x0,z1-z0);
      pon(MT.claro,caja(l+.25,W.alto,.25,(x0+x1)/2,W.alto/2,(z0+z1)/2,-Math.atan2(z1-z0,x1-x0)));
      const a=dentro[i-1], b=dentro[i], o0=a.slice(0,3), o1=b.slice(0,3), m0=a.slice(3), m1=b.slice(3);
      pos.push(...o0,...o1,...m1,...o0,...m1,...m0); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.computeVertexNormals(); pon(MT.pasto,g); }
}

// un solo material para todo el bloque beige (fachada sur y espalda de la norte): así va en una sola malla
let _bloque=null; export const matBloque=std=>_bloque||(_bloque=std({map:bloque()}));
const textura=c=>{ const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=8; return t; };
// rejilla amarilla en cuadrícula sobre fondo oscuro: una celda que se repite (cada celda mide lo que diga "celda")
function rejilla(){ const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d');
  g.fillStyle='#2b2620'; g.fillRect(0,0,64,64); g.fillStyle='#dba51c'; g.fillRect(0,0,64,9); g.fillRect(0,0,9,64); return textura(c); }
// bloque partido: 8 x 16 bloques de 64 x 32 px trabados, cada uno con su tono y un grano áspero; juntas más oscuras
function bloque(){ const c=document.createElement('canvas'); c.width=c.height=512; const g=c.getContext('2d'); let s=21; const r=()=>(s=(s*16807)%2147483647)/2147483647;
  g.fillStyle='#ad9c7d'; g.fillRect(0,0,512,512);
  for(let y=0;y<16;y++) for(let x=0;x<9;x++){ const k=(r()-.5)*24; g.fillStyle=`rgb(${214+k},${190+k},${150+k*.8})`; g.fillRect(x*64-(y%2)*32+2,y*32+2,61,29); }
  const d=g.getImageData(0,0,512,512), p=d.data; for(let i=0;i<p.length;i+=4){ const k=(r()-.5)*34; p[i]+=k; p[i+1]+=k; p[i+2]+=k*.9; }
  g.putImageData(d,0,0); return textura(c); }
