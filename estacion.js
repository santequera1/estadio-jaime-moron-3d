// Estación Villa Olímpica de Transcaribe, en el centro de la avenida Pedro de Heredia, frente a la plaza de toros. Según fotos:
// dos módulos con taquilla naranja, paredes de persiana, techo gris en arco y rampa cubierta en cada punta, unidos por un pasillo.
// Local de cada módulo: X a lo largo, la entrada en -X; Z hacia los carriles; Y arriba. Metros.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const PISO=.9, ALTO=3.85, RAMPA=9, BAHIA=5;

/* letreros: aviso con el nombre, taquilla, preferencia y ventanilla, en un solo lienzo de 1024 x 512 */
const PIEZA={ aviso:[0,0,1024,190], taquilla:[0,200,400,100], preferencia:[0,310,400,90], ventana:[420,200,300,300] };
function letreros(nombre,aniso){
  const c=document.createElement('canvas'); c.width=1024; c.height=512; const g=c.getContext('2d'); g.textBaseline='middle';
  g.fillStyle='#f0702c'; g.fillRect(0,0,1024,190);
  // el sol y las gaviotas, en blanco
  g.fillStyle='#fff'; g.beginPath(); g.arc(150,118,72,Math.PI*1.02,Math.PI*1.98); g.quadraticCurveTo(170,128,140,112); g.quadraticCurveTo(110,100,78,114); g.fill();
  g.strokeStyle='#f0702c'; g.lineWidth=5; for(const [x,y,s] of [[118,68,1],[150,88,1.6],[172,106,.9]]){ g.beginPath(); g.moveTo(x-18*s,y-4*s); g.quadraticCurveTo(x-6*s,y-8*s,x,y+3*s); g.quadraticCurveTo(x+6*s,y-6*s,x+20*s,y-8*s); g.stroke(); }
  g.fillStyle='#fff'; g.textAlign='center'; g.font='700 34px Archivo, Arial, sans-serif'; g.fillText('TransCaribe',150,152);
  g.textAlign='left'; g.font='800 92px Archivo, Arial, sans-serif'; g.fillText(nombre,270,78,720); g.font='italic 500 38px Archivo, Arial, sans-serif'; g.fillText(`${nombre} Station`,274,152,700);
  g.fillStyle='#77787c'; g.fillRect(0,200,400,100); g.fillStyle='#fff'; g.font='700 56px Archivo, Arial, sans-serif'; g.fillText('TAQUILLA 1',34,242); g.font='italic 500 22px Archivo, Arial, sans-serif'; g.fillText('Ticket booth 1',210,282);
  g.fillStyle='#1477bd'; g.fillRect(0,310,400,90); g.fillStyle='#fff'; g.font='700 44px Archivo, Arial, sans-serif'; g.fillText('PREFERENCIA',30,344); g.font='italic 500 20px Archivo, Arial, sans-serif'; g.fillText('Preference',32,380);
  g.fillStyle='#e6e8e8'; g.fillRect(420,200,300,300); const q=g.createLinearGradient(0,210,0,490); q.addColorStop(0,'#a9bcc4'); q.addColorStop(1,'#7f949c'); g.fillStyle=q; g.fillRect(430,210,280,280); g.fillStyle='#1d2224'; g.fillRect(430,340,280,44);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=aniso; return t;
}
/* una bahía de 5 m de pared: persiana de listones y un vano por donde se sube al bus */
function persiana(aniso){
  const c=document.createElement('canvas'); c.width=512; c.height=256; const g=c.getContext('2d'), m=512/BAHIA;
  g.fillStyle='#5b4a40'; for(let y=8;y<250;y+=15) g.fillRect(0,y,3.25*m,7.5);
  g.fillStyle='#8b9095'; for(const x of [0,.8,1.6,2.4,3.2]) g.fillRect(x*m,0,x===0||x===3.2?.09*m:.045*m,256); g.fillRect(0,0,512,9); g.fillRect(0,247,3.25*m,9);
  g.fillStyle='rgba(150,175,185,.22)'; g.fillRect(3.3*m,9,1.7*m,247);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=THREE.RepeatWrapping; t.anisotropy=aniso; return t;
}

export function crearEstacion({world, MED, enAv, noche, modulos, aniso=8, basico=false}){
  const E=MED.estacion; if(!E) return null;
  const std=o=>new THREE.MeshStandardMaterial({roughness:.8,...o}), V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const M={ naranja:std({color:'#f0702c',roughness:.75,emissive:'#f0702c',emissiveIntensity:0}), concreto:std({color:'#b3afa6',roughness:.95}), piso:std({color:'#8a877f',roughness:.6,emissive:'#ffdcae',emissiveIntensity:0}), metal:std({color:'#8f959a',roughness:.45,metalness:.45}), techo:std({color:'#c3c7c9',roughness:.5,metalness:.25}),
    cielo:std({color:'#8c8f91',roughness:.7,emissive:'#ffdcae',emissiveIntensity:0}), amarillo:std({color:'#e3ab14',roughness:.6}), lona:std({color:'#efe6cd',roughness:.8,side:THREE.DoubleSide}), luz:std({color:'#f4f4ee',emissive:'#fff1d0',emissiveIntensity:0}), oscuro:std({color:'#2c2f32',roughness:.5}) };
  const tl=letreros(E.nombre,aniso), mLetra=std({map:tl,emissiveMap:tl,emissive:'#ffffff',emissiveIntensity:0,roughness:.6}); noche.push([M.luz,2.2],[mLetra,.8],[M.naranja,.2],[M.cielo,.42],[M.piso,.2]);
  const mPared=std({map:persiana(aniso),transparent:true,depthWrite:false,side:THREE.DoubleSide});
  const lote=new Map(), g=new THREE.Group(); g.name='estacion'; let T=new THREE.Matrix4();
  const pon=(m,q)=>{ q=q.index?q.toNonIndexed():q; q.applyMatrix4(T); if(!lote.has(m)) lote.set(m,[]); lote.get(m).push(q); };
  const caja=(m,w,h,d,x,y,z)=>pon(m,new THREE.BoxGeometry(w,h,d).translate(x,y,z));
  // perfil [z,y] estirado de x0 a x1; plano [x,y] estirado de lado a lado
  const largo=(m,p,x0,x1)=>pon(m,new THREE.ExtrudeGeometry(new THREE.Shape(p.map(([z,y])=>new THREE.Vector2(-z,y))),{depth:x1-x0,bevelEnabled:false}).rotateY(Math.PI/2).translate(x0,0,0));
  const barra=(m,a,b,r)=>{ const d=b.clone().sub(a), l=d.length(); pon(m,new THREE.BoxGeometry(l,r,r).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(1,0,0),d.normalize())).translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2)); };
  const cartel=(pz,w,h,x,y,z,ry)=>{ const [a,b,c,d]=PIEZA[pz], q=new THREE.PlaneGeometry(w,h), uv=q.attributes.uv; for(let i=0;i<4;i++) uv.setXY(i,(a+uv.getX(i)*c)/1024,1-(b+(1-uv.getY(i))*d)/512); pon(mLetra,q.rotateY(ry).translate(x,y,z)); };
  const arco=(w,y,f,n,gr)=>{ const p=[]; for(let i=0;i<=n;i++){ const t=i/n*2-1; p.push([t*w,y+f*(1-t*t)]); } return gr===undefined?p:[...p,...p.map(([z,v])=>[z,v-gr]).reverse()]; };
  // baranda de tres tubos entre dos puntos del piso
  const baranda=(a,b)=>{ const l=a.distanceTo(b), n=Math.max(1,Math.round(l/1.8)); for(const h of basico?[.55,1]:[.35,.68,1]) barra(M.metal,a.clone().setY(a.y+h),b.clone().setY(b.y+h),h===1?.06:.04); for(let i=0;i<=n;i++){ const p=a.clone().lerp(b,i/n); caja(M.metal,.07,1,.05,p.x,p.y+.5,p.z); } };
  const n=basico?6:10;

  function modulo(L){
    const h=L/2;
    // plataforma: la base se mete hacia adentro y el borde, con su defensa amarilla, queda en voladizo
    largo(M.concreto,[[-1.3,0],[1.3,0],[1.42,.3],[1.85,.66],[1.85,PISO-.02],[-1.85,PISO-.02],[-1.85,.66],[-1.42,.3]],-h,h); caja(M.piso,L,.03,3.7,0,PISO-.005,0);
    for(const s of [1,-1]){ caja(M.amarillo,L,.2,.09,0,PISO-.12,s*1.89); if(!basico) caja(M.oscuro,L,.015,.1,0,PISO-.12,s*1.895); }
    // techo en arco con cielo raso, que sobresale hacia los carriles
    largo(M.techo,arco(2.95,ALTO+.16,.42,n,.12),-h-1.4,h+.7); largo(M.cielo,[[-2.8,ALTO],[2.8,ALTO],[2.8,ALTO+.1],[-2.8,ALTO+.1]],-h-1.2,h+.5); for(const s of [1,-1]) caja(M.metal,L+2.1,.24,.09,-.35,ALTO+.12,s*2.93);
    caja(M.luz,L-4,.05,.14,1,ALTO-.03,-.35);
    // columnas y persianas, con vanos para subir al bus
    const nb=Math.floor((L-1)/BAHIA), x0=h-nb*BAHIA-.4;
    for(const s of [1,-1]){
      for(let i=0;i<=nb;i++) pon(M.metal,new THREE.CylinderGeometry(.09,.09,ALTO-PISO,basico?6:10).translate(x0+i*BAHIA,(ALTO+PISO)/2,s*1.5));
      const desde=s>0?2:0, w=(nb-desde)*BAHIA, q=new THREE.PlaneGeometry(w,ALTO-PISO), uv=q.attributes.uv; for(let i=0;i<4;i++) uv.setX(i,uv.getX(i)*(nb-desde)); pon(mPared,q.translate(x0+desde*BAHIA+w/2,(ALTO+PISO)/2,s*1.72)); }
    // taquilla naranja a un lado de la entrada
    const tx=-h+.3, tl_=x0+2*BAHIA-tx-.15; caja(M.naranja,tl_,ALTO-PISO,1.6,tx+tl_/2,(ALTO+PISO)/2,1.02);
    cartel('ventana',1.05,1.0,tx-.012,1.93,1.0,-Math.PI/2); cartel('taquilla',1.1,.27,tx-.014,2.65,1.0,-Math.PI/2); cartel('preferencia',1.1,.25,-h+3.4,2.68,-.35,-Math.PI/2); caja(M.metal,.1,.05,.8,tx-.05,1.38,1.0);
    caja(M.metal,.02,.42,.42,tx+tl_-.6,1.4,1.83);   // rejilla
    // aviso con el nombre sobre la entrada
    caja(M.naranja,.1,.68,3.5,-h-.1,3.2,0); cartel('aviso',3.5,.66,-h-.16,3.2,0,-Math.PI/2);
    // torniquetes y bancas
    for(const z of [-1.2,-.62,-.04]){ caja(M.metal,.95,.95,.2,-h+4.6,PISO+.48,z); caja(M.oscuro,.3,.03,.16,-h+4.4,PISO+.97,z); }
    // rampa con baranda y cubierta de lona
    pon(M.concreto,new THREE.ExtrudeGeometry(new THREE.Shape([[-h-RAMPA,0],[-h,0],[-h,PISO],[-h-RAMPA,.04]].map(p=>new THREE.Vector2(...p))),{depth:3.3,bevelEnabled:false}).translate(0,0,-1.65));
    for(const s of [1,-1]){ baranda(V(-h-RAMPA+.2,.05,s*1.5),V(-h-.1,PISO,s*1.5)); for(let i=0;i<4;i++){ const x=-h-.9-i*2.6; pon(M.metal,new THREE.CylinderGeometry(.075,.075,3.4,basico?6:8).translate(x,1.7,s*1.78)); } caja(M.metal,RAMPA-.6,.14,.1,-h-RAMPA/2-.2,3.42,s*1.78); }
    baranda(V(-h-3,PISO*.67,.05),V(-h-.3,PISO*.97,.05));
    largo(M.lona,arco(2.05,3.52,.28,n,.03),-h-RAMPA-.1,-h-.35); for(let i=0;i<(basico?4:8);i++) caja(M.metal,.06,.09,3.6,-h-.9-i*(basico?2.6:1.12),3.5,0);
  }
  const fin=[], mira=[];
  modulos.forEach(([a,b],k)=>{ // de la punta de la rampa al otro extremo, sobre el eje: la avenida se quiebra ahí y así el módulo recto no se sale hacia un carril
    const [px,pz]=enAv(k?b+8.3:a-8.3,0), [qx,qz]=enAv(k?a:b,0), D=Math.hypot(qx-px,qz-pz), ux=(qx-px)/D, uz=(qz-pz)/D, L=D-RAMPA, c=RAMPA+L/2;
    T=new THREE.Matrix4().makeRotationY(Math.atan2(-uz,ux)).setPosition(px+ux*c,0,pz+uz*c); modulo(L); fin.push(V(L/2,0,0).applyMatrix4(T)); mira.push(V(-L/2,0,0).applyMatrix4(T)); });
  // pasillo entre los dos módulos
  { const [p,q]=fin, d=q.clone().sub(p), L=d.length(); T=new THREE.Matrix4().makeRotationY(Math.atan2(-d.z,d.x)).setPosition((p.x+q.x)/2,0,(p.z+q.z)/2);
    largo(M.concreto,[[-1.05,0],[1.05,0],[1.25,PISO],[-1.25,PISO]],-L/2,L/2); for(const s of [1,-1]){ baranda(V(-L/2,PISO,s*1.15),V(L/2,PISO,s*1.15)); for(let i=0;i<=5;i++) pon(M.metal,new THREE.CylinderGeometry(.07,.07,2.6,6).translate(-L/2+1+i*(L-2)/5,PISO+1.3,s*1.2)); }
    largo(M.lona,arco(1.7,3.5,.25,n,.03),-L/2+.5,L/2-.5); }
  let pared=null; for(const [m,l] of lote){ const o=new THREE.Mesh(mergeGeometries(l),m); if(m===mPared) pared=o; o.castShadow=m!==mPared&&m!==mLetra; o.receiveShadow=true; g.add(o); }
  world.add(g); return { grupo:g, telas:[pared], entrada:mira[0] };
}

/* Separadores amarillos entre el carril de los buses y el de los carros; se interrumpen en los pasos de cebra */
export function crearSeparadores({MED, enAv, inst, matriz, cuat, basico=false}){
  const S=MED.estacion?.separadores; if(!S) return;
  const p=[], a=.85, b=.17, h=.17, c=.62, d=.09, cara=(...v)=>{ for(const i of [0,1,2,0,2,3]) p.push(...v[i]); };   // bloque de caras inclinadas, sin fondo
  const A=[[-a,0,b],[a,0,b],[a,0,-b],[-a,0,-b]], B=[[-c,h,d],[c,h,d],[c,h,-d],[-c,h,-d]]; cara(...B); for(let i=0;i<4;i++){ const j=(i+1)%4; cara(A[i],A[j],B[j],B[i]); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.computeVertexNormals();
  const L=[]; for(const s of [1,-1]) for(let x=S.de;x<S.a;x+=S.paso){ if(S.libres.some(([m,n])=>x>m&&x<n)) continue; const [px,pz,an]=enAv(x,s*S.d); L.push([px,pz,-an]); }
  const uy=new THREE.Vector3(0,1,0), uno=new THREE.Vector3(1,1,1), v=new THREE.Vector3();
  inst(g,new THREE.MeshStandardMaterial({color:'#e8b312',roughness:.65}),L,(im,[x,z,r],i)=>im.setMatrixAt(i,matriz.compose(v.set(x,-.02,z),cuat.setFromAxisAngle(uy,r),uno)),false);
}
