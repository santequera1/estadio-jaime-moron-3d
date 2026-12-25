// Botella inflable de patrocinador en la terraza entre la oriental y la norte. Metros; +X oriente, +Z sur, +Y arriba.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const std=o=>new THREE.MeshStandardMaterial(o), suave=t=>t*t*(3-2*t);
// perfil del cuerpo: [altura, medio ancho, cuadratura] en fracción de la altura total; los surcos son las cinturas de la botella
const PERFIL=[[0,.150,5],[.012,.182,5],[.045,.203,4.6],[.10,.208,4.4],[.150,.205,4.6],[.180,.190,5.5],[.196,.186,6],[.214,.192,5.5],[.255,.202,4.8],[.40,.207,4.5],[.56,.203,4.8],[.605,.190,5.5],[.622,.186,6],[.642,.192,5.4],[.69,.205,4.4],[.735,.202,4],[.775,.184,3.6],[.81,.152,3],[.838,.122,2.4],[.856,.108,2],[.872,.104,2]];
function perfil(y){ let i=1; while(i<PERFIL.length-1&&PERFIL[i][0]<y) i++; const a=PERFIL[i-1], b=PERFIL[i], t=suave(Math.min(1,Math.max(0,(y-a[0])/(b[0]-a[0])))); return [a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]; }

/* Malla de revolución "cuadrada": radio(a,y) → [medio ancho, exponente]; u recorre el perímetro real para no estirar la lona */
function cuerpo(nu,ys,forma,pliegue){
  const p=[], t=[], ix=[], n=ys.length;
  for(const y of ys){
    const [w,e]=forma(y), fila=[]; let L=0;
    for(let i=0;i<=nu;i++){ const a=-Math.PI*.25+i/nu*Math.PI*2, c=Math.cos(a), s=Math.sin(a), r=w/Math.pow(Math.abs(c)**e+Math.abs(s)**e,1/e)*(1+pliegue(i/nu,y)); fila.push([r*s,r*c]); if(i) L+=Math.hypot(fila[i][0]-fila[i-1][0],fila[i][1]-fila[i-1][1]); }
    let l=0; for(let i=0;i<=nu;i++){ if(i) l+=Math.hypot(fila[i][0]-fila[i-1][0],fila[i][1]-fila[i-1][1]); p.push(fila[i][0],y,fila[i][1]); t.push(2*l/L,y/ys[n-1]); }
  }
  for(let j=0;j<n-1;j++) for(let i=0;i<nu;i++){ const a=j*(nu+1)+i, b=a+1, c=a+nu+1, d=c+1; ix.push(a,b,d,a,d,c); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(t,2)); g.setIndex(ix); g.computeVertexNormals();
  const N=g.attributes.normal; for(let j=0;j<n;j++){ const a=j*(nu+1), b=a+nu, v=[0,1,2].map(k=>N.array[a*3+k]+N.array[b*3+k]), m=Math.hypot(...v)||1; N.setXYZ(a,v[0]/m,v[1]/m,v[2]/m); N.setXYZ(b,v[0]/m,v[1]/m,v[2]/m); }   // sin costura visible
  return g;
}

export function crearInflable({world, MED, aniso=8, basico=false}){
  const c=MED.inflable; if(!c) return null;
  const H=c.altura, g=new THREE.Group(), mece=new THREE.Group(); g.name='inflable';
  const lona=new THREE.TextureLoader().load(c.lona); lona.colorSpace=THREE.SRGBColorSpace; lona.wrapS=THREE.RepeatWrapping; lona.anisotropy=aniso;
  const malla=(geo,m)=>{ const o=new THREE.Mesh(geo,m); o.castShadow=o.receiveShadow=true; return o; };
  const ys=basico?PERFIL.map(q=>q[0]):PERFIL.flatMap((q,i)=>i?[(PERFIL[i-1][0]+q[0])/2,q[0]]:[q[0]]);
  // las lonas se inflan entre costuras: 24 gajos apenas marcados
  mece.add(malla(cuerpo(basico?32:96,ys,perfil,(u,y)=>basico?0:.006*Math.abs(Math.sin(u*24*Math.PI))*(y>.03?1:0)+.004*Math.sin(u*31+y*40)*(y>.05&&y<.8?1:0)),std({map:lona,roughness:.42})));
  mece.add(malla(new THREE.CylinderGeometry(.109,.109,.024,basico?16:32).translate(0,.872,0),std({color:'#eceeec',roughness:.45})));
  const tapa=[[.882,.112],[.892,.122],[.975,.122],[.99,.113],[1,.085],[1.002,0.001]];
  mece.add(malla(cuerpo(basico?24:120,tapa.map(q=>q[0]),y=>[tapa.find(q=>q[0]===y)[1],2],(u,y)=>basico||y>.98||y<.89?0:.045*Math.abs(Math.sin(u*20*Math.PI))),std({color:'#1450b8',roughness:.42})));
  mece.scale.setScalar(H); g.add(mece);
  // vientos y soplador
  const negro=std({color:'#1b1c1e',roughness:.8}), pts=[];
  for(const [sx,sz] of [[-1,-1],[1,-1],[1,1],[-1,1]]) pts.push(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(sx*.165*H,.70*H,sz*.165*H),new THREE.Vector3(sx*.36*H,.02,sz*.30*H)),1,.018,5), new THREE.BoxGeometry(.22,.12,.22).translate(sx*.36*H,.06,sz*.30*H));
  pts.push(new THREE.BoxGeometry(.6,.55,.5).translate(-.1*H,.28,-.29*H), new THREE.CylinderGeometry(.16,.16,.5,10).rotateX(Math.PI/2).translate(-.1*H,.25,-.23*H));
  g.add(malla(mergeGeometries(pts.map(q=>q.index?q.toNonIndexed():q)),negro));
  g.position.set(c.x,c.piso,c.z); g.rotation.y=Math.atan2(c.mira_a[0]-c.x,c.mira_a[1]-c.z); world.add(g);
  // cabeceo leve con la brisa
  return { grupo:g, anima:t=>{ mece.rotation.z=.010*Math.sin(t*.9)+.004*Math.sin(t*2.3); mece.rotation.x=.008*Math.sin(t*.7+1); } };
}
