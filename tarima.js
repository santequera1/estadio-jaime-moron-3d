// Tarima de eventos dentro del ruedo de la plaza de toros: piso, torres de aluminio, techo, parlantes y pantalla.
// Va en el grupo "plaza-eventos": origen en el centro del ruedo, el público mira hacia -Z. Medidas en plano/medidas.json ("plaza_de_toros.eventos").
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function crearTarima({grupo, E, std, noche, caja, basico=false, liviano=false}){
  const lote=new Map(), pon=(m,g)=>{ if(!lote.has(m)) lote.set(m,[]); lote.get(m).push(g); };
  const [W,F]=E.tarima, H=E.tarima_alto, zc=-E.tarima_fondo, z0=zc+F/2, z1=zc-F/2, Y=E.techo_alto, [pw,ph]=E.pantalla;
  const negro=std({color:'#1a1b1e'}), piso=std({color:'#2c2d31',roughness:.6}), tela=std({color:'#0e0f11'}), lona=std({color:'#eceae4',side:THREE.DoubleSide,emissive:'#8fb4ff',emissiveIntensity:0}), foco=std({color:'#dfe8ff',emissive:'#a8c4ff',emissiveIntensity:0}), bocina=std({map:texParlante(),roughness:.8});
  const acero=std({map:texCercha(),transparent:true,alphaTest:.3,side:THREE.DoubleSide,roughness:.45,metalness:.3}), telas=[acero];
  noche.push([lona,.16],[foco,3]);

  /* piso, faldón y escalera */
  pon(negro,caja(W,H,F,0,H/2,zc)); pon(piso,caja(W+.2,.12,F+.2,0,H+.02,zc)); for(let k=0;k<5;k++) pon(negro,caja(1.4,H*(k+1)/6,.32,W/2-1.2,H*(k+1)/12,z0+1.7-k*.32));
  /* cerchas: cuatro láminas caladas por tramo; el dibujo se repite cada metro */
  const cercha=(ax,ay,az,bx,by,bz,g=.45)=>{ const a=new THREE.Vector3(ax,ay,az), d=new THREE.Vector3(bx,by,bz).sub(a), L=d.length(), q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1,0,0),d.clone().normalize());
    for(let k=0;k<(basico?2:4);k++){ const p=new THREE.PlaneGeometry(L,g), uv=p.attributes.uv; for(let i=0;i<uv.count;i++) uv.setX(i,uv.getX(i)*Math.max(1,Math.round(L))); if(!basico) p.translate(0,0,g/2); p.rotateX(k*Math.PI/2); p.applyQuaternion(q); p.translate(a.x+d.x/2,a.y+d.y/2,a.z+d.z/2); pon(acero,p); } };
  const X=W/2+.5, zf=z0+.2, zt=z1-.1;
  for(const s of [-1,1]){ for(const z of [zf,zt]){ cercha(s*X,0,z,s*X,Y+.4,z,.55); pon(negro,caja(1.3,.15,1.3,s*X,.08,z)); } cercha(s*X,Y,zf,s*X,Y,zt); cercha(s*X,Y,zf,s*(X+2),Y,zf); }
  for(const z of [zf,zt]) cercha(-X,Y,z,X,Y,z,.55); cercha(-X,Y-.6,zf+.05,X,Y-.6,zf+.05,.35);
  /* techo de lona a dos aguas, con la culata de adelante */
  { const c=Y+2.1, e=Y+.35, a=X+.7, f=zf+.8, b=zt-.6, t=[]; const q=(...p)=>t.push(...p[0],...p[1],...p[2],...p[0],...p[2],...p[3]);
    q([a,e,f],[a,e,b],[0,c,b],[0,c,f]); q([-a,e,b],[-a,e,f],[0,c,f],[0,c,b]); t.push(-a,e,f,a,e,f,0,c,f, a,e,b,-a,e,b,0,c,b);
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(t,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(t.length/3*2),2)); g.computeVertexNormals(); pon(lona,g); }
  /* telón de fondo y marco de la pantalla */
  const pz=z1+.75, py=H+.55+ph/2; pon(tela,caja(W+.4,Y-.2,.12,0,(Y-.2)/2,z1-.02)); pon(negro,caja(pw+.5,ph+.5,.35,0,py,pz-.2)); for(const s of [-1,1]) pon(negro,caja(.25,.6,.3,s*pw*.35,H+.3,pz-.2));
  /* parlantes: dos columnas colgadas en curva, subgraves en el piso y monitores */
  const n=basico?1:8; for(const s of [-1,1]){ for(let k=0;k<n;k++){ const g=basico?new THREE.BoxGeometry(1.25,4.2,.75):new THREE.BoxGeometry(1.25,.5,.75); g.rotateX(basico?.06:k*k*.007); g.translate(s*(X+1.55),basico?Y-2.8:Y-.95-k*.53,zf+(basico?0:-k*k*.014)); pon(bocina,g); }
    pon(negro,caja(.9,.12,.7,s*(X+1.55),Y-.5,zf)); for(let k=0;k<3;k++) for(let j=0;j<(basico?1:2);j++) pon(bocina,caja(1.25,.72,.95,s*(4.2+k*1.35),.38+j*.74,z0+.75)); }
  if(!basico) for(const x of [-4.5,-1.5,1.5,4.5]) pon(bocina,caja(.75,.38,.5,x,H+.25,z0-.6,0,-.5));
  /* luces de la viga de adelante */
  const focos=[]; for(let k=0;k<8;k++){ const x=-X+1.3+k*(2*X-2.6)/7; pon(negro,caja(.3,.42,.34,x,Y-1,zf+.05,0,.5)); pon(foco,caja(.22,.05,.22,x,Y-1.2,zf-.05,0,.5)); if(k%2) focos.push([x,Y-1.2,zf]); }
  /* valla de contención */
  if(!basico) for(const z of [z0+3.2]) for(let x=-9;x<9;x+=3) cercha(x,.55,z,x+3,.55,z,1.05);

  for(const [m,l] of lote){ const o=new THREE.Mesh(mergeGeometries(l.map(g=>g.index?g.toNonIndexed():g)),m); o.castShadow=m!==acero||!liviano; o.receiveShadow=true; grupo.add(o); }
  /* la pantalla: su imagen la maneja pantalla.js */
  const pantalla=new THREE.Mesh(new THREE.PlaneGeometry(pw,ph),new THREE.MeshBasicMaterial({color:'#000'})); pantalla.name='pantalla'; pantalla.position.set(0,py,pz); grupo.add(pantalla);
  // sobre la tarima también se puede estar parado: devuelve los ojos si el punto (local) cae en el piso
  const encima=p=>Math.abs(p.x)<W/2&&p.z<z0&&p.z>z1&&p.y>H-.2&&p.y<H+1 ? new THREE.Vector3(Math.max(-W/2+.6,Math.min(W/2-.6,p.x)),H+1.7,Math.max(pz+1.2,Math.min(z0-1.2,p.z))) : null;
  const debajo=p=>Math.abs(p.x)<W/2+2.6&&p.z<z0+3.4;   // zona de la tarima: ahí nadie se para en la arena
  return { pantalla, encima, debajo, focos, telas };
}
function lienzo(w,h){ const c=document.createElement('canvas'); c.width=w; c.height=h; return [c,c.getContext('2d')]; }
function textura(c){ const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; t.wrapS=THREE.RepeatWrapping; return t; }
function texCercha(){ const [c,g]=lienzo(128,64); g.strokeStyle='#c9ced4'; g.lineWidth=8; g.beginPath(); g.moveTo(0,5); g.lineTo(128,5); g.moveTo(0,59); g.lineTo(128,59); g.stroke(); g.lineWidth=6; g.beginPath(); g.moveTo(0,59); g.lineTo(64,5); g.lineTo(128,59); g.stroke(); return textura(c); }
function texParlante(){ const [c,g]=lienzo(128,64); g.fillStyle='#232427'; g.fillRect(0,0,128,64); g.fillStyle='#0d0e10'; g.fillRect(5,5,118,54); for(const x of [34,94]){ g.fillStyle='#2f3135'; g.beginPath(); g.arc(x,32,23,0,7); g.fill(); g.fillStyle='#141518'; g.beginPath(); g.arc(x,32,17,0,7); g.fill(); g.fillStyle='#3a3c41'; g.beginPath(); g.arc(x,32,6,0,7); g.fill(); } return textura(c); }
