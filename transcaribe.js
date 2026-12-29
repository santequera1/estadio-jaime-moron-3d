// Buses de Transcaribe (SITM de Cartagena), con el diseño nuevo: naranja, crema y máscara negra, según fotos de prensa.
// Una sola geometría y un solo material para todos: cada bus cuesta una llamada de dibujo.
// Local del bus: +X el frente, +Z el costado derecho (el de las puertas), a ras de piso. El dibujo va en centímetros.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const NARANJA='#ec6a22', ROJO='#b3291c', CREMA='#ece5d6', NEGRO='#101214', LIMA='#b9c62e';
const ejes=L=>[L/2-2.7, -L/2+3.35];   // eje delantero y trasero
const R_RUEDA=.48, R_ARCO=.58;

/* ============================ dibujo ============================ */
/* Atlas de 2048: los dos costados arriba, frente y espalda abajo, la rueda y los colores lisos a la derecha.
   Tres lienzos con el mismo dibujo: color, brillo (rugosidad y metal) y lo que se enciende de noche */
const ZONA={ der:[0,0,2048,540], izq:[0,544,2048,540], frente:[0,1090,650,800], atras:[660,1090,650,800], rueda:[1320,1090,256,256] };
const LISO={ naranja:[1600,1090], negro:[1680,1090], gris:[1760,1090], caucho:[1840,1090], techo:[1920,1090] };
function pintar(L,W,H,k){
  const T=2048, N=[k,k/2,k/2], c=N.map(q=>{ const e=document.createElement('canvas'); e.width=e.height=T*q; return e; }), G=c.map(e=>e.getContext('2d'));
  G[0].fillStyle=NARANJA; G[1].fillStyle='rgb(0,90,20)'; G[2].fillStyle='#000'; G.forEach((g,i)=>g.fillRect(0,0,T*N[i],T*N[i]));
  let izq=false, ancho=0;
  const zona=(z,w,h)=>{ const [x,y,a,b]=z; ancho=w; G.forEach((g,i)=>g.setTransform(a/w*N[i],0,0,b/h*N[i],x*N[i],y*N[i])); };
  const U=u=>izq?ancho-u:u, h=H*100, Y=v=>h-v;
  // relleno: color, rugosidad 0..1, metal 0..1, luz de noche
  const pinta=(camino,f,rug=.35,met=0,luz='#000')=>G.forEach((g,i)=>{ g.beginPath(); camino(g); g.fillStyle=i===0?f:i===1?`rgb(0,${rug*255|0},${met*255|0})`:luz; g.fill(); });
  const poli=(p,...r)=>pinta(g=>{ p.forEach(([u,v],i)=>g[i?'lineTo':'moveTo'](U(u),Y(v))); g.closePath(); },...r);
  const caja=(u0,u1,v0,v1,rad,...r)=>pinta(g=>g.roundRect(Math.min(U(u0),U(u1)),Y(v1),Math.abs(u1-u0),v1-v0,rad),...r);
  const disco=(u,v,r,...q)=>pinta(g=>g.arc(U(u),Y(v),r,0,Math.PI*2),...q);
  const raya=(p,w,f)=>{ const g=G[0]; g.beginPath(); p.forEach(([u,v],i)=>g[i?'lineTo':'moveTo'](U(u),Y(v))); g.strokeStyle=f; g.lineWidth=w; g.lineCap='round'; g.stroke(); };
  const letra=(t,u,v,tam,f,luz,fuente='700')=>[0,2].forEach(i=>{ if(i&&!luz) return; const g=G[i]; g.font=`${fuente} ${tam}px Archivo, Arial, sans-serif`; g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=i?luz:f; g.fillText(t,U(u),Y(v)); });
  const grad=(v0,v1,...p)=>{ const q=G[0].createLinearGradient(0,Y(v1),0,Y(v0)); p.forEach((e,i)=>q.addColorStop(i/(p.length-1),e)); return q; };
  // vidrio polarizado, con sillas y tubos que apenas se adivinan
  const vidrio=(u0,u1,v0,v1,sillas=true)=>{
    caja(u0,u1,v0,v1,5,grad(v0,v1,'#46555f','#2a343b','#1c2328'),.07,.25,'#4a3b22');
    G.forEach((g,i)=>{ if(i===1) return; g.save(); g.beginPath(); g.roundRect(Math.min(U(u0),U(u1)),Y(v1),Math.abs(u1-u0),v1-v0,5); g.clip();
      if(sillas) for(let u=u0+22;u<u1;u+=74){ g.fillStyle=i?'#17120a':'rgba(12,16,19,.75)'; g.beginPath(); g.roundRect(U(u)-19,Y(v0+46),38,60,8); g.fill(); }
      g.fillStyle=i?'#5a4410':'rgba(205,160,30,.45)'; for(let u=u0+60;u<u1;u+=148) g.fillRect(U(u)-1.5,Y(v1),3,v1-v0);
      if(!i){ g.fillStyle='rgba(205,225,235,.10)'; for(const [d,w] of [[.18,.16],[.42,.05]]){ const a=Math.min(U(u0),U(u1))+(u1-u0)*d, n=(u1-u0)*w; g.beginPath(); g.moveTo(a+50,Y(v1)); g.lineTo(a+50+n,Y(v1)); g.lineTo(a+n-20,Y(v0)); g.lineTo(a-20,Y(v0)); g.fill(); } }
      g.restore(); }); };
  const puerta=(u0,u1)=>{ const m=(u0+u1)/2;
    caja(u0,u1,34,274,4,NEGRO,.4); for(const [a,b] of [[u0+7,m-4],[m+4,u1-7]]){ vidrio(a,b,52,262,false); raya([[a+6,95],[b-6,135],[b-6,190]],3,'#d9a918'); }
    raya([[m,36],[m,272]],1.6,'#000'); caja(u0,u1,31,36,0,'#d8b01c',.6); };

  /* ---- costados ---- */
  const l=L*100, [xd,xt]=ejes(L), ud=l/2+xd*100, ut=l/2+xt*100;
  for(const lado of ['der','izq']){
    izq=lado==='izq'; zona(ZONA[lado],l,h);
    caja(0,l,0,h,0,CREMA,.32);
    // franjas inclinadas: naranja adelante, crema al medio y naranja y rojo atrás
    poli([[l,0],[l,150],[ud+45,150],[ud-75,0]],NARANJA,.32); poli([[ud+45,150],[ud-75,0],[ud-125,0],[ud-5,150]],ROJO,.32);
    poli([[0,0],[0,150],[ut+165,150],[ut+45,0]],NARANJA,.32); poli([[ut+165,150],[ut+45,0],[ut-5,0],[ut+115,150]],ROJO,.32); poli([[ut+190,150],[ut+70,0],[ut+58,0],[ut+178,150]],LIMA,.32);
    poli([[0,150],[150,150],[25,0],[0,0]],ROJO,.32); poli([[168,150],[43,0],[31,0],[156,150]],LIMA,.32);
    caja(0,l,286,h,0,NARANJA,.32); caja(0,l,0,37,0,'#24272a',.7);
    // franja negra de ventanas
    caja(10,l-8,120,288,9,NEGRO,.14,.1);
    const tramos=izq?[[24,190],[198,364],[372,538],[546,712],[720,886],[894,1020],[1030,1168]]:[[24,190],[198,364],[372,538],[716,850],[858,985],[1142,1176]];
    const e=l/1200; for(const [a,b] of tramos) vidrio(a*e,b*e,130,262);
    if(!izq){ puerta(555*e,700*e); puerta(1000*e,1132*e); }
    letra('Transcaribe',(izq?640:775)*e,izq?88:274,izq?42:15,izq?ROJO:'#f1ede4',null,'italic 700');
    if(izq) letra('SISTEMA INTEGRADO DE TRANSPORTE MASIVO',640*e,58,9.5,'#54504a');
    // rejillas del motor, tapas, luces de costado y borde de los arcos
    for(let v=62;v<112;v+=7) caja(28,118,v,v+3.5,1,'#5d1d10',.7);
    raya([[ut+230,40],[ut+230,116],[ut+300,116],[ut+300,40]],.8,'rgba(60,50,40,.5)');
    for(const u of [ut-75,l*.5+(izq?20:165),izq?ud+75:ud-140]) caja(u-7,u+7,72,77,2,'#f0a31c',.3,0,'#a35c08');
    for(const u of [ud,ut]) disco(u,48,R_ARCO*100+5,'#191b1d',.8);
  }
  izq=false;

  /* ---- frente ---- */
  zona(ZONA.frente,260,h);
  caja(0,260,0,h,0,NARANJA,.32);
  pinta(g=>{ g.moveTo(12,Y(104)); g.lineTo(9,Y(282)); g.quadraticCurveTo(12,Y(297),30,Y(298)); g.lineTo(230,Y(298)); g.quadraticCurveTo(248,Y(297),251,Y(282)); g.lineTo(248,Y(104)); g.quadraticCurveTo(130,Y(88),12,Y(104)); },NEGRO,.12,.1);
  caja(17,243,134,260,8,grad(134,260,'#8fa3ae','#5b6b75','#2b343a','#1a2024'),.05,.3,'#33291a');
  caja(17,243,134,150,6,'#15181a',.5); pinta(g=>g.ellipse(182,Y(150),24,9,0,0,Math.PI*2),'#15181a',.5);   // tablero y timón
  caja(28,74,150,196,10,'rgba(18,22,25,.55)',.08,.2,'#1a150d'); caja(160,206,150,200,10,'rgba(18,22,25,.6)',.08,.2,'#1a150d');
  poli([[60,260],[96,260],[52,134],[17,134],[17,140]],'rgba(225,238,245,.10)',.05,.3,'#33291a');
  caja(50,210,268,289,3,'#1c1a12',.25,0,'#120a00'); letra('TRANSCARIBE',130,278,17,'#ffb02e','#ff9a1a','800');
  for(const u of [28,232]) disco(u,279,4.5,'#d8d8d2',.2,.2);
  raya([[128,120],[112,131],[38,139]],2.6,'#050607'); raya([[134,120],[150,131],[222,139]],2.6,'#050607');
  pinta(g=>g.ellipse(130,Y(113),9,6.5,0,0,Math.PI*2),'#c9ced2',.2,.9); pinta(g=>g.ellipse(130,Y(113),6.5,4.2,0,0,Math.PI*2),NEGRO,.3); raya([[124,111],[128,115],[132,111],[136,115]],1.6,'#c9ced2');
  caja(213,226,110,123,1.5,'#1d57b5',.4); letra('♿',219.5,116.5,10,'#fff');
  // sonrisa crema entre las farolas
  pinta(g=>{ g.moveTo(42,Y(96)); g.quadraticCurveTo(130,Y(80),218,Y(96)); g.lineTo(196,Y(66)); g.lineTo(204,Y(30)); g.lineTo(56,Y(30)); g.lineTo(64,Y(66)); },CREMA,.32);
  pinta(g=>{ g.moveTo(74,Y(83)); g.quadraticCurveTo(130,Y(75),186,Y(83)); g.lineTo(178,Y(74)); g.quadraticCurveTo(130,Y(67),82,Y(74)); },'#1b1d1f',.5);
  for(const s of [0,1]){ const u=q=>s?260-q:q;
    poli([[8,97],[28,94],[74,76],[66,66],[22,66],[9,78]].map(([a,b])=>[u(a),b]),'#17191b',.1,.2);
    for(const [a,b,r] of [[21,82,8],[39,78,7],[55,74,5.5]]){ disco(u(a),b,r,'#8d949a',.15,.8,'#6b665a'); disco(u(a),b,r*.66,'#f4f7f8',.08,.2,'#fff6e0'); }
    caja(...(s?[222,248]:[12,38]),44,49,2,'#e9ecea',.2,.2,'#a8a498'); }
  letra('TransCaribe S.A.',130,57,8,'#2a2a2a'); letra('TC22088',130,46,13,'#1a1a1a',null,'800'); caja(0,260,0,28,0,'#24272a',.7);

  /* ---- espalda ---- */
  zona(ZONA.atras,260,h);
  caja(0,260,0,h,0,NARANJA,.32); caja(16,244,180,292,9,NEGRO,.14,.1); vidrio(28,232,190,262,false);
  caja(80,180,268,286,3,'#1c1a12',.25,0,'#120a00'); letra('TRANSCARIBE',130,277,11,'#ffb02e','#ff9a1a','800');
  poli([[34,172],[226,172],[212,62],[48,62]],CREMA,.32); letra('Transcaribe',130,156,22,ROJO,null,'italic 700');
  for(let v=86;v<140;v+=8) caja(62,198,v,v+4,1,'#3a3d40',.6);
  for(const s of [0,1]){ const a=s?232:8, b=s?252:28; caja(a,b,84,166,6,'#2a0d0b',.15,.1); for(const [v,f,z] of [[150,'#d5261c','#ff2a18'],[127,'#e8941c','#5a3206'],[104,'#d5261c','#ff2a18']]) disco((a+b)/2,v,8,f,.12,0,z); }
  letra('TC22088',130,72,12,'#1a1a1a',null,'800'); caja(100,160,42,56,2,'#e8c21c',.5); caja(0,260,0,34,0,'#24272a',.7);

  /* ---- rueda y colores lisos ---- */
  zona(ZONA.rueda,100,100); const rin=(r,f,rg,m)=>pinta(g=>g.arc(50,50,r,0,Math.PI*2),f,rg,m);
  pinta(g=>g.rect(0,0,100,100),'#17181a',.9); rin(47,'#1f2022',.9,0); rin(31,'#0c0d0e',.7,0); rin(29,'#b4b9bd',.3,.75); rin(24,'#8b9195',.35,.75);
  for(let i=0;i<10;i++){ const a=i*Math.PI/5; pinta(g=>g.arc(50+19.5*Math.cos(a),50+19.5*Math.sin(a),2.7,0,Math.PI*2),'#1a1b1c',.8); } rin(12,'#c3c8cb',.3,.8); rin(6,'#6f757a',.4,.7);
  G.forEach((g,i)=>g.setTransform(N[i],0,0,N[i],0,0));
  for(const [n,f,r,m] of [['negro',NEGRO,.45,.1],['gris','#34383b',.7,.1],['caucho','#1a1b1d',.92,0],['techo','#e5641f',.42,0]]) pinta(g=>g.rect(LISO[n][0]-32,LISO[n][1],76,64),f,r,m);
  return c;
}

/* ============================ geometría ============================ */
const uvZona=(z,a,b)=>[(z[0]+a*z[2])/2048, 1-(z[1]+(1-b)*z[3])/2048];
function liso(g,n){ g=g.index?g.toNonIndexed():g; const [u,v]=LISO[n], q=g.attributes.position.count, t=new Float32Array(q*2); for(let i=0;i<q;i++){ t[i*2]=(u+6)/2048; t[i*2+1]=1-(v+32)/2048; } g.setAttribute('uv',new THREE.BufferAttribute(t,2)); return g; }
const cubo=(a,b,c,x,y,z)=>new THREE.BoxGeometry(a,b,c).translate(x,y,z);

function geometria(L,W,H,basico){
  const partes=[], hw=W/2, dF=.45, dT=.18, nF=basico?10:18, nT=basico?6:8, corte=1.15;
  const uv=(x,y,z,nx,ny,nz)=> ny>.6?[(LISO.techo[0]+6)/2048,1-(LISO.techo[1]+32)/2048] : Math.abs(nx)>Math.abs(nz)?(nx>0?uvZona(ZONA.frente,.5-z/2.6,y/H):uvZona(ZONA.atras,.5+z/2.6,y/H)) : nz>0?uvZona(ZONA.der,.5+x/L,y/H):uvZona(ZONA.izq,.5-x/L,y/H);

  /* carrocería: el contorno en planta se apila por alturas [y, cuánto se recoge] */
  const niv=[[.3,0],[corte,0],[1.9,.005],[2.6,.03],[2.86,.055],[3.0,.10],[3.09,.18],[3.15,.32],[3.18,.60]].map(([y,i])=>[y*H/3.2,i]);
  const punta=(n,prof,signo,x0,i)=>{ const p=[]; for(let k=0;k<=n;k++){ const t=k/n*Math.PI, c=Math.cos(t), s=Math.max(0,Math.sin(t)); p.push([x0+signo*prof*Math.sqrt(s),signo*Math.sign(c)*Math.sqrt(Math.abs(c))*(hw-i)]); } return p; };
  const contorno=(y,i)=>{ const f=Math.min(1,Math.max(0,(y-1)/2.1)), atrasa=.2*f*f; return [...punta(nF,dF,1,L/2-dF-i-atrasa,i),...punta(nT,dT,-1,-L/2+dT+i,i)]; };
  const pos=[], ix=[], m=nF+nT+2; niv.forEach(([y,i])=>contorno(y,i).forEach(([x,z])=>pos.push(x,y,z)));
  const iF=nF, iT=m-1;   // tramos rectos: costado izquierdo (tras el frente) y derecho (tras la espalda)
  for(let j=0;j<niv.length-1;j++) for(let k=0;k<m;k++){ const a=j*m+k, b=j*m+(k+1)%m; ix.push(a,b,b+m,a,b+m,a+m); }
  const tope=pos.length/3; pos.push(0,H-.01,0); for(let k=0;k<m;k++) ix.push((niv.length-1)*m+k,(niv.length-1)*m+(k+1)%m,tope);
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(ix); g.computeVertexNormals();
  const N=g.attributes.normal, P=[], Q=[], T=[], va=new THREE.Vector3(), vb=new THREE.Vector3(), vc=new THREE.Vector3();
  for(let t=0;t<ix.length;t+=3){
    const cara=Math.floor(t/6); if(cara<m&&(cara===iF||cara===iT)) continue;   // el tramo bajo de los costados va aparte, con los arcos de las ruedas
    const v=[ix[t],ix[t+1],ix[t+2]], [a,b,c]=v; va.fromArray(pos,a*3); vb.fromArray(pos,b*3).sub(va); vc.fromArray(pos,c*3).sub(va); vb.cross(vc).normalize();
    for(const q of v){ P.push(pos[q*3],pos[q*3+1],pos[q*3+2]); Q.push(N.getX(q),N.getY(q),N.getZ(q)); T.push(...uv(pos[q*3],pos[q*3+1],pos[q*3+2],vb.x,vb.y,vb.z)); }
  }
  const cu=new THREE.BufferGeometry(); cu.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); cu.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3)); cu.setAttribute('uv',new THREE.Float32BufferAttribute(T,2)); partes.push(cu);

  /* costados bajos con los arcos de las ruedas recortados */
  const eje=ejes(L), a0=Math.asin((R_RUEDA-.3)/R_ARCO), x0=-L/2+dT, x1=L/2-dF, y1=niv[1][0], y0=niv[0][0], seg=basico?6:12;
  const s=new THREE.Shape(); s.moveTo(x0,y1); s.lineTo(x0,y0); for(const x of [...eje].sort((a,b)=>a-b)) s.absarc(x,R_RUEDA,R_ARCO,Math.PI+a0,-a0,true); s.lineTo(x1,y0); s.lineTo(x1,y1);
  for(const lado of [1,-1]){ const f=new THREE.ShapeGeometry(s,seg).toNonIndexed(), p=f.attributes.position;
    if(lado<0){ for(let i=0;i<p.count;i+=3){ const x=p.getX(i+1), y=p.getY(i+1); p.setXY(i+1,p.getX(i+2),p.getY(i+2)); p.setXY(i+2,x,y); } f.computeVertexNormals(); }
    for(let i=0;i<p.count;i++){ p.setZ(i,lado*hw); f.attributes.uv.setXY(i,...uv(p.getX(i),p.getY(i),lado*hw,0,0,lado)); } partes.push(f);
    for(const x of eje){
      const tunel=new THREE.CylinderGeometry(R_ARCO,R_ARCO,.4,seg*2,1,true).toNonIndexed(), tp=tunel.attributes.position; for(let i=0;i<tp.count;i+=3){ const q=[tp.getX(i+1),tp.getY(i+1),tp.getZ(i+1)]; tp.setXYZ(i+1,tp.getX(i+2),tp.getY(i+2),tp.getZ(i+2)); tp.setXYZ(i+2,...q); }   // se ve por dentro
      tunel.computeVertexNormals(); partes.push(liso(tunel.rotateX(Math.PI/2).translate(x,R_RUEDA+.02,lado*(hw-.21)),'negro'));
      const n=basico?14:26, llanta=new THREE.CylinderGeometry(R_RUEDA,R_RUEDA,.3,n,1,true).rotateX(Math.PI/2).translate(x,R_RUEDA,lado*(hw-.2)); partes.push(liso(llanta,'caucho'));
      const tapa=new THREE.CircleGeometry(R_RUEDA,n).toNonIndexed(), t=tapa.attributes.uv; for(let i=0;i<t.count;i++) t.setXY(i,...uvZona(ZONA.rueda,t.getX(i),t.getY(i))); if(lado<0) tapa.rotateY(Math.PI); partes.push(tapa.translate(x,R_RUEDA,lado*(hw-.05)));
    } }
  partes.push(liso(cubo(L-1.1,.95,W-.8,0,.76,0),'negro'));

  /* techo: tanques de gas con carenado adelante y aire acondicionado atrás */
  const carena=(xa,xb,alto,w,n)=>{ const c=new THREE.Shape([[xa,0],[xb,0],[xb-.55,alto],[xa+.18,alto]].map(p=>new THREE.Vector2(...p))); partes.push(liso(new THREE.ExtrudeGeometry(c,{depth:w-.16,bevelEnabled:true,bevelSize:.06,bevelThickness:.08,bevelSegments:basico?1:2}).translate(0,H-.08,-(w-.16)/2),n)); };
  carena(.1,4.4,.36,1.95,'techo'); carena(-4.9,-2.4,.2,1.7,'gris');
  /* espejos con su brazo */
  for(const z of [1,-1]){ partes.push(liso(cubo(.3,.05,.05,L/2-.2,2.72,z*1.12),'negro'),liso(cubo(.05,.05,.5,L/2-.06,2.72,z*1.34),'negro'),liso(new THREE.BoxGeometry(.13,.46,.25).rotateY(z*.18).translate(L/2-.05,2.49,z*1.56),'negro')); }
  return mergeGeometries(partes.map(p=>{ p=p.index?p.toNonIndexed():p; for(const k of Object.keys(p.attributes)) if(!['position','normal','uv'].includes(k)) p.deleteAttribute(k); return p; }));
}

/* enAv(x,d) da [x, z, ángulo] a d metros del eje de la avenida. Se conduce por la derecha: d>0 (sur) va al oriente y d<0 al occidente */
export function crearTranscaribe({world, MED, enAv, noche, estaciones=[], aniso=8, liviano=false, basico=false}){
  const B=MED.transcaribe; if(!B) return null;
  const lz=pintar(B.largo,B.ancho,B.alto,basico||liviano?.5:1).map((c,i)=>{ const t=new THREE.CanvasTexture(c); if(i!==1) t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=aniso; return t; });
  const mat=new THREE.MeshStandardMaterial({map:lz[0],roughnessMap:lz[1],metalnessMap:lz[1],roughness:1,metalness:1,emissiveMap:lz[2],emissive:'#ffffff',emissiveIntensity:0}); noche.push([mat,1.1]);
  const geo=geometria(B.largo,B.ancho,B.alto,basico), g=new THREE.Group(); g.name='transcaribe';
  for(const [x,d] of B.buses){ const o=new THREE.Mesh(geo,mat), [px,pz,a]=enAv(x,d); o.position.set(px,0,pz); o.rotation.y=-a+(d<0?Math.PI:0); o.castShadow=o.receiveShadow=true; g.add(o); }

  /* los que andan por el carril central: van de "de" a "a" y vuelven a empezar, lejos, entre la bruma. La sombra del estadio es fija,
     así que ellos no la proyectan: llevan debajo una mancha oscura */
  const M=B.marcha, andan=[], telas=[]; if(M){
    const c=document.createElement('canvas'); c.width=128; c.height=32; const q=c.getContext('2d'); q.filter='blur(4px)'; q.fillStyle='#000'; q.fillRect(10,7,108,18);
    const suelo=new THREE.PlaneGeometry(B.largo*1.18,B.ancho*1.75).rotateX(-Math.PI/2), mancha=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,opacity:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    const largo=M.a-M.de; M.salidas.forEach(([x0,s])=>{ for(let i=0;i<M.por_sentido;i++){
      const o=new THREE.Mesh(geo,mat), p=new THREE.Mesh(suelo,mancha); p.position.y=.05; p.raycast=()=>{}; o.receiveShadow=true; o.add(p); telas.push(p); g.add(o);
      andan.push(o); o.userData={anda:true,s,x:M.de+((x0+i*largo/M.por_sentido-M.de)%largo+largo)%largo}; } });
  }
  const suave=t=>{ t=Math.min(1,Math.max(0,t)); return t*t*(3-2*t); };
  // junto a una estación el bus se abre hacia afuera para no rozarla; el resto del camino va pegado al centro, lejos de los árboles
  const carril=x=>{ let k=0; for(const [a,b] of estaciones) k=Math.max(k,suave((x-a+36)/28)*suave((b+36-x)/28)); return M.carril+(M.carril_estacion-M.carril)*k; };
  const pon=(o,x)=>enAv(x,o.userData.s*carril(x));
  const anima=dt=>{ for(const o of andan){ const u=o.userData; u.x+=u.s*M.velocidad*dt*Math.cos(enAv(u.x,0)[2]); if(u.x>M.a) u.x-=M.a-M.de; else if(u.x<M.de) u.x+=M.a-M.de;
    const [x,z]=pon(o,u.x), [x1,z1]=pon(o,u.x+u.s*4), [x2,z2]=pon(o,u.x-u.s*4); o.position.set(x,0,z); o.rotation.y=Math.atan2(-(z1-z2),x1-x2); } };   // mira hacia donde va
  anima(0);
  world.add(g); return { grupo:g, anima, telas };
}
