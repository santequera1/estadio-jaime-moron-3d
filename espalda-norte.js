// Espalda de la norte alta por fuera, según capturas de Street View (2021, 2022 y 2025): la gradería vuela sobre un muro
// de bloque beige que queda más adentro, con columnas y franjas grises, y bajo la losa inclinada hay una viga en cada columna.
// El vuelo (parapeto, losa y muro) sale del perfil de la gradería en index.html; aquí va lo que lo viste: el bloque en paños
// rectos entre columnas, las franjas, las vigas, los dos costados y el talud de tierra. Medidas: "espalda" de norte_alta.
import * as THREE from 'three';
import { matBloque } from './fachada-sur.js';

export function crearEspaldaNorte({MED, MT, pon, caja, std, sweep, arcF}){
  const n=MED.norte_alta, E=n?.espalda; if(!E) return;
  const [cx,cz]=n.centro, [a0,a1]=n.angulos, [rm,hm]=E.muro, rp=n.radio_atras+.3, hp=E.parapeto, rf=n.radio_frente-.25, G=Math.PI/180, mB=matBloque(std);
  const k=Math.max(1,Math.round((a1-a0)*G*rm/E.columnas)), ang=i=>(a0+(a1-a0)*i/k)*G;
  const P=(t,r,y)=>[cx+Math.cos(t)*r,y,cz+Math.sin(t)*r];
  // tramo recto entre dos ángulos a un radio: caja a lo largo de la cuerda
  const tramo=(m,t0,t1,r,y,h,g)=>{ const [x0,,z0]=P(t0,r,0), [x1,,z1]=P(t1,r,0); pon(m,caja(Math.hypot(x1-x0,z1-z0)+.02,h,g,(x0+x1)/2,y,(z0+z1)/2,-Math.atan2(z1-z0,x1-x0))); };

  /* ---- muro de bloque: un paño plano por vano, columnas, franjas y la viga de arriba ---- */
  const pos=[];
  for(let i=0;i<k;i++){ const A=P(ang(i),rm+.09,hm), B=P(ang(i+1),rm+.09,hm), C=P(ang(i+1),rm+.09,0), D=P(ang(i),rm+.09,0); pos.push(...A,...B,...C,...A,...C,...D);
    for(const y of E.bandas) tramo(MT.concreto,ang(i),ang(i+1),rm+.17,y,.3,.16);
    tramo(MT.concreto,ang(i),ang(i+1),rm+.2,hm-.25,.5,.26); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.computeVertexNormals(); pon(mB,g,3.2);
  // columnas y, encima, la viga que sube por debajo de la losa hasta el parapeto
  const L=Math.hypot(rp-rm,hp-hm), inc=Math.atan2(hp-hm,rp-rm), cuelga=.5;
  for(let i=0;i<=k;i++){ const t=ang(i), [x,,z]=P(t,rm+.14,0), [bx,,bz]=P(t,(rm+rp)/2,0);
    pon(MT.concreto,caja(.28,hm,.45,x,hm/2,z,-t));
    pon(MT.concreto,caja(L,cuelga,.32,bx,(hm+hp)/2-cuelga/2/Math.cos(inc),bz,-t,0,inc)); }

  /* ---- costados: bloque bajo la gradería, del frente al muro, con las mismas franjas ---- */
  for(const [a,s] of [[a0,-1],[a1,1]]){ const t=a*G, tx=-Math.sin(t)*s*.05, tz=Math.cos(t)*s*.05, hc=6, [x,,z]=P(t,(rf+rm)/2,0);
    pon(mB,caja(rm-rf,hc,.06,x+tx,hc/2,z+tz,-t),3.2);
    for(const y of E.bandas) pon(MT.concreto,caja(rm-rf,.3,.16,x+tx,y,z+tz,-t)); }

  /* ---- talud de tierra contra el muro ---- */
  const [ht,at]=E.talud, u=Array.from({length:41},(_,i)=>a0+(a1-a0)*i/40);
  pon(MT.arena,sweep(arcF(cx,cz),u,[[rm+.1,ht],[rm+at,.03]]));
}
