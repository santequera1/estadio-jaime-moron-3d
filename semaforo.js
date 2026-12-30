// El semáforo de la cebra que queda detrás del bus parado, según Street View: por sentido, un poste con brazo en el andén para los carros, con conteo y luz de peatones,
// y otro en el centro de la avenida para el solobús, con sus cámaras.
// Lleva la cuenta de la luz; carros.js, transcaribe.js y motos.js le preguntan si pueden pasar. Tiempos y sitio en plano/medidas.json, "semaforo".
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function crearSemaforo({world, MED, enAv, basico=false}){
  const S=MED.semaforo; if(!S) return null;
  const g=new THREE.Group(); g.name='semaforo'; world.add(g); const lote={}, pon=(k,o)=>(lote[k]??=[]).push(o.index?o.toNonIndexed():o), n=basico?8:14;
  const M4=new THREE.Matrix4(), caja=(a,b,c,x,y,z)=>new THREE.BoxGeometry(a,b,c).translate(x,y,z);
  // la cara mira hacia -X del marco: hacia el que llega. Tres luces con su visera, sobre una placa negra de borde amarillo
  const cabeza=(m,x,y,z)=>{ const e=q=>q.applyMatrix4(m); pon('borde',e(caja(.03,1.42,.66,x+.02,y,z))); pon('negro',e(caja(.05,1.32,.56,x+.02,y,z))); pon('negro',e(caja(.2,1.02,.34,x-.09,y,z)));
    ['rojo','amarillo','verde'].forEach((k,i)=>{ const h=y+.32-i*.32; pon(k,e(new THREE.CircleGeometry(.115,n*2).rotateY(-Math.PI/2).translate(x-.195,h,z)));
      pon('negro',e(new THREE.CylinderGeometry(.135,.135,.16,n,1,true,-Math.PI*.5,Math.PI).rotateX(-Math.PI/2).rotateY(Math.PI/2).translate(x-.27,h,z))); }); };
  const peaton=(m,x,y,z)=>{ const e=q=>q.applyMatrix4(m); pon('negro',e(caja(.3,.62,.16,x,y,z)));
    // muñequito quieto arriba, caminando abajo
    for(const [k,h,p] of [['alto',y+.145,[-.028,.028]],['siga',y-.145,[-.065,.06]]]){ const f=z-.085, pal=(x0,y0,x1,y1,w)=>{ const L=Math.hypot(x1-x0,y1-y0); return new THREE.PlaneGeometry(w,L).rotateZ(Math.atan2(y1-y0,x1-x0)-Math.PI/2).rotateY(Math.PI).translate(x+(x0+x1)/2,h+(y0+y1)/2,f); };
      pon(k,e(new THREE.CircleGeometry(.026,10).rotateY(Math.PI).translate(x,h+.09,f))); pon(k,e(pal(0,-.01,0,.06,.062))); for(const s of p) pon(k,e(pal(0,-.01,s,-.105,.03))); if(k==='siga') pon(k,e(pal(0,.05,-.07,.0,.022))); } };
  // poste crema con bandas negras abajo, después de la cebra; lado: hacia dónde sale el brazo
  const poste=(e,H,L,lado)=>{ pon('crema',e(new THREE.CylinderGeometry(.10,.13,H+.12,n).translate(0,(H+.12)/2,0))); for(const y of [.14,.86,1.58]) pon('negro',e(new THREE.CylinderGeometry(.137,.139,.36,n).translate(0,y+.05,0)));
    pon('crema',e(new THREE.CylinderGeometry(.05,.085,L,n).rotateX(lado*Math.PI/2).translate(0,H,lado*L/2))); };
  for(const s of [1,-1]){ const x0=s>0?S.cebra[1]+.7:S.cebra[0]-.7, D=s*S.poste, marco=(x,d)=>{ const [px,pz,a]=enAv(x,d); return new THREE.Matrix4().makeRotationY(-a+(s<0?Math.PI:0)).setPosition(px,0,pz); };
    const m=marco(x0,D), e=q=>q.applyMatrix4(m), H=5.9, L=S.brazo;   // en este marco -Z es hacia el centro de la avenida
    poste(e,H,L,-1); cabeza(m,-.1,H-.1,-L+.2); cabeza(m,-.2,3.1,0); pon('negro',e(caja(.16,.62,.74,-.06,H-.02,-L+1.05))); pon('cuenta',e(new THREE.PlaneGeometry(.66,.54).rotateY(-Math.PI/2).translate(-.145,H-.02,-L+1.05)));
    { const c=marco(x0,0), f=q=>q.applyMatrix4(c), K=S.brazo_solobus; poste(f,H,K,1); cabeza(c,-.1,H-.1,K-.2); cabeza(c,-.2,3.1,0); pon('gris',f(caja(1.5,.2,.6,0,.08,0)));
      for(const z of [K-1,K-1.45]){ pon('gris',f(caja(.05,.3,.05,0,H+.2,z))); pon('negro',f(caja(.34,.15,.15,-.06,H+.4,z))); } }
    peaton(m,0,2.35,-.24); }   // el de peatones va en el mismo poste y mira al otro lado de la avenida
  // los segundos que faltan, en verde o en rojo
  const lz=document.createElement('canvas'); lz.width=64; lz.height=52; const q2=lz.getContext('2d'), tq=new THREE.CanvasTexture(lz); tq.colorSpace=THREE.SRGBColorSpace; let visto='';
  const cuenta=(c,falta)=>{ const v=c==='amarillo'?'':String(Math.ceil(falta)); if(c+v===visto) return; visto=c+v; q2.fillStyle='#0b0d0c'; q2.fillRect(0,0,64,52); q2.fillStyle=c==='verde'?'#35ffb0':'#ff2a1c'; q2.font='700 44px Consolas, monospace'; q2.textAlign='center'; q2.textBaseline='middle'; q2.fillText(v,32,28); tq.needsUpdate=true; };
  const std=o=>new THREE.MeshStandardMaterial({roughness:.6,...o}), luz=()=>new THREE.MeshBasicMaterial({color:'#222'});
  const mats={ crema:std({color:'#dfb878',roughness:.55}), cuenta:new THREE.MeshBasicMaterial({map:tq}), gris:std({color:'#8f9694',metalness:.4,roughness:.5}), negro:std({color:'#17191a',side:THREE.DoubleSide}), borde:std({color:'#e2b01c'}), rojo:luz(), amarillo:luz(), verde:luz(), alto:luz(), siga:luz() };
  for(const k in lote){ const o=new THREE.Mesh(mergeGeometries(lote[k]),mats[k]); o.castShadow=k==='gris'||k==='negro'||k==='crema'; o.receiveShadow=o.castShadow; g.add(o); }
  const PRENDE={rojo:[1.5,.012,.012],amarillo:[2,.85,.02],verde:[.01,.95,.30],alto:[1.4,.02,.015],siga:[.5,2.4,1.1]}, APAGA={rojo:[.030,.004,.003],amarillo:[.030,.018,.003],verde:[.003,.020,.010],alto:[.03,.008,.006],siga:[.008,.03,.018]};
  if(basico) for(const k in PRENDE){ const m=Math.max(...PRENDE[k]); PRENDE[k]=PRENDE[k].map(v=>v/m*.8); }   // sin resplandor, una luz más fuerte que 1 se ve blanca
  const o={ grupo:g, color:'', ciclo:0, linea:{ 1:S.cebra[0], '-1':S.cebra[1] }, t:0, anima };
  function anima(dt){ const T=S.verde+S.amarillo+S.rojo; o.t=(o.t+dt)%T; const c=o.t<S.verde?'verde':o.t<S.verde+S.amarillo?'amarillo':'rojo';
    if(c!==o.color){ if(c==='amarillo') o.ciclo++; o.color=c; for(const k of ['rojo','amarillo','verde']) mats[k].color.fromArray(k===c?PRENDE[k]:APAGA[k]); mats.alto.color.fromArray(c==='rojo'?APAGA.alto:PRENDE.alto); }
    // los últimos 4 segundos el muñequito verde titila
    const falta=T-o.t, siga=c==='rojo'&&(falta>4||falta%.8<.45); mats.siga.color.fromArray(siga?PRENDE.siga:APAGA.siga); cuenta(c,c==='verde'?S.verde-o.t:falta); }
  // ¿a cuántos metros de aquí toca parar? Infinito si se puede pasar. Quien venía tan cerca que no alcanza a frenar cuando cambia, sigue
  o.falta=(q,x,s,v,antes)=>{ if(o.color==='verde') return Infinity; const d=(o.linea[s]-x)*s-antes; if(d<-.6) return Infinity; if(q.ciclo!==o.ciclo){ q.ciclo=o.ciclo; q.pasa=d<v*v/6+.5; } return q.pasa?Infinity:Math.max(0,d); };
  anima(0); return o;
}
