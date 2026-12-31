// El choque de motos en el carril de Transcaribe, para grabar: solo sale con ?trancon en el enlace.
// Un mototaxi quedó tirado de lado y la moto con la que se chocó, atravesada. El mototaxista y el otro discuten a manotazos (sin golpes),
// el parrillero quedó sentado en el piso agarrándose la rodilla, esperando la ambulancia, y los curiosos graban con el celular. Nadie sangra.
// El Transcaribe de ese sentido se queda parado detrás (transcaribe.js) y las motos pasan de a una, pegadas al separador (motos.js).
// Sitio en plano/medidas.json, "trancon". Se arma en un marco propio: +X hacia donde va ese sentido, +Z hacia el andén, en metros.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { forma } from './motos.js';

const CAMISA=2, CASCO=3, FARO=4, PANTALON=6;   // como en motos.js: la pieza toma la camisa, el casco o el pantalón de cada quien
const V=(...a)=>new THREE.Vector3(...a), Y=V(0,1,0);

/* ---- piezas con color por vértice, como los motociclistas: +X al frente, los pies en y=0 ---- */
function piezas(f){
  const L=[], col=new THREE.Color(), q=new THREE.Quaternion(), n=f>1?8:5;
  const pon=(g,c,parte=0)=>{ g=g.index?g.toNonIndexed():g; g.deleteAttribute('uv'); const k=g.attributes.position.count, C=new Float32Array(k*3), P=new Float32Array(k).fill(parte); col.set(c); for(let i=0;i<k;i++) col.toArray(C,i*3); g.setAttribute('color',new THREE.BufferAttribute(C,3)); g.setAttribute('parte',new THREE.BufferAttribute(P,1)); L.push(g); };
  const miembro=(a,b,r,c,p=0)=>{ const A=V(...a), B=V(...b), d=B.clone().sub(A), l=d.length(); pon(new THREE.CapsuleGeometry(r,l,f>1?2:1,n).applyQuaternion(q.setFromUnitVectors(Y,d.normalize())).translate(...A.add(B).multiplyScalar(.5).toArray()),c,p); };
  const bola=(x,y,z,a,b,c,color,p=0)=>pon(new THREE.SphereGeometry(1,f>1?12:7,f>1?8:5).scale(a,b,c).translate(x,y,z),color,p);
  const caja=(x,y,z,a,b,c,color,p=0,giro=0)=>pon(new THREE.BoxGeometry(a,b,c).rotateY(giro).translate(x,y,z),color,p);
  const hecho=()=>{ const g=mergeGeometries(L.splice(0)); g.computeBoundingSphere(); return g; };
  return { f, pon, miembro, bola, caja, hecho };
}
// cabeza centrada en (x,y): con casco (su color lo pone cada quien) o con pelo
function cabeza(k,x,y,piel,casco,agacha=0){
  k.miembro([x-.03-agacha*.5,y-.22,0],[x-agacha*.2,y-.1,0],.05,piel);
  if(casco){ k.bola(x+.045,y,0,.145,.15,.13,'#fff',CASCO); k.bola(x+.085,y-.005,0,.118,.066,.112,'#0b0d10'); }
  else { k.bola(x+.01,y-.02,0,.1,.12,.095,piel); k.bola(x-.012,y+.03,0,.106,.09,.1,'#17120e'); }
}
function torso(k,x,y,inclina){ k.pon(new THREE.CapsuleGeometry(.135,.27,k.f>1?3:1,k.f>1?11:7).scale(.86,1,1.22).translate(0,.225,0).rotateZ(-Math.atan2(inclina,.46)).translate(x,y,0),'#fff',CAMISA); }
function pierna(k,H,K,F){ k.miembro(H,K,.078,'#fff',PANTALON); k.miembro(K,F,.058,'#fff',PANTALON); k.bola(F[0]+.05,F[1]-.04,F[2],.12,.05,.055,'#e4e4e2'); }
function brazo(k,H,C,M,piel){ const m=H.map((v,i)=>v+(C[i]-v)*.72); k.miembro(H,m,.056,'#fff',CAMISA); k.miembro(m,C,.042,piel); k.miembro(C,M,.038,piel); k.bola(...M,.042,.046,.04,piel); }
const HOMBRO=[-.01,1.35,.165];   // de pie
// de pie: brazos 'sueltos', 'graba' (los dos sostienen el celular frente a la cara), 'graba1' (con una mano) o ninguno (van aparte, para moverlos)
function dePie(f,piel,casco,brazos){
  const k=piezas(f); for(const s of [1,-1]) pierna(k,[0,.9,s*.09],[.02,.48,s*.1],[0,.08,s*.1]);
  torso(k,0,.92,0); cabeza(k,-.01,1.58,piel,casco);
  const suelto=s=>brazo(k,[HOMBRO[0],HOMBRO[1],s*HOMBRO[2]],[0,1.08,s*.2],[.03,.83,s*.2],piel);
  const cel=(x,y,z)=>{ k.caja(x,y,z,.014,.15,.075,'#141618'); k.caja(x-.009,y,z,.004,.13,.062,'#fff',FARO); };   // la pantalla mira a quien graba
  if(brazos==='sueltos'){ suelto(1); suelto(-1); }
  if(brazos==='graba'){ brazo(k,[HOMBRO[0],HOMBRO[1],HOMBRO[2]],[.17,1.18,.21],[.3,1.42,.06],piel); brazo(k,[HOMBRO[0],HOMBRO[1],-HOMBRO[2]],[.16,1.17,-.2],[.3,1.41,-.04],piel); cel(.325,1.47,.01); }
  if(brazos==='graba1'){ brazo(k,[HOMBRO[0],HOMBRO[1],HOMBRO[2]],[.2,1.2,.24],[.34,1.47,.1],piel); suelto(-1); cel(.365,1.52,.1); }
  return k.hecho();
}
// un brazo suelto, con el hombro en el origen, para mover; lado 1 el derecho
function brazoSuelto(f,piel,lado){ const k=piezas(f); brazo(k,[0,0,0],[.06,-.26,lado*.04],[.27,-.22,lado*.02],piel); return k.hecho(); }
// el parrillero sentado en el piso: una pierna estirada y la otra doblada, con las dos manos en la rodilla; el origen va en la cola
function sentado(f,piel){
  const k=piezas(f); pierna(k,[0,.15,-.09],[.42,.13,-.13],[.82,.09,-.15]); pierna(k,[0,.15,.09],[.3,.47,.12],[.52,.08,.13]);
  torso(k,-.02,.1,.22); cabeza(k,.25,.74,piel,false,.12);
  brazo(k,[.19,.53,.165],[.24,.36,.26],[.29,.45,.17],piel); brazo(k,[.19,.53,-.165],[.33,.4,-.08],[.31,.47,.06],piel);
  return k.hecho();
}
// pedazos regados: plástico de las dos motos, un direccional, el espejo y el casco del parrillero
function regados(f,rnd){
  const k=piezas(f), color=['#b3151b','#b3151b','#d9dcdd','#d9dcdd','#15181c','#e8941c'];
  for(let i=0;i<(f>1?26:14);i++){ const a=rnd()*Math.PI*2, r=Math.sqrt(rnd())*2.6, w=.04+rnd()*.16; k.caja(-1+Math.cos(a)*r*1.3,.012,3.5+Math.sin(a)*r*.55,w,.016,w*(.3+rnd()*.7),color[i%color.length],0,rnd()*3); }
  k.miembro([1.6,.02,4.6],[1.75,.03,4.72],.008,'#141516'); k.bola(1.78,.04,4.75,.075,.03,.05,'#141516');
  k.bola(2.4,.13,4.35,.145,.13,.15,'#e9e9e6'); k.bola(2.47,.08,4.35,.1,.06,.11,'#0b0d10');
  return k.hecho();
}

export function crearAccidente({world, MED, enAv, motos, trancon, liviano=false, basico=false}){
  const C=trancon?.choque; if(!C||!motos?.material) return null;
  const mat=motos.material, f=basico||liviano?1:2, s=C.sentido, xm=(C.x[0]+C.x[1])/2, g=new THREE.Group(); g.name='accidente';
  { const [px,pz,a]=enAv(xm,0); g.position.set(px,0,pz); g.rotation.y=-a+(s<0?Math.PI:0); }   // el marco: el centro del choque, sobre el eje de la avenida, mirando hacia donde va ese sentido
  let semilla=31; const rnd=()=>((semilla=Math.imul(semilla^semilla>>>15,1|semilla)+0x6D2B79F5|0)>>>0)/4294967296;
  // cada pieza es una sola instancia con el material de las motos: trae su pintura, su camisa, su pantalón y su casco
  const pieza=(geo,{pinta='#b3151b',camisa='#e9e6df',jean='#2b3a55',casco=.03}={},x=0,z=0,rumbo=0,padre=g)=>{ const im=new THREE.InstancedMesh(geo,mat,1), c=new THREE.Color(camisa), j=new THREE.Color(jean);
    im.setMatrixAt(0,new THREE.Matrix4()); im.setColorAt(0,new THREE.Color(pinta)); geo.setAttribute('ropa',new THREE.InstancedBufferAttribute(new Float32Array([c.r,c.g,c.b,casco]),4)); geo.setAttribute('jean',new THREE.InstancedBufferAttribute(new Float32Array([j.r,j.g,j.b]),3));
    im.position.set(x,0,z); im.rotation.y=-rumbo; im.frustumCulled=false; im.receiveShadow=true; im.raycast=()=>{}; padre.add(im); return im; };
  // la moto en el piso: se acuesta sobre un costado y se sube hasta que nada quede enterrado
  const acostada=(tipo,giro)=>{ const q=forma(tipo,f,false).rotateX(giro); q.computeBoundingBox(); return q.translate(0,-q.boundingBox.min.y,0); };
  const sombras=[];   // [x, z, rumbo, largo, ancho]
  const PIEL=['#8a5a3c','#6b4429','#a8714c','#5c3b25','#7a4e33'];

  /* las dos motos y lo regado */
  pieza(acostada('trabajo',1.36),{pinta:'#b3151b'},1,3.1,.6); sombras.push([1,3.1,.6,2.4,1.5]);
  pieza(acostada('automatica',-.13),{pinta:'#1d3f8f'},-2.6,4.1,-1.05); sombras.push([-2.6,4.1,-1.05,2.2,1]);
  pieza(regados(f,rnd),{});

  /* el parrillero, sentado, mirando hacia donde venía */
  const parrillero=new THREE.Group(); parrillero.position.set(3,0,1.9); parrillero.rotation.y=.45; g.add(parrillero);
  pieza(sentado(f,PIEL[2]),{camisa:'#7fa8c9',jean:'#26282b'},0,0,0,parrillero); sombras.push([3.3,1.9,-.45,1.3,.8]);

  /* los que discuten: el cuerpo quieto y los brazos aparte, que cambian de gesto a cada rato */
  const pelean=[];
  for(const [x,z,camisa,jean,casco,piel] of [[-.4,1.95,'#e8c21c','#1c2433',.03,PIEL[0]],[.95,1.15,'#c4231f','#2b3a55',.75,PIEL[3]]]){
    const p=new THREE.Group(); p.position.set(x,0,z); g.add(p); pieza(dePie(f,piel,casco,null),{camisa,jean,casco},0,0,0,p); sombras.push([x,z,0,.75,.55]);
    const brazos=[1,-1].map(l=>{ const b=pieza(brazoSuelto(f,piel,l),{camisa,jean},HOMBRO[0],l*HOMBRO[2],0,p); b.position.y=HOMBRO[1]; b.rotation.order='YXZ'; return {b,l,sube:0,abre:0,t:0,qs:0,qa:0}; });
    pelean.push({p,brazos,t:0,giro:0,qg:0,fase:rnd()*9});
  }
  const [A,B]=pelean; for(const [p,o] of [[A,B],[B,A]]) p.mira=Math.atan2(o.p.position.z-p.p.position.z,o.p.position.x-p.p.position.x);   // se miran de frente

  /* los curiosos, grabando; dos se bajaron de la moto con el casco puesto */
  const curiosos=[];
  for(const [x,z,brazos,camisa,jean,casco,piel] of [[-3.6,.55,'graba','#2b2f33','#4a5a70',0,PIEL[1]],[4.9,.85,'graba1','#3f7f56','#7a6a52',.35,PIEL[4]],[1.9,.2,'graba','#e9e6df','#1c2433',0,PIEL[0]],[-5.4,1.7,'sueltos','#d77a2a','#2b3a55',.75,PIEL[2]]]){
    const mira=Math.atan2(3-z,0-x), p=pieza(dePie(f,piel,casco,brazos),{camisa,jean,casco:casco||.03},x,z,mira);
    sombras.push([x,z,0,.75,.55]); curiosos.push({p,mira,fase:rnd()*9});
  }
  /* las motos de los que se pararon a mirar, ya pasado el choque */
  pieza(forma('trabajo',f),{pinta:'#15181c',camisa:'#1f3f7d',jean:'#26282b',casco:.03},7.5,2.4,.25); sombras.push([7.5,2.4,.25,2.4,1]);
  pieza(forma('automatica',f),{pinta:'#d9dcdd',camisa:'#c4231f',jean:'#4a5a70',casco:.75},9.2,3.9,-.15); sombras.push([9.2,3.9,-.15,2.3,1]);

  /* sombra suave debajo de cada cosa */
  let tela; { const c=document.createElement('canvas'); c.width=64; c.height=32; const q=c.getContext('2d'); q.filter='blur(4px)'; q.fillStyle='#000'; q.beginPath(); q.ellipse(32,16,24,8,0,0,Math.PI*2); q.fill();
    const piso=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,opacity:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),sombras.length), M=new THREE.Matrix4(), Q=new THREE.Quaternion();
    sombras.forEach(([x,z,r,l,w],i)=>piso.setMatrixAt(i,M.compose(V(x,.05,z),Q.setFromAxisAngle(Y,-r),V(l,1,w)))); piso.frustumCulled=false; piso.raycast=()=>{}; g.add(piso); tela=piso; }

  world.add(g);
  /* gestos: cada brazo salta a otro cada medio segundo, más o menos (manotazos al aire); el cuerpo se ladea y se echa adelante */
  const GESTOS=[[.15,.05],[1.25,.15],[1.7,.1],[.9,.85],[2.1,.35],[.5,.4],[1.45,.6]];
  let t=0;
  function anima(dt){ t+=dt; const k=Math.min(1,dt*12);
    for(const q of pelean){ q.t-=dt; if(q.t<0){ q.t=.6+rnd()*1.4; q.qg=(rnd()-.5)*.5; }
      q.giro+=(q.qg-q.giro)*Math.min(1,dt*5); q.p.rotation.set(0,-(q.mira+q.giro),-.06-.05*Math.max(0,Math.sin(t*3.1+q.fase)),'YXZ');
      for(const b of q.brazos){ b.t-=dt; if(b.t<0){ b.t=.25+rnd()*.55; const [su,ab]=GESTOS[Math.floor(rnd()*GESTOS.length)]; b.qs=su; b.qa=ab; }
        b.sube+=(b.qs-b.sube)*k; b.abre+=(b.qa-b.abre)*k; b.b.rotation.set(-b.l*b.abre,0,b.sube); } }
    parrillero.rotation.z=-.05-.05*Math.sin(t*2.3);   // se mece del dolor
    for(const c of curiosos) c.p.rotation.y=-(c.mira+.12*Math.sin(t*.7+c.fase)); }
  anima(0);
  return { grupo:g, anima, telas:[tela] };
}
