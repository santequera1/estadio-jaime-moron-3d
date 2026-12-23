// Porterías, bancos de suplentes y banderas. Metros; +X oriente, +Z sur, +Y arriba.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const cargar=(r,url)=>{ const t=new THREE.TextureLoader().load(url); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=r; return t; };
const std=o=>new THREE.MeshStandardMaterial(o);
const malla=(g,m,sombra=true)=>{ const o=new THREE.Mesh(g,m); o.castShadow=sombra; o.receiveShadow=true; return o; };
/* Superficie a partir de f(u,v)=[x,y,z] con u,v entre 0 y 1; uv(u,v) da la textura */
function superficie(nu,nv,f,uv=(u,v)=>[u,v]){
  const p=[], t=[], ix=[];
  for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++){ p.push(...f(i/nu,j/nv)); t.push(...uv(i/nu,j/nv)); }
  for(let j=0;j<nv;j++) for(let i=0;i<nu;i++){ const a=j*(nu+1)+i, b=a+1, c=a+nu+1, d=c+1; ix.push(a,b,d,a,d,c); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(t,2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const tubo=(pts,r,n=32,lados=6)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),n,r,lados);
const barra=(a,b,r,lados=8)=>new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(...a),new THREE.Vector3(...b)),1,r,lados);

export function crearDetalles({world, MED, aniso=8}){
  const redes=[], ondas=[], HL=MED.cancha.largo_z/2, HW=MED.cancha.ancho_x/2;

  /* ============================ porterías ============================ */
  const blanco=std({color:'#f7f8f6',roughness:.32}), cuerda=std({color:'#f1f2ee',roughness:.9}), verde=std({color:'#0d5a34',roughness:.5,metalness:.2});
  const celda=.12;   // malla de 12 cm
  const redMat=(()=>{
    const N=256, k=4, c=document.createElement('canvas'); c.width=c.height=N; const g=c.getContext('2d'); g.fillStyle='#000'; g.fillRect(0,0,N,N);
    g.strokeStyle='#fff'; g.lineWidth=4; for(let i=0;i<k;i++){ const q=(i+.5)*N/k; g.beginPath(); g.moveTo(q,0); g.lineTo(q,N); g.moveTo(0,q); g.lineTo(N,q); g.stroke(); g.fillStyle='#fff'; for(let j=0;j<k;j++){ g.beginPath(); g.arc(q,(j+.5)*N/k,4,0,7); g.fill(); } }
    const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(1/(k*celda),1/(k*celda)); t.anisotropy=aniso;
    return std({color:'#ffffff',alphaMap:t,transparent:true,opacity:.95,depthWrite:false,side:THREE.DoubleSide,roughness:.9});
  })();
  const W=3.72, H=2.5, ARR=1.65, ABJ=2.15;   // la red sale 1,65 m arriba y 2,15 m abajo
  const caida=x=>H-.1-.2*(1-(x/W)**2);
  const portico=mergeGeometries([
    barra([-3.72,0,0],[-3.72,2.5,0],.06,20), barra([3.72,0,0],[3.72,2.5,0],.06,20), barra([-3.78,2.5,0],[3.78,2.5,0],.06,20),
    new THREE.SphereGeometry(.06,16,10).translate(-3.78,2.5,0), new THREE.SphereGeometry(.06,16,10).translate(3.78,2.5,0),
  ]);
  const fondo=(x,t)=>{ // t: 0 suelo, 1 arriba
    const f=1-(x/W)**2; return ABJ+(ARR-ABJ)*t+.16*Math.sin(Math.PI*t)*f*(.75+.25*Math.sin(x*2.3)); };
  const red=mergeGeometries([
    superficie(32,8,(u,v)=>{ const x=(u*2-1)*W; return [x,H+(caida(x)-H)*v-.07*Math.sin(Math.PI*v)*(1-(x/W)**2),fondo(x,1)*v]; },(u,v)=>[u*2*W,v*ARR]),
    superficie(32,14,(u,v)=>{ const x=(u*2-1)*W; return [x,caida(x)*v,fondo(x,v)]; },(u,v)=>[u*2*W,v*H]),
    ...[-1,1].map(s=>superficie(10,14,(u,v)=>[s*(W+.05*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)),(H-.1*u)*v,u*(ABJ+(ARR-ABJ)*v)],(u,v)=>[u*ABJ,v*H])),
    superficie(32,2,(u,v)=>{ const x=(u*2-1)*W; return [x,.025,ABJ+.28*v]; },(u,v)=>[u*2*W,v*.28]),
  ]);
  const PV=[4.75,3.05], altoPoste=2.62;
  const cuerdas=mergeGeometries([
    tubo(Array.from({length:9},(_,i)=>{ const x=(i/4-1)*W; return [x,caida(x),fondo(x,1)]; }),.011),
    tubo(Array.from({length:9},(_,i)=>{ const x=(i/4-1)*W; return [x,.03,ABJ]; }),.012),
    ...[-1,1].flatMap(s=>[ barra([s*W,H,0],[s*W,H-.1,ARR],.01), barra([s*W,H-.1,ARR],[s*W,0,ABJ],.01), barra([s*W,.03,0],[s*W,.03,ABJ],.012),
      tubo([[s*W,H-.1,ARR],[s*(W+PV[0])/2,H-.09,(ARR+PV[1])/2],[s*PV[0],altoPoste-.05,PV[1]]],.009,10) ]),
  ]);
  const postes=mergeGeometries([-1,1].map(s=>new THREE.CylinderGeometry(.035,.04,altoPoste,12).translate(s*PV[0],altoPoste/2,PV[1])));
  for(const sg of [-1,1]){
    const g=new THREE.Group(); g.name='porteria';
    g.add(malla(portico,blanco), malla(cuerdas,cuerda), malla(postes,verde));
    const r=malla(red,redMat,false); r.renderOrder=2; redes.push(r); g.add(r);
    g.position.z=sg*HL; if(sg<0) g.rotation.y=Math.PI; world.add(g);
  }

  /* ============================ bancos de suplentes ============================ */
  const negro=std({color:'#17191b',roughness:.55,metalness:.35}), alum=std({color:'#c9cccd',roughness:.35,metalness:.6}), dentro=std({color:'#c3c6c4',roughness:.7,side:THREE.DoubleSide}), foso=std({color:'#101a14',roughness:.95}), asiento=std({color:'#1d2023',roughness:.45});
  const A0=1.72*Math.PI/3.0, RX=2.05, RY=2.12;   // cubierta: cuarto de elipse que vuela hacia la cancha
  const arco=(v,d=0)=>{ const a=v*A0; return [-(RX-d)*Math.cos(a)+.95,(RY-d)*Math.sin(a)+.04]; };
  // v por longitud real, para que los logos no se estiren
  const tabla=(()=>{ const n=200, l=[0]; let p=arco(0); for(let i=1;i<=n;i++){ const q=arco(i/n); l.push(l[i-1]+Math.hypot(q[0]-p[0],q[1]-p[1])); p=q; } return s=>{ const m=s*l[n]; let i=1; while(i<n&&l[i]<m) i++; return (i-1+(m-l[i-1])/(l[i]-l[i-1]))/n; }; })();
  const silla=(()=>{ const s=new THREE.Shape(); s.moveTo(-.22,.86); s.quadraticCurveTo(-.2,.5,-.13,.44); s.lineTo(.2,.43); s.quadraticCurveTo(.26,.43,.26,.38); s.lineTo(-.14,.38); s.quadraticCurveTo(-.26,.44,-.28,.86); s.closePath();
    return new THREE.ExtrudeGeometry(s,{depth:.42,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,curveSegments:8}).translate(0,0,-.21); })();
  for(const b of MED.bancos){
    const l=b.largo, g=new THREE.Group(); g.name='banco-'+b.nombre;
    const tex=cargar(aniso,b.lona);
    const cara=superficie(24,40,(u,v)=>{ const [x,y]=arco(tabla(v)); return [x,y,(u-.5)*l]; });
    g.add(malla(cara,std({map:tex,roughness:.28,side:THREE.FrontSide})), malla(superficie(1,40,(u,v)=>{ const [x,y]=arco(tabla(v),.035); return [x,y,(u-.5)*l]; }),dentro));
    // arcos de aluminio, larguero y puntales negros
    const n=Math.max(2,Math.round(l/1.7)), met=[], neg=[];
    for(let i=0;i<=n;i++){ const z=(i/n-.5)*l, ext=i===0||i===n; met.push(tubo(Array.from({length:14},(_,k)=>{ const [x,y]=arco(k/13,ext?.01:.05); return [x,y,z]; }),ext?.028:.022,28,6)); }
    for(const v of [.38,1]){ const [x,y]=arco(tabla(v),.05); met.push(barra([x,y,-l/2],[x,y,l/2],.022)); }
    const [fx,fy]=arco(1,.05); for(const s of [-1,1]) neg.push(tubo([[fx,fy,s*l/2],[fx-.12,fy*.55,s*l/2],[fx-.32,0,s*l/2]],.026,12,8));
    // gradilla negra que se ve por los costados
    for(const [x,y] of [[-.75,.12],[-.1,.08],[.5,.05]]) neg.push(new THREE.BoxGeometry(.42,.05,l+1.5).translate(x,y,0));
    g.add(malla(mergeGeometries(met),alum), malla(mergeGeometries(neg),negro), malla(new THREE.BoxGeometry(2.0,.03,l+1.6).translate(-.1,.02,0),foso));
    const ns=Math.floor((l-.4)/.56), si=new THREE.InstancedMesh(silla,asiento,ns), m=new THREE.Matrix4();
    for(let i=0;i<ns;i++) si.setMatrixAt(i,m.makeTranslation(-.42,.1,(i-(ns-1)/2)*.56)); si.castShadow=si.receiveShadow=true; g.add(si);
    g.add(malla(new THREE.BoxGeometry(.07,.07,l-.3).translate(-.42,.44,0),negro));
    g.position.set(b.x,0,b.z); world.add(g);
  }

  /* ============================ banderas ============================ */
  // geometría común por tamaño: ondea desde el asta (x=0)
  const bandera=(w,h,onda)=>{ const g=superficie(16,8,(u,v)=>[u*w,(v-1)*h,0]), base=g.attributes.position.array.slice();
    const mueve=t=>{ const p=g.attributes.position.array; for(let i=0;i<p.length;i+=3){ const x=base[i]/w, y=base[i+1]/h; p[i]=base[i]*(1-.05*x); p[i+2]=onda*x*Math.sin(x*6.2+y*1.1-t*5.2); p[i+1]=base[i+1]-h*.22*x*x+onda*.35*x*Math.sin(x*4-t*4.1); } g.attributes.position.needsUpdate=true; g.computeVertexNormals(); };
    mueve(0); ondas.push(mueve); return g; };
  const telaMat=map=>std({map,roughness:.8,side:THREE.DoubleSide});
  const franjas=lista=>{ const c=document.createElement('canvas'); c.width=96; c.height=64; const g=c.getContext('2d'); let y=0; for(const [col,f] of lista){ g.fillStyle=col; g.fillRect(0,y,96,Math.ceil(f*64)); y+=f*64; } const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return telaMat(t); };
  const ctg=telaMat(cargar(aniso,'imagenes/bandera-cartagena.webp')), VIENTO=.55;
  const chica=bandera(.48,.33,.05), astaC=mergeGeometries([new THREE.CylinderGeometry(.015,.017,1.56,10).translate(0,.78,0), new THREE.CylinderGeometry(.024,.026,.12,10).translate(0,.06,0), new THREE.SphereGeometry(.017,10,8).translate(0,1.56,0)]);
  for(const sx of [-1,1]) for(const sz of [-1,1]){
    const g=new THREE.Group(); g.add(malla(astaC,blanco)); const f=malla(chica,ctg); f.position.y=1.54; f.rotation.y=VIENTO; g.add(f); g.position.set(sx*HW,0,sz*HL); world.add(g);
  }
  // Cartagena, Colombia y Bolívar en las astas detrás de la oriental (de norte a sur)
  const oa=MED.oriental_alta, grande=bandera(2.7,1.8,.2);
  [[-11,ctg],[.5,franjas([['#fcd116',.5],['#003893',.25],['#ce1126',.25]])],[12.5,franjas([['#f7d117',1/3],['#0a8a43',1/3],['#d21f2b',1/3]])]].forEach(([z,m])=>{ const f=malla(grande,m,false); f.position.set(oa.x_atras+.86,oa.altura_atras+7.9,z); f.rotation.y=-Math.PI/2+.35; world.add(f); });

  return { redes, anima:t=>ondas.forEach(f=>f(t)) };
}
