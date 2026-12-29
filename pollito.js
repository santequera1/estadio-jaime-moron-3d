// El Pollito: la botarga amarilla del video "Pollito", parada en la tarima de la plaza de toros.
// Cada pieza se describe como un volumen (elipsoides y cápsulas que se funden) y de ahí se saca una sola superficie continua, como de peluche.
// Local: +Z el frente, +X su izquierda, los pies en y=0; mide 2 de alto y al final se escala a "alto" (plano/medidas.json, "pollito").
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const AMARILLO=[.96,.70,.022], NARANJA=[.93,.20,.010], NEGRO=[.008,.008,.01];
/* ============================ volúmenes: distancia de un punto a cada forma, negativa por dentro ============================ */
const {hypot,min,max,abs,sin,cos}=Math, sua=(a,b,t)=>{ t=min(1,max(0,(t-a)/(b-a))); return t*t*(3-2*t); };
const elip=(x,y,z,a,b,c)=>{ const k=hypot(x/a,y/b,z/c), q=hypot(x/a/a,y/b/b,z/c/c); return q?k*(k-1)/q:-min(a,b,c); };
const cono=(x,y,z,a,b)=>{ const dx=b[0]-a[0], dy=b[1]-a[1], dz=b[2]-a[2], t=min(1,max(0,((x-a[0])*dx+(y-a[1])*dy+(z-a[2])*dz)/(dx*dx+dy*dy+dz*dz))); return hypot(x-a[0]-dx*t,y-a[1]-dy*t,z-a[2]-dz*t)-(a[3]+(b[3]-a[3])*t); };
const une=(a,b,k)=>{ const h=max(k-abs(a-b),0)/k; return min(a,b)-h*h*k*.25; };

// cabeza, barriga y cola en una sola pieza
function cuerpo(x,y,z){
  let d=elip(x,y-1.60,z-.02,.305,.385,.30);
  d=une(d,elip(x,y-1.17,z+.01,.415,.40,.335),.22); d=une(d,elip(x,y-.95,z-.02,.24,.24,.22),.16);
  d=une(d,elip(x,y-1.0,z+.30,.25,.225,.30),.22);
  d=une(d,cono(x,y,z,[0,.97,-.46,.17],[0,1.0,-.74,.085]),.12); d=une(d,cono(x,y,z,[0,1.0,-.74,.08],[0,1.17,-.86,.075]),.07);
  for(const s of [-1,0,1]) d=une(d,cono(x,y,z,[s*.03,1.14,-.85,.05],[s*.085,1.25-abs(s)*.03,-.90,.042]),.03);
  for(const s of [-1,1]) d=une(d,elip(x-s*.17,y-.90,z,.13,.10,.14),.07);   // boca de las piernas
  // pliegues de la tela en la barriga y en los costados
  const f=sua(.80,.95,y)*(1-sua(1.18,1.36,y)); return d+f*(.0045*sin(y*44+sin(x*5.5+1)*2.6+z*3)*(.4+.6*sin(x*7+y*5+2))+.006*sin(y*17-x*8+z*3));
}
// las tres plumas de la coronilla van aparte, con malla más fina
const copete=(x,y,z)=>{ let d=9; for(const s of [-1,0,1]) d=une(d,une(cono(x,y,z,[s*.012,1.93,.05,.034],[s*.070,2.045-abs(s)*.02,.09,.032]),cono(x,y,z,[s*.070,2.045-abs(s)*.02,.09,.032],[s*.140,2.085-abs(s)*.055,.14,.026]),.02),.018); return d; };
const PIES=[-1,1].map(s=>({s, cad:[s*.165,.90,0,.135], rod:[s*.315,.53,.11,.092], tob:[s*.40,.17,-.02,.066], a:s*.42}));
function zapato(p,x,y,z){ const X=x-p.tob[0], Z=z-p.tob[2], c=cos(p.a), s=sin(p.a), u=X*c-Z*s, w=X*s+Z*c;   // w: hacia la punta
  let d=elip(u,y-.075,w-.01,.088,.088,.115); d=une(d,elip(u,y-.075,w-.13,.105,.080,.135),.07);
  for(const [q,l] of [[-.072,.235],[0,.275],[.072,.235]]) d=une(d,elip(u-q,y-.062,w-l,.045,.058,.080),.022);
  return une(d,elip(u,y-.165,w+.005,.083,.030,.083),.03); }
function piernas(x,y,z){ let d=9; for(const p of PIES){ let q=une(cono(x,y,z,p.cad,p.rod),cono(x,y,z,p.rod,p.tob),.05); q+=.0035*sin(y*60+x*20)*(1-sua(.30,.42,abs(y-.50)*2.2));
    const b=max(zapato(p,x,y,z),.03-y); d=min(d,une(q,b,.02)); } return d; }
const suelas=(x,y,z)=>max(min(...PIES.map(p=>zapato(p,x,.062,z)))-.012,abs(y-.024)-.024);
// ala: cuelga hacia -Y desde el hombro; X es el ancho y Z el grueso. Termina en tres plumas redondas
function ala(x,y,z){ let d=cono(x,y,z*1.05,[0,.0,0,.115],[0,-.34,0,.105]); d=une(d,elip(x,y+.50,z,.165,.29,.088),.10);
  for(const [a,b,l] of [[-.085,.70,.13],[.02,.765,.14],[.115,.66,.12]]) d=une(d,elip(x-a,y+b,z,.068,l,.058),.030);
  return d+.004*sin(y*30+x*14)*sua(.1,.3,-y); }
// pico: rombo ancho de frente que se afila hacia la punta, y el labio de abajo
const rombo=(x,y,z,a,b,c)=>(Math.pow(Math.pow(abs(x)/a,1.45)+Math.pow(abs(y)/b,1.45)+z*z/c/c,1/1.7)-1)*min(a,b,c);
const picoA=(x,y,z)=>rombo(x,y-1.53+(z-.28)*(z-.28)*1.7,z-.30,.165,.130,.215), picoB=(x,y,z)=>rombo(x,y-1.432+(z-.28)*.35,z-.28,.112,.060,.150), pico=(x,y,z)=>une(picoA(x,y,z),picoB(x,y,z),.012);

/* ============================ del volumen a la malla ============================ */
const normal=(f,x,y,z,e=.004)=>{ const a=f(x+e,y,z)-f(x-e,y,z), b=f(x,y+e,z)-f(x,y-e,z), c=f(x,y,z+e)-f(x,y,z-e), l=hypot(a,b,c)||1; return [a/l,b/l,c/l,l/2/e]; };
// un vértice por cada celda que cruza la superficie; luego se acerca a ella y toma su normal exacta, por eso se ve lisa con pocos triángulos
function malla(f,[x0,y0,z0],[x1,y1,z1],h,color){
  const nx=Math.ceil((x1-x0)/h)+1, ny=Math.ceil((y1-y0)/h)+1, nz=Math.ceil((z1-z0)/h)+1, V=new Float32Array(nx*ny*nz), id=(i,j,k)=>i+nx*(j+ny*k);
  for(let k=0;k<nz;k++) for(let j=0;j<ny;j++) for(let i=0;i<nx;i++) V[id(i,j,k)]=f(x0+i*h,y0+j*h,z0+k*h);
  const P=[], N=[], C=[], U=[], I=[], celda=new Int32Array(V.length).fill(-1);
  for(let k=0;k<nz-1;k++) for(let j=0;j<ny-1;j++) for(let i=0;i<nx-1;i++){ let n=0,x=0,y=0,z=0;
    for(let e=0;e<12;e++){ const eje=e>>2, a=e&1, b=e>>1&1, p=[0,0,0]; p[(eje+1)%3]=a; p[(eje+2)%3]=b; const q=[...p]; q[eje]=1; const u=V[id(i+p[0],j+p[1],k+p[2])], v=V[id(i+q[0],j+q[1],k+q[2])];
      if(u<0!==v<0){ const t=u/(u-v); x+=p[0]+(q[0]-p[0])*t; y+=p[1]+(q[1]-p[1])*t; z+=p[2]+(q[2]-p[2])*t; n++; } }
    if(!n) continue; x=x0+(i+x/n)*h; y=y0+(j+y/n)*h; z=z0+(k+z/n)*h; let g;
    for(let r=0;r<3;r++){ g=normal(f,x,y,z); const s=max(-h*.6,min(h*.6,f(x,y,z)/max(g[3],.3))); x-=g[0]*s; y-=g[1]*s; z-=g[2]*s; } g=normal(f,x,y,z);
    celda[id(i,j,k)]=P.length/3; P.push(x,y,z); N.push(g[0],g[1],g[2]); C.push(...color(x,y,z,g)); U.push((x+z*.8)*2.2,(y+z*.3)*2.2); }
  for(let k=1;k<nz-1;k++) for(let j=1;j<ny-1;j++) for(let i=1;i<nx-1;i++){ const u=V[id(i,j,k)]<0;
    for(const [v,a,b,c,d] of [[V[id(i+1,j,k)],id(i,j-1,k-1),id(i,j,k-1),id(i,j,k),id(i,j-1,k)],[V[id(i,j+1,k)],id(i-1,j,k-1),id(i-1,j,k),id(i,j,k),id(i,j,k-1)],[V[id(i,j,k+1)],id(i-1,j-1,k),id(i,j-1,k),id(i,j,k),id(i-1,j,k)]]){
      if(u===v<0) continue; const q=[a,b,c,d].map(o=>celda[o]); if(q.includes(-1)) continue; u?I.push(q[0],q[1],q[2],q[0],q[2],q[3]):I.push(q[0],q[2],q[1],q[0],q[3],q[2]); } }
  const g=new THREE.BufferGeometry(); for(const [n,a,t] of [['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]]) g.setAttribute(n,new THREE.Float32BufferAttribute(a,t)); g.setIndex(I); return g;
}
const pinta=(g,c)=>{ const n=g.attributes.position.count, a=new Float32Array(n*3); for(let i=0;i<n;i++) a.set(c,i*3); g.setAttribute('color',new THREE.BufferAttribute(a,3)); return g; };

export function crearPollito({grupo, P, noche, basico=false, liviano=false}){
  const h=basico?.066:liviano?.05:.038, g=new THREE.Group(); g.name='pollito';
  // sombra propia: donde la superficie queda metida entre dos piezas, se oscurece
  const todo=(x,y,z)=>min(cuerpo(x,y,z),piernas(x,y,z)), hondo=(x,y,z,n)=>.45+.55*sua(-.02,.10,todo(x+n[0]*.11,y+n[1]*.11,z+n[2]*.11)), por=(c,k)=>c.map(v=>v*k);
  const partes=[ malla(cuerpo,[-.55,.60,-1.06],[.55,2.16,.50],h,(x,y,z,n)=>por(AMARILLO,hondo(x,y,z,n))),
    malla(copete,[-.22,1.86,-.04],[.22,2.18,.24],h*.45,()=>AMARILLO),
    malla(piernas,[-.72,-.05,-.30],[.72,1.06,.48],h*.72,(x,y,z,n)=>por(NARANJA,hondo(x,y,z,n))), malla(suelas,[-.72,-.05,-.30],[.72,.10,.48],h*.72,()=>NEGRO),
    malla(pico,[-.2,1.34,.05],[.2,1.70,.56],h*.40,(x,y,z)=>{ const a=abs(picoA(x,y,z)), b=abs(picoB(x,y,z)); return por(NARANJA,z>.2?.16+.84*sua(.006,.030,max(a,b)):1); }) ];
  // ojos y cejas: se apoyan sobre la cara
  const cara=(x,y)=>{ let z=.6; for(let i=0;i<40;i++) z-=cuerpo(x,y,z)*.8; return z; }, ojos=[];
  for(const s of [-1,1]){ const x=s*.112, y=1.745, z=cara(x,y), n=normal(cuerpo,x,y,z,.05), q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),new THREE.Vector3(n[0],n[1]*.7,n[2]).normalize()), en=(g,dx,dy,dz)=>g.translate(dx,dy,dz).applyQuaternion(q).translate(x,y,z);
    ojos.push(pinta(en(new THREE.SphereGeometry(1,basico?16:28,basico?10:18).scale(.108,.116,.058),0,0,.004),NEGRO));
    for(const [a,b,r] of [[-.032,.040,.0125],[.028,-.034,.007]]) ojos.push(pinta(en(new THREE.SphereGeometry(r,8,6).scale(1,1,.4),a,b,.004+.058*Math.sqrt(1-(a/.108)**2-(b/.116)**2)),[.75,.8,.85]));
    const c=[]; for(let i=0;i<=8;i++){ const t=i/8, u=s*(.045+t*.125), v=1.885+.024*sin(t*Math.PI*.9)-t*.012; c.push(new THREE.Vector3(u,v,cara(u,v)+.003)); }
    partes.push(pinta(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c),10,.0075,5),NEGRO)); }
  const peluche=new THREE.MeshStandardMaterial({vertexColors:true,map:texTela(),roughness:1,metalness:0,emissive:'#ffffff',emissiveIntensity:0}); noche.push([peluche,.12]);
  /* bajo el techo de la tarima no llega el sol: lleva la luz de los reflectores de adelante (día y noche) y el borde claro que hace el peluche */
  peluche.onBeforeCompile=s=>{ s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`{ vec3 L=normalize((viewMatrix*vec4(${luz(P)},0.)).xyz); float foco=max(0.,dot(normal,L)*.72+.28), borde=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
      totalEmissiveRadiance=diffuseColor.rgb*((.62+.75*emissive)*foco+borde*(.12+.2*emissive)); }`); };
  const brillante=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.09,metalness:0,envMapIntensity:1.6});
  const unir=l=>mergeGeometries(l.map(o=>{ o=o.index?o.toNonIndexed():o; for(const k of Object.keys(o.attributes)) if(!['position','normal','uv','color'].includes(k)) o.deleteAttribute(k); return o; }));
  const poner=(geo,m)=>{ const o=new THREE.Mesh(geo,m); o.castShadow=o.receiveShadow=true; g.add(o); return o; };
  poner(unir(partes),peluche); poner(unir(ojos),brillante).castShadow=false;
  // la pose del video: un ala arriba, saludando, y la otra suelta
  const gA=malla(ala,[-.24,-.96,-.17],[.24,.17,.17],h*.8,(x,y)=>por(AMARILLO,.78+.22*sua(0,.25,-y)));
  for(const [s,dir,cara] of [[-1,[-.66,.80,.22],[.25,0,1]],[1,[.24,-1,.12],[.75,0,.65]]]){ const o=poner(gA,peluche); o.position.set(s*.335,s<0?1.36:1.42,.03);
    const Y=new THREE.Vector3(...dir).normalize().negate(), X=Y.clone().cross(new THREE.Vector3(...cara)).normalize(); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,X.clone().cross(Y))); }   // cara: hacia dónde muestra lo ancho
  g.scale.setScalar(P.alto/2.07); g.position.set(P.x,P.piso,P.z); g.rotation.y=P.giro; grupo.add(g);
  return { grupo:g, centro:()=>g.localToWorld(new THREE.Vector3(0,1.08,0)), frente:()=>new THREE.Vector3(0,0,1).transformDirection(g.matrixWorld) };
}
// de dónde viene la luz de la tarima, en el mundo: de adelante y de arriba
function luz(P){ const v=new THREE.Vector3(.25,.75,.85).applyAxisAngle(new THREE.Vector3(0,1,0),P.mundo).normalize(); return `vec3(${v.toArray().map(n=>n.toFixed(4)).join()})`; }
// pelo corto: rayitas claras y oscuras, muy suaves
function texTela(){ const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'); g.fillStyle='#ececec'; g.fillRect(0,0,128,128); let r=7; const a=()=>(r=(r*16807)%2147483647)/2147483647;
  for(let i=0;i<2600;i++){ const v=a()<.5?190+a()*30:245+a()*10; g.strokeStyle=`rgba(${v},${v},${v},.5)`; const x=a()*128, y=a()*128; g.beginPath(); g.moveTo(x,y); g.lineTo(x+a()*3-1.5,y+2+a()*3); g.stroke(); }
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.colorSpace=THREE.SRGBColorSpace; return t; }
