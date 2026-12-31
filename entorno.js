/* Alrededores y exterior del Estadio Jaime Morón León.
   Metros, mismos ejes que index.html: +X oriente, +Z sur, +Y arriba.
   Todo se trazó sobre las fotos aéreas enderezadas. Los polígonos se escriben como [z, x]
   porque así se leen en la foto (norte a la izquierda, oriente arriba). */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { crearDollarcity } from './dollarcity.js';
import { crearRejas } from './rejas.js';
import { crearPlazaToros, huecoPlaza } from './plaza-toros.js';
import { crearCalles, suelosJuntoAvenida } from './calles.js';
import { crearAccesoNorte } from './acceso-norte.js';
import { crearCostillas } from './costillas.js';
import { crearFachadaSur } from './fachada-sur.js';
import { crearEspaldaNorte } from './espalda-norte.js';
import { crearFachadaOriental } from './fachada-oriental.js';
import { crearTranscaribe } from './transcaribe.js';
import { crearCarros } from './carros.js';
import { crearSemaforo } from './semaforo.js';
import { crearMotos } from './motos.js';
import { crearAccidente } from './accidente.js';
import { crearEstacion, crearSeparadores } from './estacion.js';

const TAU = Math.PI*2, DEG = Math.PI/180;
const lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function semilla(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}

/* ============================ texturas ============================ */
/* Ruido fractal que se repite sin costuras, 0..1 */
export function ruido(size, base=4, oct=5, seed=7){
  const r=semilla(seed), out=new Float32Array(size*size); let amp=1, tot=0;
  for(let o=0;o<oct;o++){
    const n=Math.min(base<<o,size), g=new Float32Array(n*n); for(let i=0;i<g.length;i++) g[i]=r();
    for(let y=0;y<size;y++){ const fy=y/size*n, y0=Math.floor(fy), ty=fy-y0, sy=ty*ty*(3-2*ty), a=(y0%n)*n, b=((y0+1)%n)*n;
      for(let x=0;x<size;x++){ const fx=x/size*n, x0=Math.floor(fx), tx=fx-x0, sx=tx*tx*(3-2*tx), x1=(x0+1)%n, xx=x0%n;
        out[y*size+x]+=amp*lerp(lerp(g[a+xx],g[a+x1],sx),lerp(g[b+xx],g[b+x1],sx),sy); } }
    tot+=amp; amp*=0.55;
  }
  for(let i=0;i<out.length;i++) out[i]/=tot; return out;
}
function lienzo(w,h=w){ const c=document.createElement('canvas'); c.width=w; c.height=h; return [c,c.getContext('2d')]; }
function tex(c, rep=true, aniso=8){ const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=aniso; if(rep) t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; }
/* Multiplica el dibujo por ruido para que nada quede de un solo color */
let RUIDO_N=512;
export function texturasLivianas(){ RUIDO_N=256; }   // modo básico: la cuarta parte del cálculo de ruido en cada textura
function ensuciar(g,w,h,amp,base=4,seed=3,grano=10){
  const N=RUIDO_N, n=ruido(N,base,6,seed), img=g.getImageData(0,0,w,h), d=img.data, r=semilla(seed+1);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const i=(y*w+x)*4;
    const k=1+(n[((y*N/h)|0)*N+((x*N/w)|0)]-0.5)*amp*2, s=(r()-0.5)*grano;
    d[i]=d[i]*k+s; d[i+1]=d[i+1]*k+s; d[i+2]=d[i+2]*k+s; }
  g.putImageData(img,0,0);
}
export function texConcreto(seed=11, juntas=true){
  const [c,g]=lienzo(512); g.fillStyle='#e9e6df'; g.fillRect(0,0,512,512);
  const r=semilla(seed);
  for(let i=0;i<46;i++){ const x=r()*512, y=r()*512, h=40+r()*190, w=2+r()*12; const gr=g.createLinearGradient(0,y,0,y+h); gr.addColorStop(0,`rgba(60,56,48,${.05+r()*.12})`); gr.addColorStop(1,'rgba(60,56,48,0)'); g.fillStyle=gr; g.fillRect(x,y,w,h); }
  if(juntas){ g.strokeStyle='rgba(70,66,60,.28)'; g.lineWidth=1.5; for(let y=0;y<512;y+=128){ g.beginPath(); g.moveTo(0,y+1); g.lineTo(512,y+1); g.stroke(); } g.beginPath(); g.moveTo(1,0); g.lineTo(1,512); g.stroke(); }
  ensuciar(g,512,512,juntas?0.24:0.13,3,seed,9); return tex(c);
}
function texPasto(){ const [c,g]=lienzo(512); g.fillStyle='#d8d6cc'; g.fillRect(0,0,512,512); ensuciar(g,512,512,0.6,5,44,34); return tex(c); }
function texBloque(){ const [c,g]=lienzo(512); g.fillStyle='#a39c8d'; g.fillRect(0,0,512,512); const r=semilla(5);
  for(let y=0;y<16;y++) for(let x=0;x<8;x++){ const k=(r()-.5)*22; g.fillStyle=`rgb(${160+k},${150+k},${133+k})`; g.fillRect(((x+(y%2)*.5)*64)%512+1,y*32+1,62,30); }
  ensuciar(g,512,512,0.3,4,6,10); return tex(c); }
function texLosa(){ const [c,g]=lienzo(512); g.fillStyle='#7f7c75'; g.fillRect(0,0,512,512); const r=semilla(9);
  for(let i=0;i<7;i++){ const x=r()*512,y=r()*512,R=30+r()*70; const gr=g.createRadialGradient(x,y,2,x,y,R); gr.addColorStop(0,'rgba(28,28,30,.20)'); gr.addColorStop(.7,'rgba(28,28,30,.12)'); gr.addColorStop(1,'rgba(28,28,30,0)'); g.fillStyle=gr; g.fillRect(x-R,y-R,2*R,2*R); }
  ensuciar(g,512,512,0.28,3,10,10); return tex(c); }
function texFachada(){ const [c,g]=lienzo(256); g.fillStyle='#ffffff'; g.fillRect(0,0,256,256);
  const vent=(x,y,w,h)=>{ g.fillStyle='#8f8b84'; g.fillRect(x-3,y-3,w+6,h+6); g.fillStyle='#2b343c'; g.fillRect(x,y,w,h); g.fillStyle='rgba(150,180,200,.35)'; g.fillRect(x,y,w/2-1,h*.5); g.fillStyle='#c9c4ba'; g.fillRect(x+w/2-1,y,2,h); };
  vent(24,34,56,46); vent(150,34,70,46); vent(28,160,62,48); g.fillStyle='#4a3a2c'; g.fillRect(130,150,38,106); vent(196,160,40,48);
  g.fillStyle='rgba(90,84,76,.5)'; g.fillRect(0,122,256,6); g.fillStyle='rgba(70,60,50,.35)'; g.fillRect(0,240,256,16);
  ensuciar(g,256,256,0.3,4,21,10); return tex(c,false); }
function texEdificio(){ const [c,g]=lienzo(256,512); g.fillStyle='#ffffff'; g.fillRect(0,0,256,512);
  for(let y=0;y<9;y++){ g.fillStyle='rgba(120,116,110,.35)'; g.fillRect(0,y*56+50,256,5); for(let x=0;x<5;x++){ g.fillStyle='#34414c'; g.fillRect(x*50+10,y*56+12,32,28); g.fillStyle='rgba(180,205,220,.3)'; g.fillRect(x*50+10,y*56+12,15,14); } }
  ensuciar(g,256,512,0.22,4,23,8); return tex(c,false); }
function texZinc(){ const [c,g]=lienzo(256); g.fillStyle='#ffffff'; g.fillRect(0,0,256,256); for(let x=0;x<256;x+=8){ g.fillStyle='rgba(0,0,0,.16)'; g.fillRect(x,0,3,256); }
  for(const y of [84,170]){ g.fillStyle='rgba(0,0,0,.25)'; g.fillRect(0,y,256,2); } ensuciar(g,256,256,0.6,3,25,10); return tex(c); }

/* ============================ geometría ============================ */
const limpia=g=>{ g=g.index?g.toNonIndexed():g; for(const k of Object.keys(g.attributes)) if(!['position','normal','uv'].includes(k)) g.deleteAttribute(k); return g; };
/* UV en metros, según hacia dónde mira cada cara */
export function uvMundo(g, escala=6){
  g=limpia(g); const p=g.attributes.position, n=p.count, uv=new Float32Array(n*2), a=new THREE.Vector3(), b=new THREE.Vector3(), c=new THREE.Vector3();
  for(let i=0;i<n;i+=3){ a.fromBufferAttribute(p,i); b.fromBufferAttribute(p,i+1).sub(a); c.fromBufferAttribute(p,i+2).sub(a); b.cross(c).normalize();
    const plano=Math.abs(b.y)>0.6, porZ=Math.abs(b.x)>Math.abs(b.z);
    for(let k=i;k<i+3;k++){ const x=p.getX(k), y=p.getY(k), z=p.getZ(k); uv[k*2]=(plano?x:porZ?z:x)/escala; uv[k*2+1]=(plano?z:y)/escala; } }
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2)); return g;
}
function deTriangulos(pos){ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2)); g.computeVertexNormals(); return g; }
function caja(w,h,d,x,y,z,ry=0,rx=0,rz=0){ const g=new THREE.BoxGeometry(w,h,d); if(rx) g.rotateX(rx); if(rz) g.rotateZ(rz); if(ry) g.rotateY(ry); g.translate(x,y,z); return g; }
const quad=(a,b,c,d)=>[...a,...b,...c,...a,...c,...d];

export function crearEntorno(ctx){
  const {world, MED, lampMats, ledMats, sweep, sampleS, ovalF, arcF, shapeAt, noche, liviano, basico}=ctx, trancon=ctx.trancon&&MED.trancon||null;   // ?trancon: muchas motos y el choque, para grabar
  const rnd=semilla(77);
  const matriz=new THREE.Matrix4(), cuat=new THREE.Quaternion(), eul=new THREE.Euler(), V=(x,y,z)=>new THREE.Vector3(x,y,z), col=new THREE.Color();

  /* piezas fijas agrupadas por material: una sola malla cada uno */
  const std=(o)=>new THREE.MeshStandardMaterial({roughness:.92,...o});
  const tConc=texConcreto(), tZinc=texZinc();
  const MT={
    concreto:std({map:tConc,color:'#a39d90'}), claro:std({map:tConc,color:'#cfcabd'}), oscuro:std({map:tConc,color:'#6b6962'}), tope:std({map:tConc,color:'#8f8a7e'}),
    bloque:std({map:texBloque()}), losa:std({map:texLosa()}), piso:std({map:texLosa(),color:'#a2a5aa'}),
    amarillo:std({color:'#d79a10',roughness:.6}), verde:std({color:'#1f6b4c',roughness:.75}), blanco:std({color:'#dcdad3',roughness:.7}),
    rojo:std({map:texConcreto(31,false),color:'#b34a32',side:THREE.DoubleSide}), rojoOsc:std({map:tConc,color:'#8f3423',side:THREE.DoubleSide}), blancoToros:std({map:texConcreto(32,false),color:'#f3ebe2',side:THREE.DoubleSide}),
    grada:std({map:tConc,color:'#b09a88',side:THREE.DoubleSide}), pasto:std({map:texPasto(),color:'#66793f',side:THREE.DoubleSide}), arena:std({color:'#a98f6d'}),
    metal:std({color:'#a9adb0',roughness:.45,metalness:.5}), negro:std({color:'#15181b',roughness:.6}), vidrio:std({color:'#27323a',roughness:.15,metalness:.3}), ladrillo:std({map:texBloque(),color:'#a9604f'}),
  };
  const lote=new Map();
  const pon=(m,g,esc=6)=>{ g=uvMundo(g,esc); if(!lote.has(m)) lote.set(m,[]); lote.get(m).push(g); };
  const prisma=(poli,y0,y1,muro,tapa,esc=6)=>{
    // poli: [[z,x],...]; orden indiferente
    const pts=poli.map(([z,x])=>new THREE.Vector2(x,-z)); if(THREE.ShapeUtils.isClockWise(pts)) pts.reverse();
    const pos=[]; for(let i=0;i<pts.length;i++){ const a=pts[i], b=pts[(i+1)%pts.length]; pos.push(...quad([a.x,y0,-a.y],[b.x,y0,-b.y],[b.x,y1,-b.y],[a.x,y1,-a.y])); }
    if(muro) pon(muro,deTriangulos(pos),esc);
    if(tapa){ const g=new THREE.ShapeGeometry(new THREE.Shape(pts)); g.rotateX(-Math.PI/2); g.translate(0,y1,0); pon(tapa,g,esc*2); }
  };
  /* baranda amarilla sobre una línea de puntos [x,y,z] */
  const baranda=(pts,alto=1.0,mat=MT.amarillo,paso=2)=>{
    for(let i=0;i<pts.length-1;i++){ const a=V(...pts[i]), b=V(...pts[i+1]), d=b.clone().sub(a), l=d.length(); if(l<.02) continue;
      for(const h of [alto*.5,alto]){ const g=new THREE.BoxGeometry(.055,.055,l+.03); g.applyMatrix4(matriz.compose(a.clone().lerp(b,.5).add(V(0,h,0)),cuat.setFromUnitVectors(V(0,0,1),d.clone().normalize()),V(1,1,1))); pon(mat,g); } }
    let resto=0; for(let i=0;i<pts.length-1;i++){ const a=V(...pts[i]), b=V(...pts[i+1]), l=a.distanceTo(b); let t=resto; for(;t<=l;t+=paso){ const p=a.clone().lerp(b,l?t/l:0); pon(mat,caja(.05,alto,.05,p.x,p.y+alto/2,p.z)); } resto=t-l; }
  };
  const linea=(F,us,r,h)=>us.map(u=>{const f=F(u); return [f.cx+f.nx*r,h,f.cz+f.nz*r];});

  /* ============================ suelo pintado ============================ */
  const Z0=-300, X0=-230, LADO=640, PX=basico?1024:liviano?2048:4096, s=PX/LADO;   // en modo liviano: la cuarta parte de píxeles que pintar; en el básico, la dieciseisava
  /* centro de la avenida Pedro de Heredia: z según x */
  const AV=[[-900,-190],[-230,60],[-100,109],[0,146],[100,183],[200,224],[300,277],[410,335],[1100,700]];
  const zAv=x=>{ for(let i=0;i<AV.length-1;i++) if(x<=AV[i+1][0]) return lerp(AV[i][1],AV[i+1][1],(x-AV[i][0])/(AV[i+1][0]-AV[i][0])); return AV[AV.length-1][1]; };
  const dAv=(x,z)=>(z-zAv(x))*Math.cos(Math.atan((zAv(x+4)-zAv(x-4))/8));
  const enComplejo=(x,z)=>z>-143&&dAv(x,z)<24&&x>-152&&x<425;
  const enAv=(x,d)=>{ const a=Math.atan((zAv(x+5)-zAv(x-5))/10); return [x-d*Math.sin(a), zAv(x)+d*Math.cos(a), a]; };   // punto de la avenida a d metros del eje, y su ángulo
  const TOROS={x:176,z:90,R:53};
  const ATL={z:-42,x:252};
  const cosA=Math.SQRT1_2;

  (function suelo(){
    const [c,g]=lienzo(PX), X=z=>(z-Z0)*s, Y=x=>(X0+LADO-x)*s;
    const poli=(p,f)=>{ g.fillStyle=f; g.beginPath(); p.forEach(([z,x],i)=>i?g.lineTo(X(z),Y(x)):g.moveTo(X(z),Y(x))); g.closePath(); g.fill(); };
    const trazo=(p,w,f,dash)=>{ g.strokeStyle=f; g.lineWidth=w*s; g.lineJoin='round'; g.setLineDash(dash?dash.map(v=>v*s):[]); g.beginPath(); p.forEach(([z,x],i)=>i?g.lineTo(X(z),Y(x)):g.moveTo(X(z),Y(x))); g.stroke(); g.setLineDash([]); };
    const disco=(z,x,r,f)=>{ g.fillStyle=f; g.beginPath(); g.arc(X(z),Y(x),r*s,0,TAU); g.fill(); };
    g.fillStyle='#77736a'; g.fillRect(0,0,PX,PX);
    // complejo deportivo
    poli([[-128,-152],[-128,420],[zAv(420)-16,420],[zAv(300)-16,300],[zAv(200)-16,200],[zAv(100)-16,100],[zAv(0)-16,0],[zAv(-100)-16,-100],[zAv(-152)-16,-152]],'#a29a8b');
    const tierra='#7a6a4f', pasto='#56683a';
    poli([[-126,125],[-66,125],[-62,170],[-105,178],[-126,215]],tierra); poli([[-50,118],[-6,118],[-6,168],[-28,176],[-50,160]],pasto);
    poli([[-128,8],[-116,8],[-104,62],[-82,84],[-84,92],[-128,92]],'#6d6a4c'); poli([[-128,-2],[-118,-2],[-100,-46],[-96,-72],[-112,-72],[-128,-60]],tierra);
    poli([[-126,335],[60,335],[60,420],[-126,420]],'#6d7a4a'); poli([[125,262],[230,262],[262,330],[262,420],[60,420],[60,300]],'#4c5c33');
    // plazoletas de ladrillo
    const ajedrez=(z0,z1,x0,x1,cols,t=1.4)=>{ for(let z=z0;z<z1;z+=t) for(let x=x0;x<x1;x+=t){ g.fillStyle=cols[(rnd()*cols.length)|0]; g.fillRect(X(z),Y(x+t),t*s+1,t*s+1); } };
    ajedrez(-82,46,102,122,['#a9826f','#bcae97','#b39b85','#a39a8a']); ajedrez(46,100,84,100,['#9a5f50','#c2a878','#ad8468','#c9bd9f']);
    trazo([[88,58],[104,96],[112,120]],7,'#96705f');
    poli([[82,64],[98,94],[92,98],[70,84]],pasto); poli([[96,56],[118,90],[112,94],[92,66]],pasto); poli([[60,84],[84,90],[78,97],[56,92]],pasto);
    const aros=(z,x,r,a,b)=>{ for(let i=0;i<5;i++) disco(z,x,r*(1-i*.2),i%2?b:a); };
    const cr='#cfc6b0'; [[111,93,7,'#c9a53a'],[131,99,8,'#2f7560'],[139,82,7.5,'#c9a53a'],[123,74,6.5,'#2f7560'],[115,60,7.5,'#c9a53a'],[136,57,6,'#a93a3a'],[148,94,5,'#a93a3a'],[15,118,6.5,'#c9a53a'],[7,131,5,'#a93a3a'],[-4,134,4,'#2f7560'],[88,101,5,'#a93a3a'],[18,132,4,'#2f7560']].forEach(([z,x,r,a])=>aros(z,x,r,a,cr));
    poli([[-5,150],[-1,158],[7,148],[13,138],[6,132],[0,140],[-6,142]],'#3f86bd');
    poli([[-117,114],[-117,126],[-103,126],[-103,114]],'#cf8f35'); disco(-110,120,4,'#a93a3a'); poli([[-117,106],[-117,113],[-90,121],[-88,108]],'#356b43');
    // plaza de toros: anillo interior de circulación
    disco(TOROS.z,TOROS.x,79,'#8f8577'); disco(TOROS.z,TOROS.x,72,'#a8a092');
    trazo([[156,92],[176,150],[192,205],[196,240]],13,'#94604f');
    // pista de atletismo (eje a 45°)
    const cap=(R,f)=>trazo([[ATL.z-34*cosA*1.41,ATL.x-34*cosA*1.41],[ATL.z+34*cosA*1.41,ATL.x+34*cosA*1.41]],R*2,f); g.lineCap='round';
    cap(49,'#6f7a55'); cap(45,'#5d9cc4'); for(let i=1;i<7;i++) { cap(45-i*1.3,'#d8e4ea'); cap(44.85-i*1.3,'#5d9cc4'); } g.lineCap='butt';
    poli([[-33,311],[13,263],[-51,193],[-98,243]],'#5a6f39');
    // béisbol
    disco(138,352,66,'#8a5a3e'); disco(138,352,63,'#4d6b38'); poli([[88,342],[100,368],[122,352],[104,328]],'#9a5f44'); poli([[93,343],[102,361],[116,351],[104,334]],'#4d6b38');
    poli([[-105,366],[-8,372],[-4,425],[-105,425]],'#8c8f90'); poli([[-100,378],[-78,378],[-78,396],[-100,396]],'#2f86b5'); poli([[-60,384],[-10,387],[-10,410],[-60,408]],'#2f86b5');
    // parqueaderos
    const asf='#49494b';
    poli([[-114,-70],[-80,-74],[-58,-84],[-30,-92],[-30,-131],[-114,-131]],asf); poli([[27,-90],[76,-73],[84,-68],[80,-82],[51,-119],[27,-119]],asf);
    poli([[52,-119],[81,-83],[88,-72],[92,-84],[74,-127],[45,-127],[45,-121]],pasto);
    const am='#c9a22c', pinta=(z0,z1,x,h=5)=>{ trazo([[z0,x],[z1,x]],.16,am); for(let z=z0;z<=z1;z+=2.6) trazo([[z,x-h],[z,x+h]],.15,am); };
    pinta(-101,-66,-96); pinta(-98,-44,-112); pinta(-98,-36,-126,4); for(let x=-129;x<-78;x+=2.6) trazo([[-113.6,x],[-109,x]],.15,am);
    for(let i=0;i<10;i++){ const z=52+i*1.9, x=-115+i*2.5; trazo([[z,x],[z+3.4,x-1.4]],.15,am); }
    ajedrez(-32,30,-130,-103,['#7b3f36','#864a3e','#70382f'],1);
    // calles
    const par=(d,x0=-230,x1=410)=>{ const p=[]; for(let x=x0;x<=x1;x+=10){ const a=Math.atan((zAv(x+5)-zAv(x-5))/10); p.push([zAv(x)+d*Math.cos(a),x-d*Math.sin(a)]); } return p; };
    trazo([[-133,-230],[-133,410]],16,'#968f83'); trazo([[-133,-230],[-133,410]],8.6,'#545454'); trazo([[-133,-230],[-133,410]],.14,'#c9a22c',[3,5]);
    trazo([[-300,-142],[84,-142]],17,'#8d7468'); trazo([[-300,-142],[84,-142]],9,'#525254'); trazo([[-300,-142],[78,-142]],.14,'#d8d4c8',[3,5]);
    trazo(par(0),46,'#8b6a5e'); trazo(par(0),33,'#5b5a59'); trazo(par(0),12.6,'#8d8980');   // al centro, el corredor de Transcaribe en losas de concreto
    for(let x=-230;x<410;x+=5){ const [p,q]=[-6.2,6.2].map(d=>par(d,x,x)[0]); trazo([p,q],.13,'rgba(66,60,52,.4)'); }
    for(const d of [-6.05,6.05]) trazo(par(d),.22,'#c9a22c'); for(const d of [-16.2,16.2]) trazo(par(d),.18,'#d8d4c8'); for(const d of [-13,-9.75,9.75,13]) trazo(par(d),.15,'#d8d4c8',[3,6]);
    for(const d of [-.16,.16]) trazo(par(d),.14,'#c9a22c');
    for(const x0 of [62,212]) for(let i=0;i<12;i++){ const d=-16+i*2.9; const p=par(d,x0,x0+10); trazo([p[0],p[1]].map(([z,x],k)=>k?[lerp(p[0][0],z,.45),lerp(p[0][1],x,.45)]:[z,x]),.9,'#cfccc2'); }
    // manchas, parches y desgaste
    for(let i=0;i<900;i++){ const x=rnd()*PX,y=rnd()*PX,r=(1+rnd()*7)*s; const gr=g.createRadialGradient(x,y,0,x,y,r); const t=rnd()<.6?'40,36,30':'205,196,176'; gr.addColorStop(0,`rgba(${t},${.05+rnd()*.13})`); gr.addColorStop(1,`rgba(${t},0)`); g.fillStyle=gr; g.fillRect(x-r,y-r,2*r,2*r); }
    ensuciar(g,PX,PX,0.3,8,41,16);
    // plano con un hueco: el ruedo y el patio de servicio de la plaza de toros están más abajo que el piso. uv(x,z) -> [u,v]
    const conHueco=(borde,hueco,uv)=>{ const f=new THREE.Shape(borde.map(p=>new THREE.Vector2(...p))); if(hueco) f.holes.push(new THREE.Path(hueco.map(p=>new THREE.Vector2(...p))));
      const g=new THREE.ShapeGeometry(f), p=g.attributes.position, n=g.attributes.normal, t=g.attributes.uv, k=g.index; for(let i=0;i<p.count;i++){ const x=p.getX(i), z=p.getY(i); t.setXY(i,...uv(x,z)); p.setXYZ(i,x,0,z); n.setXYZ(i,0,1,0); } for(let i=0;i<k.count;i+=3){ const q=k.getX(i+1); k.setX(i+1,k.getX(i+2)); k.setX(i+2,q); } return g; };
    const t=tex(c,false,16), [norte,sur]=suelosJuntoAvenida(enAv,X0,X0+LADO,Z0,Z0+LADO), enImagen=(x,z)=>[(z-Z0)/LADO,(x-X0)/LADO];   // la avenida va aparte, en calles.js
    const geo=mergeGeometries([conHueco(norte,huecoPlaza(MED.plaza_de_toros),enImagen),conHueco(sur,null,enImagen)]); geo.translate(0,-.03,0);
    const m=new THREE.Mesh(geo,std({map:t,roughness:.96})); m.receiveShadow=true; m.name='suelo'; world.add(m);

    // lo que queda lejos: textura de barrio que se pierde en la bruma
    const [c2,h]=lienzo(1024); h.fillStyle='#66675a'; h.fillRect(0,0,1024,1024); const r=semilla(90);
    for(let y=0;y<1024;y+=64) for(let x=0;x<1024;x+=16) for(const q of [6,32]){ if(r()<.22) continue; const k=r(); h.fillStyle=k<.4?'#8d8a82':k<.55?'#a9a59b':k<.75?'#7d6657':'#76726a'; h.fillRect(x+1,y+q,13,20+r()*5); }
    for(let i=0;i<2600;i++){ h.fillStyle=`rgba(${40+r()*22},${58+r()*22},${30+r()*12},.92)`; h.beginPath(); h.arc(r()*1024,r()*1024,3+r()*8,0,TAU); h.fill(); }
    ensuciar(h,1024,1024,0.35,3,91,14);
    const tl=tex(c2,true,16); tl.repeat.set(80,80);
    const H=18000, q=90, lejos=new THREE.Mesh(conHueco([[-H,-H],[H,-H],[H,H],[-H,H]],[[-q,-q],[-q,q],[q,q],[q,-q]].map(([i,j])=>[TOROS.x+i,TOROS.z+j]),(x,z)=>[(x+H)/2/H,(H-z)/2/H]),std({map:tl})); lejos.position.y=-.5; world.add(lejos);
  })();

  /* ============================ cerramiento del estadio ============================ */
  (function cerramiento(){
    const o=MED.ovalo, L=o.media_recta, rB=o.radio_anillo_bajo_atras, h=MED.anillo_bajo.altura_atras, R=67;
    const n=ctx.accesos, us=(a,b)=>sampleS(a,b,96);
    // andén de circulación detrás del anillo bajo: macizo, a la altura de la última fila
    const prof=[[rB+.3,0],[rB+.3,h],[R,h],[R,0]];
    for(const [a,b] of [[n.sNW,n.sN0],[n.sN1,4+n.sE0],[n.sE1,n.sSW]]){
      pon(MT.concreto,sweep(ovalF,us(a,b),[[R,h],[R,0]])); pon(MT.tope,sweep(ovalF,us(a,b),[[rB+.3,h],[R,h]]));
      pon(MT.concreto,shapeAt(ovalF,a,prof)); pon(MT.concreto,shapeAt(ovalF,b,prof));
      baranda(linea(ovalF,us(a,b),rB+.15,h),.95);
      baranda(linea(ovalF,us(a,b),o.radio_anillo_bajo_frente-.15,MED.anillo_bajo.altura_frente+.15),.8);
    }
    // muros exteriores donde no hay tribuna alta
    const ang=(a,base)=>base+a/180, nA=MED.norte_alta.angulos, sA=MED.sur_alta.angulos;
    for(const [a,b,alto] of [[n.sNW,n.sN0,6.6],[2+ang(nA[1]+180,1),4.02,6.4],[.98,ang(sA[0],1),6.4],[ang(sA[1],1),n.sSW,7.2]]){
      const u=us(a,b); pon(MT.concreto,sweep(ovalF,u,[[R-.05,h],[R-.05,alto],[R+.25,alto],[R+.25,0]]),5); }
    // acceso norte: la puerta que cierra el estadio
    const zN=-(L+R+.2);
    pon(MT.concreto,caja(4.2,6.6,.5,-7.1,3.3,zN)); pon(MT.concreto,caja(4.2,6.6,.5,7.1,3.3,zN)); pon(MT.concreto,caja(10.2,1.9,.6,0,5.65,zN)); pon(MT.tope,caja(17,.35,3.2,0,6.75,zN));
    crearAccesoNorte({MED,MT,pon,caja,prisma,std,zN,basico});
    // puente sobre el portón, de la norte alta al edificio: franja amarilla al frente y baranda amarilla a los dos lados
    pon(MT.amarillo,caja(11.6,.75,.14,1.6,6.55,zN-1.67)); for(const dz of [-1.5,1.5]) baranda([[-4.2,6.93,zN+dz],[7.3,6.93,zN+dz]],1);
    pon(MT.verde,caja(10.5,.05,17,-.3,.03,zN+9)); pon(MT.concreto,caja(.35,4.6,5,-6.6,2.3,zN+2.5)); pon(MT.concreto,caja(.35,4.6,5,5.7,2.3,zN+2.5));
    // túnel oriental
    pon(MT.negro,caja(.4,4.6,7,66.2,2.3,-.5)); pon(MT.amarillo,caja(.12,3,3.6,65.9,1.5,-.5)); { const T=MED.oriental_alta.tunel, xa=MED.oriental_alta.x_frente, zc=(T.z[0]+T.z[1])/2, w=T.z[1]-T.z[0]; pon(MT.verde,caja(T.fondo+5,.1,w,xa+T.fondo/2-2.3,h+.03,zc)); pon(MT.negro,caja(.2,3,w,xa+T.fondo+.1,h+1.1,zc)); } pon(MT.tope,caja(5.2,.45,7,64.4,h-.22,-.5)); pon(MT.verde,caja(14,.05,5.2,59,.03,-.5));
    baranda([[61.8,h,-4],[61.8,h,3]],.95);
    // edificios de servicios que completan el anillo (polígonos [z,x])
    const cuerpo=(p,y)=>{ prisma(p,0,y,MT.bloque,MT.losa,4); };
    cuerpo([[-87,61],[-83,68],[-69,73],[-68,79],[-54,80],[-52,67],[-71,66]],5.6);
    cuerpo([[47,67.5],[47,79],[61,79],[62,75],[75,71],[87,64],[84,60],[62,66.5]],5.6);
    cuerpo([[111,9.5],[117,9],[117,-15],[111,-15]],6.2);
    // bloques de escaleras a los lados de la occidental
    prisma([[-91,-55],[-80,-54],[-74.5,-60],[-78,-73],[-90,-68]],0,8.6,MT.bloque,MT.losa,4); prisma([[93,-53],[81,-52],[74.5,-60],[78,-73],[92,-66]],0,8.6,MT.bloque,MT.losa,4);
    for(const sg of [-1,1]){ pon(MT.amarillo,caja(.15,2.8,3.2,-56.8,1.4,sg*74.5,sg*.5)); }
    for(let i=0;i<6;i++){ const x=-60+rnd()*6, z=85+rnd()*5, a=3+rnd()*4; pon(MT.metal,caja(.09,a,.09,x,8.6+a/2,z)); pon(MT.blanco,caja(.3,1.3,.18,x,8+a,z)); }
    // puertas amarillas en los edificios, hacia el andén
    for(const [z,x,ry] of [[-79,66.6,.42],[-64,66.4,0],[-58,66.7,0],[52,66.9,0],[66,65.5,-.3],[78,63.1,-.45]]) pon(MT.amarillo,caja(.12,2.3,1.4,x-.3,h+1.15-3.4+2.2,z,ry));
    // apoyos y escaleras hacia las gradas altas
    const oa=MED.oriental_alta;
    const escalera=(x,z,nx,nz,alto)=>{ const ry=Math.atan2(-nz,nx); for(const sg of [-1,1]){ const g=new THREE.BoxGeometry(1.2,.22,4.4); g.rotateX(sg*.42); g.translate(-1,h+alto*.5,sg*2.1); g.rotateY(ry); g.translate(x,0,z); pon(MT.concreto,g);
      const b=new THREE.BoxGeometry(.06,.06,4.4); b.rotateX(sg*.42); b.translate(-1.6,h+alto*.5+.95,sg*2.1); b.rotateY(ry); b.translate(x,0,z); pon(MT.amarillo,b); } };
    for(let k=0;k<6;k++){ const z=lerp(oa.z[0]+7,oa.z[1]-7,k/5); escalera(oa.x_frente-.4,z,1,0,1.8); }
    for(const [t,l] of [[MED.norte_alta,-L],[MED.sur_alta,L]]) for(let k=0;k<4;k++){ const a=lerp(t.angulos[0]+5,t.angulos[1]-5,k/3)*DEG; escalera(Math.cos(a)*(t.radio_frente-.4),l+Math.sin(a)*(t.radio_frente-.4),Math.cos(a),Math.sin(a),1.6); }
    // barandas de las gradas altas
    baranda([[oa.x_frente-.1,oa.altura_frente+.2,oa.z[0]],[oa.x_frente-.1,oa.altura_frente+.2,oa.z[1]]],.9); baranda([[oa.x_atras+.15,oa.altura_atras+1.05,oa.z[0]],[oa.x_atras+.15,oa.altura_atras+1.05,oa.z[1]]],.7);
    for(const [t,l] of [[MED.norte_alta,-L],[MED.sur_alta,L]]){ const F=arcF(0,l), u=Array.from({length:21},(_,i)=>lerp(t.angulos[0],t.angulos[1],i/20)); baranda(linea(F,u,t.radio_frente-.1,t.altura_frente+.2),.9); baranda(linea(F,u,t.radio_atras+.15,t.altura_atras+1.05),.7); }
    // astas detrás de la oriental
    for(const z of [-11,.5,12.5]) pon(MT.blanco,new THREE.CylinderGeometry(.05,.08,8,6).translate(oa.x_atras+.8,oa.altura_atras+4,z));
  })();

  /* ============================ fachada occidental ============================ */
  (function fachada(){
    const C=MED.occidental_techo.centro, F=arcF(...C), [a0,a1]=MED.occidental_techo.angulos, yD=4.9, R=181.7;
    const pt=(a,r)=>[C[1]+r*Math.sin(a*DEG),C[0]+r*Math.cos(a*DEG)];
    const arco=Array.from({length:33},(_,i)=>pt(lerp(a0+.4,a1-.4,i/32),R));
    // el ángulo crece hacia el norte: a0 está al sur
    const fuera=[[-77,-79],[-58,-87.5],[-41,-94.5],[-27.5,-96],[-27.5,-104],[27.5,-104],[27.5,-93],[49,-85.5],[76.5,-76]];
    prisma([...arco,...fuera],0,yD,MT.claro,MT.piso,5);
    const b=fuera.map(([z,x])=>[x,yD,z]); baranda(b.slice(0,5),1); baranda(b.slice(5),1);
    // muro en pliegues, costillas, viga y entradas
    const y1=10.2; crearCostillas({MED,MT,pon,std,sweep,F,a0,a1,R,yD,pt,quad,deTriangulos,basico});
    const u=Array.from({length:61},(_,i)=>lerp(a0,a1,i/60));
    // ventanas corridas bajo el techo
    pon(MT.vidrio,sweep(F,u,[[R-.2,y1+1.3],[R-.2,y1+1.95]]));
    // terrazas bajas con cubierta blanca
    for(const [p,q] of [[[-76,-78.4],[-58,-86]],[[-58,-86],[-41,-93]],[[29,-91.2],[49,-84]],[[49,-84],[75,-75]]]){ const dz=q[0]-p[0], dx=q[1]-p[1], l=Math.hypot(dz,dx); pon(MT.blanco,caja(2.6,.3,l+.4,(p[1]+q[1])/2,yD+.02,(p[0]+q[0])/2,Math.atan2(dx,dz))); }
    // torre del letrero
    const tx=-95.5, tz=-4; pon(MT.bloque,caja(4.6,9.5,4.6,tx,4.75,tz),4); pon(MT.blanco,caja(9.4,1.1,12.4,tx,9.6,tz)); pon(MT.losa,caja(9.2,.4,12.2,tx,14.8,tz)); pon(MT.bloque,caja(6.2,4.3,6.6,tx+1,17,tz),4); pon(MT.tope,caja(6.6,.35,7,tx+1,19.2,tz));
    const letrero=(w)=>{ const [c,g]=lienzo(1024,Math.round(1024*4.6/w)); const H=c.height; const gr=g.createLinearGradient(0,0,0,H); gr.addColorStop(0,'#eab51b'); gr.addColorStop(.42,'#d9b52a'); gr.addColorStop(.6,'#5c9a3c'); gr.addColorStop(1,'#1d6b3f'); g.fillStyle=gr; g.fillRect(0,0,1024,H);
      g.fillStyle='#c0392b'; g.beginPath(); g.moveTo(1024,H*.55); g.quadraticCurveTo(700,H*.95,420,H); g.lineTo(1024,H); g.fill(); g.fillStyle='#f0c62a'; g.beginPath(); g.moveTo(1024,H*.7); g.quadraticCurveTo(760,H,560,H); g.lineTo(1024,H); g.fill();
      g.fillStyle='#fff'; g.textAlign='center'; g.textBaseline='middle'; g.shadowColor='rgba(0,0,0,.45)'; g.shadowBlur=8; let f=92; g.font=`900 ${f}px Archivo, sans-serif`; while(g.measureText('JAIME MORÓN LEÓN').width>900){ f-=3; g.font=`900 ${f}px Archivo, sans-serif`; } g.fillText('JAIME MORÓN LEÓN',512,H*.34); g.font=`700 ${f*.42}px Archivo, sans-serif`; g.fillText('ESTADIO DE FÚTBOL · CARTAGENA DE INDIAS',512,H*.6); return tex(c,false); };
    const cartel=(w,x,z,ry)=>{ const t=letrero(w), m=std({map:t,emissiveMap:t,emissive:'#ffffff',emissiveIntensity:0,roughness:.6}); noche.push([m,.55]); const p=new THREE.Mesh(new THREE.PlaneGeometry(w,4.6),m); p.position.set(x,12.4,z); p.rotation.y=ry; world.add(p); };
    pon(MT.blanco,caja(9,4.6,12,tx,12.4,tz)); cartel(12,tx-4.53,tz,-Math.PI/2); cartel(9,tx,tz-6.03,Math.PI); cartel(9,tx,tz+6.03,0);
    // marquesina de entrada y rampas
    pon(MT.blanco,caja(7,.55,39,-105,8.3,-1)); for(let z=-19;z<=17;z+=6) pon(MT.concreto,caja(.5,3.3,.5,-107,6.5,z)); pon(MT.bloque,caja(.5,4.8,36,-105.2,2.4,-1),4);
    const rampa=(t0,t1,b0,b1)=>{ const A=[t0[1],yD,t0[0]],B=[t1[1],yD,t1[0]],Cc=[b1[1],.05,b1[0]],D=[b0[1],.05,b0[0]], g=v=>[v[0],0,v[2]]; const f=std({map:tConc,color:'#8b867b',side:THREE.DoubleSide}); pon(f,deTriangulos([...quad(D,Cc,B,A),...quad(g(D),D,A,g(A)),...quad(Cc,g(Cc),g(B),B)]),5); baranda([A,D],1); baranda([B,Cc],1); };
    rampa([-27.5,-103.5],[-19.5,-103.5],[-32,-126],[-13,-128]); rampa([18,-103.5],[27.5,-103.5],[11,-128],[31,-125]);
    for(const [z0,z1] of [[-27.5,-19.8],[18.3,27.5]]) for(let z=z0+.3;z<z1;z+=.42) pon(MT.amarillo,caja(.07,2.3,.07,-103.7,yD+1.15,z));
  })();

  /* ============================ plaza de toros ============================ */
  const plaza=crearPlazaToros({world,MED,MT,std,noche,quad,deTriangulos,uvMundo,caja,basico,liviano});

  /* tribuna y cubierta del béisbol y del atletismo, muy sencillas */
  (function vecinos(){
    const F=a=>({cx:352,cz:138,nx:Math.cos(a*DEG),nz:Math.sin(a*DEG)}), u=Array.from({length:41},(_,i)=>lerp(196,330,i/40));
    pon(MT.concreto,sweep(F,u,[[66,0],[66,2],[80,8],[80,0]])); const m=std({color:'#8f979d',roughness:.5,metalness:.3,side:THREE.DoubleSide}); pon(m,sweep(F,u,[[64,12.5],[72,13.6],[80,12.6],[84,10.5]]));
    for(let i=0;i<=20;i++){ const a=lerp(197,329,i/20)*DEG; pon(MT.blanco,caja(.5,12.4,.5,352+Math.cos(a)*81,6.2,138+Math.sin(a)*81,-a)); }
    prisma([[-60,166],[-52,160],[6,214],[-2,223]],0,5.5,MT.bloque,MT.losa,4); prisma([[-105,360],[-105,366],[-8,372],[-8,365]],0,5,MT.claro,MT.losa,5);
  })();

  const calles=crearCalles({world,MED,enAv,std,lienzo,tex,ensuciar,semilla,basico,liviano});

  /* ============================ avenida: estaciones, postes ============================ */
  const luces=[]; const posteG=[];
  // la vía, de andén a andén: no se dibuja, solo está para poder tocarla y verla de cerca (LUGARES.avenida en index.html)
  { const p=[], I=[]; for(let x=-230;x<=410;x+=10) for(const d of [-16.5,16.5]){ const [px,pz]=enAv(x,d); p.push(px,.05,pz); } for(let i=0;i<p.length/6-1;i++) I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setIndex(I); g.computeBoundingSphere();
    const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide})); m.name='avenida'; m.visible=false; world.add(m); }
  const rejas=crearRejas({world,MED,MT,pon,caja,std,enAv,basico,liviano});
  crearFachadaSur({MED,MT,pon,caja,std,sweep,ovalF,arcF,sampleS,accesos:ctx.accesos,enAv});
  crearEspaldaNorte({MED,MT,pon,caja,std,sweep,arcF});
  crearFachadaOriental({MED,MT,pon,caja,std,baranda});
  const ESTACIONES=MED.estacion?.modulos??[[80,122],[150,196]]; const estacion=crearEstacion({world,MED,enAv,noche,modulos:ESTACIONES,basico}); if(!estacion) for(const [x0,x1] of ESTACIONES){ const [ax,az,a]=enAv((x0+x1)/2,0), l=(x1-x0)*1.08; pon(MT.blanco,caja(l,.35,5.6,ax,4.4,az,-a)); pon(MT.vidrio,caja(l-2,2.4,3.4,ax,2.3,az,-a)); pon(MT.claro,caja(l,1,4,ax,.5,az,-a)); }
  const poste=(x,z,h,ang,brazo=2.2)=>{ pon(MT.metal,new THREE.CylinderGeometry(.07,.13,h,6).translate(x,h/2,z)); const c=Math.cos(ang),s2=Math.sin(ang); pon(MT.metal,caja(brazo,.08,.08,x+c*brazo/2,h,z+s2*brazo/2,-ang)); pon(MT.blanco,caja(.7,.12,.28,x+c*brazo,h-.03,z+s2*brazo,-ang)); luces.push(x+c*brazo,h-.2,z+s2*brazo); };
  for(let x=-220;x<=410;x+=28) for(const d of [-15.6,15.6]){ const [px,pz,a]=enAv(x+(d>0?14:0),d); poste(px,pz,9.5,a-Math.sign(d)*Math.PI/2); }
  const DC=MED.dollarcity; for(let x=-220;x<=410;x+=32) poste(DC&&Math.abs(x-DC.x)<DC.ancho/2?DC.x-DC.ancho/2-1:x,-139,8,Math.PI/2); for(let z=-280;z<50;z+=34) poste(-135.5,z,8,Math.PI);
  for(const [z,x] of [[-86,-103],[-60,-119],[62,-101],[40,-119],[-70,112],[-20,112],[30,112],[110,80],[130,88],[-122,40],[-122,75],[150,125]]) poste(x,z,9,rnd()*TAU,1.2);

  /* ============================ vegetación ============================ */
  function arbol(hojas,tam,seed,detalle){
    const r=semilla(seed), pos=[], nor=[], colr=[], bolas=[]; const nb=detalle?9:4;
    for(let i=0;i<nb;i++){ const a=i/nb*TAU+r(), d=i?0.32+r()*.2:0; bolas.push([Math.cos(a)*d,.66+(r()-.35)*.26,Math.sin(a)*d,i?.24+r()*.12:.36]); }
    const v=V(0,0,0), t=V(0,0,0), b=V(0,0,0);
    for(let i=0;i<hojas;i++){ const q=bolas[(r()*nb)|0]; const u=r()*2-1, a=r()*TAU, k=Math.sqrt(1-u*u); v.set(k*Math.cos(a),u,k*Math.sin(a));
      const R=q[3]*(.86+r()*.2), px=q[0]+v.x*R, py=q[1]+v.y*R*.82, pz=q[2]+v.z*R; const inc=V(v.x+(r()-.5)*.9,v.y+(r()-.5)*.9,v.z+(r()-.5)*.9).normalize();
      t.set(r()-.5,r()-.5,r()-.5).cross(inc).normalize(); b.copy(inc).cross(t); const w=tam*(.6+r()*.7), l=w*1.2;
      const n=V(px,(py-.5)*1.3,pz).normalize().lerp(v,.5).normalize(), luz=clamp(.42+(py-.42)*1.0+(r()-.5)*.28,.25,1.1);
      for(const [e,f] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){ pos.push(px+t.x*e*w+b.x*f*l,py+t.y*e*w+b.y*f*l,pz+t.z*e*w+b.z*f*l); nor.push(n.x,n.y,n.z); colr.push(luz*.92,luz,luz*.7); } }
    for(const q of bolas){ let g=new THREE.IcosahedronGeometry(q[3]*.88,detalle&&!liviano?1:0); g.scale(1,.8,1); g.translate(q[0],q[1],q[2]); const p=g.attributes.position; for(let i=0;i<p.count;i++){ pos.push(p.getX(i),p.getY(i),p.getZ(i)); const n=V(p.getX(i),p.getY(i)-.45,p.getZ(i)).normalize(); nor.push(n.x,n.y,n.z); const l=clamp(.2+(p.getY(i)-.4)*.55,.13,.6); colr.push(l*.85,l,l*.6); } }
    const tr=new THREE.CylinderGeometry(.018,.032,.55,detalle?7:4,1,true).toNonIndexed(); tr.translate(0,.27,0); const p=tr.attributes.position, n=tr.attributes.normal; for(let i=0;i<p.count;i++){ pos.push(p.getX(i),p.getY(i),p.getZ(i)); nor.push(n.getX(i),n.getY(i),n.getZ(i)); colr.push(1.3,.95,1.1); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(colr,3)); return g; }
  const mHoja=std({vertexColors:true,side:THREE.DoubleSide,roughness:.85});
  const cerca=[], barrio=[];   // [x,z,alto,ancho]
  const fila=(pts,paso,h,j=2)=>{ for(let i=0;i<pts.length-1;i++){ const [z0,x0]=pts[i],[z1,x1]=pts[i+1], n=Math.max(1,Math.round(Math.hypot(z1-z0,x1-x0)/paso)); for(let k=0;k<n;k++){ const t=(k+rnd()*.5)/n, H=h*(.75+rnd()*.5); cerca.push([lerp(x0,x1,t)+(rnd()-.5)*j,lerp(z0,z1,t)+(rnd()-.5)*j,H,H*(.85+rnd()*.35)]); } } };
  const bosque=(z0,z1,x0,x1,n,h,ok=()=>true)=>{ for(let i=0,k=0;k<n&&i<n*6;i++){ const x=lerp(x0,x1,rnd()), z=lerp(z0,z1,rnd()); if(!ok(x,z)) continue; k++; const H=h*(.7+rnd()*.6); cerca.push([x,z,H,H*(.9+rnd()*.4)]); } };
  cerca.push([-114,1,11.5,18]);                                     // el árbol grande de la entrada
  fila([[-127,12],[-125,35],[-113,58],[-99,77],[-84,88]],6,8.5,4); fila([[-124,-10],[-118,-30],[-108,-46],[-101,-60],[-97,-70]],6,9,6); cerca.push([-52,-100,13,16],[-62,-103,11,13],[-45,-108,10,12]);
  fila([[-66,86],[-50,92]],6,8); fila([[-29,91],[-15,92]],7,6); fila([[18,90],[46,92]],7,7);
  bosque(-48,-8,122,166,22,9.5); bosque(-125,-72,134,186,34,10); bosque(62,98,86,98,9,4.5);
  fila([[108,-60],[118,-20],[128,12],[131,38]],8,9.5,6); fila([[96,-84],[103,-66]],7,9,4); fila([[84,-82],[72,-122]],9,7,4); cerca.push([-117,40,8,8],[-119,55,7,8],[-108,81,6,6]);
  for(let a=150;a<262;a+=7){ const r=77+rnd()*3, H=4+rnd()*3.5; cerca.push([TOROS.x+Math.cos(a*DEG)*r,TOROS.z+Math.sin(a*DEG)*r,H,H*1.2]); }
  const libreT=(x,z)=>Math.hypot(x-TOROS.x,z-TOROS.z)>80&&Math.hypot(x-352,z-138)>88&&dAv(x,z)<-28;
  bosque(20,235,205,415,130,10,libreT); bosque(-126,-70,186,235,10,8); bosque(-118,58,338,362,34,9); bosque(30,62,205,330,22,9,libreT);
  for(let x=-215;x<405;x+=9) if(rnd()<.62&&!(x>68&&x<205)){ rnd(); const [px,pz]=enAv(x,-20.7); const H=(4+rnd()*3)*.2; cerca.push([px,pz,H,H*1.05]); }   // arbustos bajos junto a la reja: en el corredor de los buses no hay árboles

  /* ============================ barrio ============================ */
  const casas=[], techosA=[], techosP=[], edif=[], ptsCasa=[];
  function manzanas(ox,oz,ang,u0,u1,v0,v1,ok){
    const c=Math.cos(ang), s1=Math.sin(ang), aM=(u,v)=>[ox+c*u-s1*v, oz+s1*u+c*v];
    for(let v=v0;v<v1;v+=43) for(let u=u0;u<u1;u+=93) for(const lado of [0,1]){
      for(let w=0;w<84;){ const an=6.5+rnd()*4.5; const uc=u+w+an/2, fondo=10+rnd()*6, vc=v+(lado?34-fondo/2-rnd()*1.5:fondo/2+rnd()*1.5); w+=an+(rnd()<.2?2:.25);
        const [x,z]=aM(uc,vc); if(!ok(x,z)) continue;
        if(rnd()<.10){ barrio.push([x,z,6+rnd()*5,7+rnd()*4]); continue; }
        if(rnd()<.012){ edif.push([x,z,14+rnd()*6,12+rnd()*20,14+rnd()*6,ang]); continue; }
        const pisos=rnd()<.6?1:rnd()<.85?2:3, h=pisos*2.9+rnd()*.5; casas.push([x,z,an,h,fondo,ang+(lado?Math.PI:0)]);
        (rnd()<.62?techosA:techosP).push([x,z,an,h,fondo,ang]);
        if(rnd()<.6){ const sg=lado?1:-1, f=(fondo/2+.35)*sg, q=(rnd()-.5)*an*.6; ptsCasa.push(x-s1*f+c*q,1.7+(pisos>1&&rnd()<.5?2.9:0),z+c*f+s1*q); } if(rnd()<.34){ const [tx,tz]=aM(uc,v+17+(rnd()-.5)*3); barrio.push([tx,tz,6+rnd()*6,6+rnd()*5]); } }
    } }
  const cx=70, radio=620, cercaDe=(x,z)=>Math.hypot(x-cx,z)<radio*(.86+.14*Math.sin(x*.011+z*.017));
  manzanas(0,-141,0,-650,760,-520,-36,(x,z)=>cercaDe(x,z)&&z<-143&&dAv(x,z)<-26&&!(x>-154&&x<-130));
  manzanas(-151,-141,Math.PI/2,0,420,9,520,(x,z)=>cercaDe(x,z)&&x<-153&&z>-126&&dAv(x,z)<-26);
  manzanas(0,146,Math.atan(.39),-620,760,28,560,(x,z)=>cercaDe(x,z)&&dAv(x,z)>27);
  manzanas(428,-126,0,0,300,0,600,(x,z)=>cercaDe(x,z)&&x>428&&dAv(x,z)<-26);

  // listas grandes: una malla por sector de 30° alrededor del estadio, para no dibujar lo que queda fuera de la vista.
  // fn sigue recibiendo el índice de la lista entera y se llama en el mismo orden: el resultado es idéntico
  const inst=(geo,mat,lista,fn,sombra=true)=>{
    const S=lista.length>120?12:1, sec=d=>S>1?Math.floor((Math.atan2(d[1],d[0])+Math.PI)/TAU*S)%S:0, n=new Array(S).fill(0);
    lista.forEach(d=>n[sec(d)]++);
    const ims=n.map(c=>{ if(!c) return null; const im=new THREE.InstancedMesh(geo,mat,c); im.castShadow=sombra; im.receiveShadow=true; im.frustumCulled=S>1; world.add(im); return im; }), k=new Array(S).fill(0);
    const P={ setMatrixAt:(_,m)=>P.im.setMatrixAt(P.j,m), setColorAt:(_,c)=>P.im.setColorAt(P.j,c) };
    lista.forEach((d,i)=>{ const s=sec(d); P.im=ims[s]; P.j=k[s]++; fn(P,d,i); });
  };
  crearSeparadores({MED,enAv,inst,matriz,cuat,basico});
  const uy=V(0,1,0), cajaB=new THREE.BoxGeometry(1,1,1).translate(0,.5,0);
  const muros=['#e9e5dc','#ddd6c8','#cfc8ba','#c9b9a0','#b98a6c','#a9705a','#d8d2c6','#bfc4c2','#c4b28a','#e6e2da','#d9cbb4','#9fb0ae'], zinc=['#8f8e8a','#a5a39d','#76736d','#9b8c7f','#8a5c48','#7b6a5e','#b8b5ae','#6f6d6a'], placa=['#a9a59b','#bcb8ad','#8f8b82','#cfcbc0','#9a8f80'];
  // lote del Dollarcity: lo que cae encima se encoge y se entierra en vez de borrarse, para no cambiar el azar del resto del barrio
  if(DC){ const enLote=(x,z,m,f)=>Math.abs(x-DC.x)<DC.ancho/2+m && z-f<DC.z_fachada+DC.anden && z+f>DC.z_fachada-DC.fondo-.5;
    for(const l of [casas,techosA,techosP,edif]) for(const c of l) if(enLote(c[0],c[1],c[2]/2-.3,c[4]/2)){ c[2]=c[4]=.001; c[3]=-5; }
    for(const c of barrio) if(enLote(c[0],c[1],c[3]*.45,c[3]*.45)) c[2]=c[3]=.001;
    for(let i=0;i<ptsCasa.length;i+=3) if(enLote(ptsCasa[i],ptsCasa[i+2],1,0)) ptsCasa[i+1]=-50; }
  const mCasa=std({map:texFachada()}), mEd=std({map:texEdificio()});
  inst(cajaB,mCasa,casas,(im,[x,z,w,h,d,a],i)=>{ im.setMatrixAt(i,matriz.compose(V(x,-.3,z),cuat.setFromAxisAngle(uy,-a),V(w,h+.3,d))); im.setColorAt(i,col.set(muros[(rnd()*muros.length)|0]).multiplyScalar(.75+rnd()*.25)); });
  const dos=deTriangulos([...quad([-.5,0,.5],[.5,0,.5],[.5,1,0],[-.5,1,0]),...quad([.5,0,-.5],[-.5,0,-.5],[-.5,1,0],[.5,1,0]),-.5,0,-.5,-.5,0,.5,-.5,1,0,.5,0,.5,.5,0,-.5,.5,1,0]);
  { const p=dos.attributes.position, uv=dos.attributes.uv; for(let i=0;i<p.count;i++) uv.setXY(i,p.getX(i)+.5,p.getY(i)); }
  inst(dos,std({map:tZinc,roughness:.7}),techosA,(im,[x,z,w,h,d,a],i)=>{ im.setMatrixAt(i,matriz.compose(V(x,h-.02,z),cuat.setFromAxisAngle(uy,-a),V(w+.5,1+rnd()*1.1,d+.9))); im.setColorAt(i,col.set(zinc[(rnd()*zinc.length)|0]).multiplyScalar(.75+rnd()*.35)); });
  inst(cajaB,std({map:texLosa(),color:'#ffffff'}),techosP,(im,[x,z,w,h,d,a],i)=>{ im.setMatrixAt(i,matriz.compose(V(x,h-.05,z),cuat.setFromAxisAngle(uy,-a),V(w+.2,.35,d+.3))); im.setColorAt(i,col.set(placa[(rnd()*placa.length)|0]).multiplyScalar(1.3+rnd()*.3)); });
  // tanques de agua
  inst(new THREE.CylinderGeometry(.55,.6,1.2,8),std({}),techosP.filter((_,i)=>i%2),(im,[x,z,w,h],i)=>{ im.setMatrixAt(i,matriz.makeTranslation(x+w*.2,h+.9,z)); im.setColorAt(i,col.set(rnd()<.6?'#1d1f22':'#3f6fa0')); });
  [[-150,-162,20,9,34],[-95,218,22,13,34],[35,215,30,10,24],[-22,178,24,9,20],[-190,-185,18,16,20],[120,255,20,17,24],[178,286,18,14,40]].forEach(([x,z,w,h,d])=>edif.push([x,z,w,h,d,z>0?Math.atan(.39):0]));
  inst(cajaB,mEd,edif,(im,[x,z,w,h,d,a],i)=>{ im.setMatrixAt(i,matriz.compose(V(x,0,z),cuat.setFromAxisAngle(uy,-a),V(w,h,d))); im.setColorAt(i,col.set(['#cfcbc2','#c2bbae','#b3ada3','#b0917a'][i%4])); });

  const hoja=['#5d6f3d','#526638','#697843','#4a5d35','#727b42','#43583a'];
  const siembra=(g,l)=>inst(g,mHoja,l,(im,[x,z,h,w],i)=>{ im.setMatrixAt(i,matriz.compose(V(x,-.1,z),cuat.setFromAxisAngle(uy,rnd()*TAU),V(w,h,w))); im.setColorAt(i,col.set(hoja[(rnd()*hoja.length)|0]).multiplyScalar(.72+rnd()*.4)); });
  // ningún árbol encima de las pantallas del estadio (la copa abarca ~0.6 del ancho a cada lado)
  for(const p of MED.pantallas||[]) for(let i=cerca.length-1;i>=0;i--){ const [x,z,,w]=cerca[i]; if(Math.hypot(x-p.x,z-p.z)<w*.6+7) cerca.splice(i,1); }
  // frente a las persianas del acceso norte no hay árboles; se encogen en vez de borrarse para no cambiar el azar del resto
  if(MED.acceso_norte) for(const c of cerca) if(c[0]>-25&&c[0]<-4&&c[1]<-116) c[2]=c[3]=.001;
  // modo liviano: menos hojas y más grandes, la copa cubre lo mismo (con .38 los árboles eran 0.74 millones de triángulos en el celular;
  // en el S21 FE quitar los árboles subía la vista aérea de 10 a 24 cuadros/s: las hojas pequeñas y encimadas se pintan varias veces)
  // básico: además, copas de 4 bolas en vez de 9 y la mitad de los árboles del barrio
  const fh=basico?.06:liviano?.09:1, ft=1/Math.sqrt(fh), A=(n,t,sd,det)=>arbol(Math.round(n*fh),t*ft,sd,det&&!basico);
  const grandes=cerca.filter(a=>a[3]>12.5), ch=cerca.filter(a=>a[3]<=12.5); siembra(A(7000,.0125,12,true),grandes); siembra(A(1500,.025,3,true),ch.filter((_,i)=>i%2)); siembra(A(1500,.026,8,true),ch.filter((_,i)=>!(i%2))); siembra(A(130,.062,5,false),basico?barrio.filter((_,i)=>!(i%2)):barrio);
  if(liviano) world.children.forEach(o=>{ if(o.material===mHoja) o.receiveShadow=false; });   // liviano: las hojas no calculan sombra encima (la copa ya es más oscura abajo); sí la echan al piso
  // palmas junto a la plaza de toros
  { const fr=[]; for(let i=0;i<13;i++){ const g=new THREE.PlaneGeometry(1,1,2,7).toNonIndexed(), p=g.attributes.position; for(let k=0;k<p.count;k++){ const u=p.getX(k), v=p.getY(k)+.5; p.setXYZ(k,u*1.1*(1-v*.8),1.1*v-2.3*v*v-Math.abs(u)*.5,v*3.4); } g.rotateX(-(i%3)*.28); g.rotateY(i/13*TAU+rnd()*.3); fr.push(g); }
    const cg=mergeGeometries(fr); cg.computeVertexNormals(); const pal=[[108,62],[104,74],[111,50],[107.2,107.5],[112,122],[118,40],[150,12],[160,18],[172,8],[140,165]], tr=new THREE.CylinderGeometry(.16,.26,1,7).translate(0,.5,0);
    inst(tr,std({color:'#83786a'}),pal,(im,[x,z],i)=>im.setMatrixAt(i,matriz.compose(V(x,0,z),cuat.identity(),V(1,9+(i%4),1)))); inst(cg,std({color:'#4c6b2c',side:THREE.DoubleSide}),pal,(im,[x,z],i)=>im.setMatrixAt(i,matriz.compose(V(x,9+(i%4),z),cuat.setFromAxisAngle(uy,i),V(1,1,1)))); }

  /* ============================ carros ============================ */
  let transcaribe=null, carros=null, motos=null, accidente=null; const semaforo=crearSemaforo({world,MED,enAv,basico});
  { const L=[]; const paint=['#e8e8e6','#e8e8e6','#c9cbcd','#8d9094','#2b2d30','#1a1b1d','#a01f1f','#27476e','#c9cbcd','#5b6167','#e8e8e6','#d9b21c'];
    const est=(z0,z1,x,p,ry=0)=>{ for(let z=z0;z<z1;z+=2.6) if(rnd()<p) L.push([x+(rnd()-.5)*.4,z+1.3,ry+(rnd()<.5?Math.PI:0)]); };
    est(-101,-67,-93.6,.45); est(-101,-67,-98.6,.35); est(-98,-45,-109.5,.5); est(-98,-45,-114.6,.4); est(-98,-37,-123.6,.35); for(let x=-128;x<-80;x+=2.6) if(rnd()<.35) L.push([x+1.3,-111.2,Math.PI/2]);
    for(let i=0;i<5;i++) L.push([-102-i*3.1,30.5,Math.PI/2]); for(let i=0;i<8;i++) L.push([-80-(7-i)*1.15,56+i*2.9,.15]);
    for(let i=0;i<9;i++) if(rnd()<.8) L.push([-115+i*2.5+1,54+i*1.9,.6]);
    const enCalle=L.length;
    const [C1,C2]=MED.avenida.carriles; for(const [d,sobra] of [[-C2,1],[-C2],[-C1],[C1],[C2],[C2,1]]) for(let x=-215;x<405;x+=10+rnd()*38){ const [px,pz,a]=enAv(x,d); L.push([px,pz,-a+(d<0?Math.PI:0),d,sobra]); }   // por la derecha, en dos carriles; los que sobran solo le dan variedad al tráfico
    for(let x=-215;x<405;x+=14+rnd()*50) L.push([x,-133+(rnd()<.5?2.1:-2.1),rnd()<.5?0:Math.PI]); for(let z=-280;z<40;z+=16+rnd()*40) L.push([-142+(rnd()<.5?2.2:-2.2),z,Math.PI/2]);
    const V=MED.trafico, lista=L.map(([x,z,a,d,sobra],i)=>{ const c=paint[(rnd()*paint.length)|0], taxi=c==='#d9b21c'; return { x, z, a, color:taxi?'#f2b705':c, taxi, via:d!==undefined&&V?d:0, marcha:i>=enCalle, sobra }; }).filter(c=>V||!c.sobra);
    const dc=crearDollarcity({world,MED,noche,basico}); if(dc) dc.carros.forEach(([x,z,a],i)=>lista.push({x,y:.07,z,a,color:['#c4c7c9','#eceded','#e8e8e6'][i]}));
    const CH=trancon?.choque, lento=CH?(x,s)=>s===CH.sentido&&x>CH.x[0]-14&&x<CH.x[1]+14?5:1e9:null;   // junto al choque los carros van despacio, mirando
    carros=crearCarros({world,lista,noche,liviano,basico,enAv,trafico:V,semaforo,lento});
    const bus=(x,z,a,c1,c2)=>{ const p=(m,g)=>{ g.rotateY(a); g.translate(x,0,z); pon(m,g); }; p(std({color:c1,roughness:.4}),new THREE.BoxGeometry(11.5,2.7,2.5).translate(0,1.85,0)); p(MT.vidrio,new THREE.BoxGeometry(10.8,.95,2.54).translate(0,2.35,0)); p(std({color:c2,roughness:.4}),new THREE.BoxGeometry(11.54,.5,2.53).translate(0,.95,0)); for(const u of [-3.7,3.6]) p(MT.negro,new THREE.BoxGeometry(.95,.95,2.56).translate(u,.48,0)); };
    bus(-95,-86,0,'#e4e4e0','#b3262b'); bus(-93.5,42,Math.PI/2-.35,'#ecece8','#3f8a45');
    transcaribe=crearTranscaribe({world,MED,enAv,noche,semaforo,estaciones:ESTACIONES,trancon,liviano,basico});
    motos=crearMotos({world,MED,enAv,noche,carros,transcaribe,semaforo,trancon,liviano,basico});
    if(trancon){ accidente=crearAccidente({world,MED,enAv,motos,trancon,liviano,basico}); if(motos) transcaribe?.conMotos(motos.motos); } }

  /* ============================ horizonte ============================ */
  { const n=ruido(256,4,5,55), cerro=(x,z,sx,sy,sz,ry)=>{ const g=new THREE.PlaneGeometry(2,2,70,40); g.rotateX(-Math.PI/2); const p=g.attributes.position; for(let i=0;i<p.count;i++){ const a=p.getX(i), b=p.getZ(i), d=Math.max(0,1-a*a)*Math.max(0,1-b*b); p.setY(i,Math.pow(d,1.3)*(.55+n[(((b+1)*127)|0)*256+(((a+1)*127)|0)]*.9)-.02); } g.computeVertexNormals(); const m=new THREE.Mesh(g,std({color:'#4c5c3a'})); m.scale.set(sx,sy,sz); m.position.set(x,-3,z); m.rotation.y=ry; world.add(m); };
    cerro(-3100,-1480,1500,190,620,.35); cerro(4200,3400,2600,120,900,-.6); cerro(5200,900,1600,90,1800,0);
    const agua=std({color:'#476a7c',roughness:.22,metalness:.15}); const cien=new THREE.Mesh(new THREE.CircleGeometry(1,64),agua); cien.rotation.x=-Math.PI/2; cien.scale.set(3600,1250,1); cien.position.set(-300,.4,-2500); world.add(cien);
    const mar=new THREE.Mesh(new THREE.PlaneGeometry(14000,36000),agua); mar.rotation.x=-Math.PI/2; mar.position.set(-13600,.6,0); world.add(mar);
    const T=[]; for(let i=0;i<70;i++) T.push([-6350+(rnd()-.5)*700,830+(i-35)*30,40+rnd()*130]); for(let i=0;i<70;i++){ const a=(-20+rnd()*75)*DEG, d=1300+rnd()*2400; T.push([Math.cos(a)*d,Math.sin(a)*d,18+rnd()*45]); }
    inst(cajaB,mEd,T,(im,[x,z,h],i)=>{ im.setMatrixAt(i,matriz.compose(V(x,0,z),cuat.setFromAxisAngle(uy,rnd()),V(18+rnd()*14,h,18+rnd()*14))); im.setColorAt(i,col.set('#e9e6e0')); },false); }

  // las vías siguen más allá del suelo pintado
  { const cinta=(x0,x1,d0,d1,y,c,f=zAv)=>{ const pos=[]; for(let x=x0;x<x1;x+=20){ const e=Math.min(x+20,x1), z=q=>f(q); pos.push(...quad([x,y,z(x)+d1],[e,y,z(e)+d1],[e,y,z(e)+d0],[x,y,z(x)+d0])); } const m=new THREE.Mesh(deTriangulos(pos),std({color:c,side:THREE.DoubleSide})); m.receiveShadow=true; world.add(m); };
    for(const [a,b] of [[-880,-230],[410,1090]]){ cinta(a,b,-25,25,-.2,'#7d665b'); } }

  /* barrio lejano: cajas y copas mínimas que se pierden en la bruma */
  { const C=[], A=[]; for(let i=0;i<17000;i++){ const a=rnd()*TAU, d=590+Math.pow(rnd(),1.5)*1350, x=cx+Math.cos(a)*d, z=Math.sin(a)*d; if(z<-1250||cercaDe(x,z)||Math.abs(dAv(x,z))<24) continue; (i%5<3?C:A).push([Math.round(x/11)*11+rnd()*2,Math.round(z/15)*15+rnd()*3]); }
    const tercio=l=>basico?l.filter((_,i)=>i%3===0):l;   // básico: un tercio del barrio lejano, igual se pierde en la bruma
    inst(cajaB,std({}),tercio(C),(im,[x,z],i)=>{ im.setMatrixAt(i,matriz.compose(V(x,-.6,z),cuat.setFromAxisAngle(uy,z>0?-Math.atan(.39):0),V(8+rnd()*4,3.5+rnd()*rnd()*7,10+rnd()*4))); im.setColorAt(i,col.set(rnd()<.45?zinc[(rnd()*8)|0]:muros[(rnd()*12)|0]).multiplyScalar(.7+rnd()*.25)); },false);
    const co=new THREE.IcosahedronGeometry(1,liviano?0:1); co.translate(0,.7,0); /* liviano: copas lejanas más simples, igual quedan en la bruma */inst(co,std({}),tercio(A),(im,[x,z],i)=>{ im.setMatrixAt(i,matriz.compose(V(x,0,z),cuat.setFromAxisAngle(uy,i),V(4+rnd()*4,3+rnd()*2.6,4+rnd()*4))); im.setColorAt(i,col.set(hoja[i%6]).multiplyScalar(.5+rnd()*.25)); },false); }

  /* ============================ volcado y noche ============================ */
  for(const [m,l] of lote){ const me=new THREE.Mesh(mergeGeometries(l.map(g=>{ if(!g.attributes.normal) g.computeVertexNormals(); return g; })),m); me.castShadow=me.receiveShadow=true; world.add(me); }
  const [gc,gg]=lienzo(64); const gr=gg.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(.1,'rgba(255,255,255,.75)'); gr.addColorStop(.28,'rgba(255,255,255,.16)'); gr.addColorStop(1,'rgba(255,255,255,0)'); gg.fillStyle=gr; gg.fillRect(0,0,64,64); const tG=tex(gc,false);
  const brillo=(p,c,size)=>{ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); const o=new THREE.Points(g,new THREE.PointsMaterial({map:tG,color:c,size,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending})); o.frustumCulled=false; world.add(o); return o; };
  // charcos de luz bajo los postes
  const charco=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:tG2(),color:'#e8a55c',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),luces.length/3);
  for(let i=0;i<luces.length/3;i++) charco.setMatrixAt(i,matriz.compose(V(luces[i*3],.06,luces[i*3+2]),cuat.identity(),V(40,1,40))); charco.frustumCulled=false; world.add(charco);
  function tG2(){ const [c,g]=lienzo(128), q=g.createRadialGradient(64,64,0,64,64,64); q.addColorStop(0,'rgba(255,255,255,.5)'); q.addColorStop(.25,'rgba(255,255,255,.26)'); q.addColorStop(.55,'rgba(255,255,255,.07)'); q.addColorStop(.8,'rgba(255,255,255,.012)'); q.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=q; g.fillRect(0,0,128,128); return tex(c,false); }
  const halos=[brillo(luces,'#ffd9a0',7),brillo(ptsCasa,'#ffbf73',2.6),brillo(plaza.blancas,'#f4f6ff',6),brillo(plaza.calidas,'#ffa040',4.5)];
  return { hora(P){ halos.forEach(o=>{ o.material.opacity=P.city; o.visible=P.city>0; }); charco.material.opacity=P.city>.9?.6:P.city*.25; charco.visible=P.city>0; }, telas:[...calles.telas,...(rejas?rejas.telas:[]),...plaza.telas,...(transcaribe?transcaribe.telas:[]),...(carros?carros.telas:[]),...(motos?motos.telas:[]),...(accidente?accidente.telas:[]),...(estacion?estacion.telas:[])], estacion, transcaribe, carros, motos, accidente, semaforo, enAv, eventos:plaza.eventos, plaza, arboles:cerca.length+barrio.length, casas:casas.length };
}
