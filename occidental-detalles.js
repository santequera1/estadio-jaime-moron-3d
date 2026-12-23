/* Occidental, según fotos desde la tribuna: lo que hay entre la baja y la alta.
   - delante de la fila A de la alta, un pasillo tras un muro de concreto con baranda amarilla y pilastras
   - en cada escalera entre secciones, un descanso pintado de verde que sobresale hacia la cancha,
     con una escalera que baja de lado (hacia el norte) al pasillo entre gradas
   - letreros "OCCIDENTE ALTA · MÓDULO n" en la cara del muro que mira a las sillas
   - barandas amarillas al frente de la baja (hacia la cancha) y en los extremos de las dos gradas
   Las medidas salen de medidas.json (occidental_alta.frente) y de las filas que ya calculó index.html. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const DEG=Math.PI/180, UP=new THREE.Vector3(0,1,0);

export function crearFrenteOccidental({world, p, sweep, uList, shapeAt, texConcreto, uvMundo, amarillo='#efb810', verde='#2c6a4d'}){
  const [baja, alta]=p.tiers, fr=alta?.frente; if(!fr) return null;
  const hP=baja.hTop, h0=alta.rows[0].h, rM=alta.rF-fr.pasillo, rW=rM-0.25, hm=h0+fr.muro, hb=h0+fr.baranda;
  const W=fr.descanso_largo, D=fr.descanso_fondo, A=fr.escalera_ancho, huella=0.3;
  const nEsc=Math.max(2,Math.round((h0-hP)/0.175)), contra=(h0-hP)/nEsc, largoEsc=(nEsc-1)*huella;
  const pas=alta.pasillos||[], concreto=[], pintura=[], tubos=[];

  // marco local en u: l a lo largo de la grada (u crece hacia el norte), r hacia atrás (lejos de la cancha)
  const marco=u=>{ const f=p.F(u); return {f, T:new THREE.Vector3(-f.nz,0,f.nx), N:new THREE.Vector3(f.nx,0,f.nz)}; };
  const punto=(u,l,r,y)=>{ const {f,T}=marco(u); return new THREE.Vector3(f.cx+f.nx*r+T.x*l, y, f.cz+f.nz*r+T.z*l); };
  const ubicar=(g,u,l,r,y,base)=>{ const {T,N}=marco(u); const m=base?base(T,N):new THREE.Matrix4().makeBasis(T,UP,N.clone().negate()); m.setPosition(punto(u,l,r,y)); return g.applyMatrix4(m); };
  const caja=(lista,u,l0,l1,r0,r1,y0,y1)=>lista.push(ubicar(new THREE.BoxGeometry(l1-l0,y1-y0,r1-r0),u,(l0+l1)/2,(r0+r1)/2,(y0+y1)/2));
  const uEn=(uc,l,r)=>uc+l/r/DEG;
  const tubo=(a,b,rad=0.024)=>{ const d=b.clone().sub(a), L=d.length(); if(L<1e-3) return;
    const g=new THREE.CylinderGeometry(rad,rad,L,8,1,true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP,d.normalize())); g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2); tubos.push(g); };
  // baranda sobre un arco: pasamanos a la altura y, parales cada ~1.5 m que salen de y0, y travesaños opcionales
  const barandaArco=(u0,u1,r,y0,y,medios=[])=>{ const n=Math.max(1,Math.round(Math.abs(u1-u0)*DEG*r/1.5));
    for(let i=0;i<=n;i++){ const u=u0+(u1-u0)*i/n; tubo(punto(u,0,r,y0),punto(u,0,r,y),0.022);
      if(i){ const v=u0+(u1-u0)*(i-1)/n; tubo(punto(v,0,r,y),punto(u,0,r,y),0.026); for(const ym of medios) tubo(punto(v,0,r,ym),punto(u,0,r,ym),0.018); } } };

  /* ---- muro delante del pasillo de la alta, abierto en la boca de cada descanso ---- */
  const prof=[[rW,h0-0.01],[rW,hm],[rM,hm],[rM,h0-0.01]];
  const huecos=pas.map(uc=>[uEn(uc,-W/2,rW), uEn(uc,W/2,rW)]).sort((a,b)=>a[0]-b[0]);
  const tramos=[]; { let ua=p.u0; for(const [a,b] of huecos){ tramos.push([ua,a]); ua=b; } tramos.push([ua,p.u1]); }
  for(const [a,b] of tramos){ if(b-a<1e-4) continue;
    concreto.push(sweep(p.F,uList(p,a,b),prof,1), shapeAt(p.F,a,prof), shapeAt(p.F,b,prof));
    barandaArco(a,b,rW+0.125,hm,hb); }

  /* ---- letreros de módulo (uno por sección), en un solo lienzo ---- */
  const bordes=[p.u0,...pas,p.u1], centros=bordes.slice(1).map((b,k)=>(bordes[k]+b)/2), nM=centros.length;
  const lienzo=document.createElement('canvas'); lienzo.width=256; lienzo.height=128*nM; const g2=lienzo.getContext('2d');
  centros.forEach((_,k)=>{ const y=k*128; g2.fillStyle='#16181a'; g2.fillRect(0,y,256,128); g2.strokeStyle='#e9e6df'; g2.lineWidth=4; g2.strokeRect(8,y+8,240,112);
    g2.fillStyle='#f1efe8'; g2.textAlign='center'; g2.textBaseline='middle'; g2.font='800 25px Archivo, Arial, sans-serif'; g2.fillText('OCCIDENTE ALTA',128,y+42); g2.font='900 38px Archivo, Arial, sans-serif'; g2.fillText(`MÓDULO ${k+1}`,128,y+86); });
  const texL=new THREE.CanvasTexture(lienzo); texL.colorSpace=THREE.SRGBColorSpace; texL.anisotropy=8;
  const letreros=centros.map((uc,k)=>{ const g=new THREE.PlaneGeometry(0.5,0.25), uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++) uv.setY(i, 1-(k+1)/nM + uv.getY(i)/nM);
    // de cara a las sillas: el texto corre hacia la derecha de quien mira la cancha desde la alta
    return ubicar(g,uc,0,rM+0.02,hm-0.2,(T,N)=>new THREE.Matrix4().makeBasis(T.clone().negate(),UP,N)); });

  /* ---- pilastras sobre el muro (no en los descansos ni detrás de los letreros) ---- */
  { const largo=(p.u1-p.u0)*DEG*rW, n=Math.round(largo/fr.pilastras_cada);
    for(let i=1;i<n;i++){ const u=p.u0+(p.u1-p.u0)*i/n;
      if(pas.some(uc=>{ const l=(u-uc)*DEG*rW; return l>-W/2-0.6 && l<W/2+largoEsc+0.9; }) || centros.some(uc=>Math.abs(u-uc)*DEG*rW<0.75)) continue;
      caja(concreto,u,-0.17,0.17,rW-0.06,rM+0.04,hP,hb-0.03); } }

  /* ---- descanso y escalera en cada pasillo entre secciones ---- */
  for(const uc of pas){
    caja(concreto,uc,-W/2,W/2,rW-D,rW,hP,h0);                              // cuerpo del descanso
    caja(pintura,uc,-W/2+0.25,W/2,rW-D+0.25,rW+0.02,h0-0.01,h0+0.012);       // piso pintado
    caja(concreto,uc,-W/2,W/2,rW-D,rW-D+0.25,h0,hm);                        // muro del frente
    caja(concreto,uc,-W/2,-W/2+0.25,rW-D,rW,h0,hm);                         // muro del lado sur
    for(let k=1;k<nEsc;k++){ const l0=W/2+(k-1)*huella, l1=l0+huella, y=h0-k*contra;   // escalones hacia el norte
      caja(concreto,uc,l0,l1,rW-A,rW,hP,y); caja(pintura,uc,l0,l1,rW-A,rW+0.01,y-0.01,y+0.012); }
    // murete inclinado del lado de la cancha
    const fin=W/2+largoEsc+huella, s=new THREE.Shape([new THREE.Vector2(W/2,hP),new THREE.Vector2(W/2,h0+0.2),new THREE.Vector2(fin,hP+0.2),new THREE.Vector2(fin,hP)]);
    concreto.push(ubicar(new THREE.ExtrudeGeometry(s,{depth:D-A,bevelEnabled:false}),uc,0,rW-A,0));
    // barandas: la del muro sigue por el borde del descanso y baja con la escalera
    const rB=rW-D+0.125, c0=punto(uEn(uc,-W/2,rW),0,rW+0.125,hb), c1=punto(uc,-W/2+0.125,rW+0.125,hb), c2=punto(uc,-W/2+0.125,rB,hb), c3=punto(uc,W/2,rB,hb);
    tubo(c0,c1,0.026); tubo(c1,c2,0.026); tubo(c2,c3,0.026);
    for(const q of [c2,c3,punto(uc,0,rB,hb),punto(uc,-W/2+0.125,rW-D/2,hb)]) tubo(q.clone().setY(hm),q,0.022);
    const e1=punto(uc,fin,rB,hP+0.2+0.9); tubo(c3,e1,0.026);
    for(const t of [0.5,1]){ const q=c3.clone().lerp(e1,t); tubo(q.clone().setY(q.y-0.9),q,0.022); }
  }

  /* ---- baranda del frente de la baja, hacia la cancha ---- */
  { const f0=baja.rows[0].h, rf=baja.rF-0.125, du=0.3/rf/DEG; barandaArco(p.u0+du,p.u1-du,rf,f0+0.15,f0+1.0,[f0+0.55]); }

  /* ---- barandas inclinadas en los extremos de cada grada ---- */
  for(const t of [baja,alta]) for(const [u,s] of [[p.u0,1],[p.u1,-1]]){
    const uu=u+s*0.18/t.rF/DEG, ra=t.frente?rM+0.1:t.rF+0.1, ya=t.rows[0].h+1.0, rb=t.rB-0.15, yb=t.hTop+1.0;
    const a=punto(uu,0,ra,ya), b=punto(uu,0,rb,yb); tubo(a,b,0.026);
    t.rows.forEach((rw,i)=>{ if(i%3 && i!==t.rows.length-1) return; const r=Math.max(ra,rw.r+0.15), y=ya+(yb-ya)*(r-ra)/(rb-ra); tubo(punto(uu,0,r,rw.h),punto(uu,0,r,y),0.022); });
  }

  /* ---- mallas ---- */
  const limpiar=g=>{ g=g.index?g.toNonIndexed():g; for(const k of Object.keys(g.attributes)) if(!['position','normal','uv'].includes(k)) g.deleteAttribute(k);
    if(!g.attributes.normal) g.computeVertexNormals(); if(!g.attributes.uv) g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2)); return g; };
  const malla=(geo,mat,nombre,sombra=true)=>{ const m=new THREE.Mesh(geo,mat); m.castShadow=sombra; m.receiveShadow=true; m.name=nombre; world.add(m); return m; };
  const muro=malla(uvMundo(mergeGeometries(concreto.map(limpiar)),3), new THREE.MeshStandardMaterial({color:'#c4bfb2', map:texConcreto(23,false), roughness:.93, side:THREE.DoubleSide}), 'occidental-muros');
  const piso=malla(mergeGeometries(pintura.map(limpiar)), new THREE.MeshStandardMaterial({color:verde, roughness:.85, polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-2}), 'occidental-descansos', false);
  const barandas=malla(mergeGeometries(tubos.map(limpiar)), new THREE.MeshStandardMaterial({color:amarillo, roughness:.42, metalness:.3, side:THREE.DoubleSide}), 'occidental-barandas');
  const avisos=malla(mergeGeometries(letreros.map(limpiar)), new THREE.MeshStandardMaterial({map:texL, roughness:.6, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-4}), 'occidental-letreros', false);   // 2 cm del muro y con desfase: de lejos no parpadean
  return {muro, piso, barandas, avisos, escalones:nEsc, contrahuella:contra};
}
