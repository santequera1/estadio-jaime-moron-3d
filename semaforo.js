// El semáforo de la cebra que queda detrás del bus parado: un poste con brazo por sentido y uno pequeño para los peatones a cada lado.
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
      pon('negro',e(new THREE.CylinderGeometry(.135,.135,.2,n,1,true,-Math.PI*.35,Math.PI*1.7).rotateZ(Math.PI/2).rotateX(Math.PI*.5).translate(x-.28,h,z))); }); };
  const peaton=(m,x,y,z)=>{ const e=q=>q.applyMatrix4(m); pon('negro',e(caja(.3,.62,.16,x,y,z)));
    // muñequito quieto arriba, caminando abajo
    for(const [k,h,p] of [['alto',y+.145,[-.028,.028]],['siga',y-.145,[-.065,.06]]]){ const f=z-.085, pal=(x0,y0,x1,y1,w)=>{ const L=Math.hypot(x1-x0,y1-y0); return new THREE.PlaneGeometry(w,L).rotateZ(Math.atan2(y1-y0,x1-x0)-Math.PI/2).rotateY(Math.PI).translate(x+(x0+x1)/2,h+(y0+y1)/2,f); };
      pon(k,e(new THREE.CircleGeometry(.026,10).rotateY(Math.PI).translate(x,h+.09,f))); pon(k,e(pal(0,-.01,0,.06,.062))); for(const s of p) pon(k,e(pal(0,-.01,s,-.105,.03))); if(k==='siga') pon(k,e(pal(0,.05,-.07,.0,.022))); } };
  for(const s of [1,-1]){ const x0=s>0?S.cebra[0]-.7:S.cebra[1]+.7, D=s*S.poste, marco=(x,d)=>{ const [px,pz,a]=enAv(x,d); return new THREE.Matrix4().makeRotationY(-a+(s<0?Math.PI:0)).setPosition(px,0,pz); };
    const m=marco(x0,D), e=q=>q.applyMatrix4(m), H=5.9, L=S.brazo;   // en este marco -Z es hacia el centro de la avenida
    pon('gris',e(new THREE.CylinderGeometry(.075,.13,H+.35,n).translate(0,(H+.35)/2,0))); pon('gris',e(new THREE.CylinderGeometry(.24,.26,.12,n).translate(0,.06,0)));
    pon('gris',e(new THREE.CylinderGeometry(.045,.08,L,n).rotateX(-Math.PI/2).translate(0,H,-L/2))); pon('gris',e(new THREE.CylinderGeometry(.022,.022,1.9,6).rotateX(-Math.PI/2-.55).translate(0,H-.5,-.8)));
    cabeza(m,-.1,H-.1,-L+.35); cabeza(m,-.1,H-.1,-L*.52); cabeza(m,-.16,3.1,0);
    // el de peatones mira al otro lado de la avenida
    const w=marco(s>0?S.cebra[1]+.5:S.cebra[0]-.5,D-s*.2); pon('gris',new THREE.CylinderGeometry(.05,.055,2.7,n).translate(0,1.35,0).applyMatrix4(w)); peaton(w,0,2.5,-.13); }
  const std=o=>new THREE.MeshStandardMaterial({roughness:.6,...o}), luz=()=>new THREE.MeshBasicMaterial({color:'#222'});
  const mats={ gris:std({color:'#8f9694',metalness:.4,roughness:.5}), negro:std({color:'#17191a',side:THREE.DoubleSide}), borde:std({color:'#e2b01c'}), rojo:luz(), amarillo:luz(), verde:luz(), alto:luz(), siga:luz() };
  for(const k in lote){ const o=new THREE.Mesh(mergeGeometries(lote[k]),mats[k]); o.castShadow=k==='gris'||k==='negro'; o.receiveShadow=o.castShadow; g.add(o); }
  const PRENDE={rojo:[1.5,.012,.012],amarillo:[2,.85,.02],verde:[.15,2.6,1.0],alto:[1.4,.02,.015],siga:[.5,2.4,1.1]}, APAGA={rojo:[.030,.004,.003],amarillo:[.030,.018,.003],verde:[.003,.020,.010],alto:[.03,.008,.006],siga:[.008,.03,.018]};
  const o={ grupo:g, color:'', ciclo:0, linea:{ 1:S.cebra[0], '-1':S.cebra[1] }, t:0, anima };
  function anima(dt){ const T=S.verde+S.amarillo+S.rojo; o.t=(o.t+dt)%T; const c=o.t<S.verde?'verde':o.t<S.verde+S.amarillo?'amarillo':'rojo';
    if(c!==o.color){ if(c==='amarillo') o.ciclo++; o.color=c; for(const k of ['rojo','amarillo','verde']) mats[k].color.fromArray(k===c?PRENDE[k]:APAGA[k]); mats.alto.color.fromArray(c==='rojo'?APAGA.alto:PRENDE.alto); }
    // los últimos 4 segundos el muñequito verde titila
    const falta=T-o.t, siga=c==='rojo'&&(falta>4||falta%.8<.45); mats.siga.color.fromArray(siga?PRENDE.siga:APAGA.siga); }
  // ¿a cuántos metros de aquí toca parar? Infinito si se puede pasar. Quien venía tan cerca que no alcanza a frenar cuando cambia, sigue
  o.falta=(q,x,s,v,antes)=>{ if(o.color==='verde') return Infinity; const d=(o.linea[s]-x)*s-antes; if(d<-.6) return Infinity; if(q.ciclo!==o.ciclo){ q.ciclo=o.ciclo; q.pasa=d<v*v/6+.5; } return q.pasa?Infinity:Math.max(0,d); };
  anima(0); return o;
}
