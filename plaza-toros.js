// Plaza de toros de Cartagena, al lado del estadio. Según las fotos de imagenes/Plaza-de-Toros (la cenital da los radios y los accesos).
// Medidas en plano/medidas.json ("plaza_de_toros"). Ángulos en grados: x = cx + r*cos(a), z = cz + r*sin(a); 180 mira al estadio y 90 a la avenida.
// El ruedo queda libre para eventos: lo que se monte (tarima, pantallas, sillas) va dentro de "eventos", ver al final.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function crearPlazaToros({world, MED, MT, std, noche, quad, deTriangulos, uvMundo, caja, basico=false, liviano=false}){
  const D=MED.plaza_de_toros, [cx,cz]=D.centro, R=D.radio, N=D.arcos, G=Math.PI/180, paso=360/N, yG=D.piso_galeria, Ri=D.radio_galeria, yB=D.banda_desde;
  const grupo=new THREE.Group(); grupo.name='plaza-toros'; grupo.position.set(cx,0,cz); world.add(grupo);
  const lote=new Map(), pon=(m,g,esc=6)=>{ g=uvMundo(g,esc); if(!lote.has(m)) lote.set(m,[]); lote.get(m).push(g); };

  /* ---- colores ---- */
  const DS=THREE.DoubleSide, mapa=MT.rojo.map, muroClaro=MT.blancoToros.map;
  const rojo=std({map:mapa,color:'#e27a56',emissive:'#c9552a',emissiveIntensity:0}), banda=std({map:mapa,color:'#e27a56',emissive:'#f0702a',emissiveIntensity:0}), rojoOsc=std({color:'#8f3423'}), blanco=std({map:muroClaro,color:'#f4efe6',emissive:'#ffd9a8',emissiveIntensity:0}), tela=std({color:'#f3eee6',side:DS,emissive:'#ffb060',emissiveIntensity:0});
  const huella=std({color:'#c6c0b6',emissive:'#d8d3c8',emissiveIntensity:0}), contra=std({color:'#7d766d',emissive:'#8f8a82',emissiveIntensity:0}), escal=std({color:'#c04a33'}), verde=std({color:'#2f8a55'}), arena=std({map:muroClaro,color:'#b89a6c',emissive:'#d8bd8a',emissiveIntensity:0}), ladrillo=std({color:'#a8513c'}), oscuro=std({color:'#2b2320'}), pasto=MT.pasto.clone(),  negro=std({color:'#1b1d1e'}), piso=std({map:muroClaro,color:'#b7afa1'}), techo=std({color:'#ebe6dd',side:DS});
  pasto.color.set('#8a9d58');
  noche.push([rojo,.13],[banda,.42],[blanco,.12],[tela,.75],[huella,.17],[contra,.09],[arena,.13]);

  /* ---- ayudas ---- */
  const P=(a,r,y)=>[Math.cos(a*G)*r,y,Math.sin(a*G)*r];
  // gira un perfil [r,y] entre dos ángulos. Orden: de afuera-abajo, hacia arriba y hacia adentro
  const giro=(m,p,a=0,b=360,esc=6)=>{ const n=Math.max(1,Math.round(Math.abs(b-a)/paso)), t=[]; for(let i=0;i<n;i++){ const u=a+(b-a)*i/n, v=a+(b-a)*(i+1)/n; for(let k=0;k<p.length-1;k++) t.push(...quad(P(v,...p[k]),P(u,...p[k]),P(u,...p[k+1]),P(v,...p[k+1]))); } pon(m,deTriangulos(t),esc); };
  // triángulos orientados hacia dir: si quedan al revés no se ven o la sombra sale rayada
  const hacia=(t,d)=>{ for(let i=0;i<t.length;i+=9){ const ux=t[i+3]-t[i],uy=t[i+4]-t[i+1],uz=t[i+5]-t[i+2],vx=t[i+6]-t[i],vy=t[i+7]-t[i+1],vz=t[i+8]-t[i+2];
    if((uy*vz-uz*vy)*d[0]+(uz*vx-ux*vz)*d[1]+(ux*vy-uy*vx)*d[2]<0) for(let k=0;k<3;k++){ const q=t[i+3+k]; t[i+3+k]=t[i+6+k]; t[i+6+k]=q; } } return t; };
  // placa radial de medio canto g, con contorno [r,y] convexo o casi
  const placa=(m,a,cont,g)=>{ const v2=cont.map(q=>new THREE.Vector2(...q)), sg=Math.sign(THREE.ShapeUtils.area(v2)), tx=-Math.sin(a*G), tz=Math.cos(a*G), ex=Math.cos(a*G), ez=Math.sin(a*G), Q=(k,s)=>{ const q=P(a,...cont[k]); return [q[0]+tx*g*s,q[1],q[2]+tz*g*s]; }, t=[];
    for(const f of THREE.ShapeUtils.triangulateShape(v2,[])) for(const s of [-1,1]) t.push(...hacia(f.flatMap(k=>Q(k,s)),[tx*s,0,tz*s]));
    cont.forEach((p,k)=>{ const l=(k+1)%cont.length, q=cont[l], nr=(q[1]-p[1])*sg, ny=(p[0]-q[0])*sg; t.push(...hacia(quad(Q(k,-1),Q(k,1),Q(l,1),Q(l,-1)),[ex*nr,ny,ez*nr])); });
    pon(m,deTriangulos(t),5); };
  const pieza=(m,a,r,y,ancho,alto,fondo)=>{ const q=P(a,r,y); pon(m,caja(fondo,alto,ancho,q[0],q[1],q[2],-a*G)); };   // caja mirando al centro
  const M=new THREE.Matrix4(), Qt=new THREE.Quaternion(), uy=new THREE.Vector3(0,1,0), uno=new THREE.Vector3(1,1,1);
  const repite=(geo,m,n,f,sombra=true)=>{ const im=new THREE.InstancedMesh(geo,m,n); for(let i=0;i<n;i++){ const [a,r,y]=f(i); im.setMatrixAt(i,M.compose(new THREE.Vector3(...P(a,r,y)),Qt.setFromAxisAngle(uy,Math.PI/2-a*G),uno)); } im.castShadow=im.receiveShadow=sombra; grupo.add(im); };

  /* ---- arquería doble con crestas ---- */
  const y1=yG+2.05, trozo=(rad,trough,punta,fondo)=>{ const w=2*Math.PI*rad/N, a=w/2+.03, r=w*.405, s=new THREE.Shape(), h=new THREE.Path();
    s.moveTo(-a,yG-.1); s.lineTo(a,yG-.1); s.lineTo(a,punta); s.lineTo(a-.07,punta); s.quadraticCurveTo(a-.5,trough+.1,0,trough); s.quadraticCurveTo(-a+.5,trough+.1,-a+.07,punta); s.lineTo(-a,punta); s.closePath();
    h.moveTo(-r,yG+.12); h.lineTo(-r,y1); h.absarc(0,y1,r,Math.PI,0,true); h.lineTo(r,yG+.12); h.closePath(); s.holes.push(h);
    return uvMundo(new THREE.ExtrudeGeometry(s,{depth:fondo,bevelEnabled:false,curveSegments:basico?3:liviano?4:7}),7); };
  const H=D.altura, medio=i=>(i+.5)*paso;
  repite(trozo(R,H-2.9,H-1.1,.5),rojo,N,i=>[medio(i),R-.25,0]); repite(trozo(Ri,H-3,H-1.5,.4),rojo,N,i=>[medio(i),Ri-.2,0]);
  repite(new THREE.ConeGeometry(.2,1.2,basico?4:6),rojoOsc,N,i=>[i*paso,R,H-.6]); if(!basico) repite(new THREE.ConeGeometry(.16,.9,5),rojoOsc,N,i=>[i*paso,Ri,H-1.1]);
  // baranda negra de cada arco
  { const w=2*Math.PI*R/N*.8, g=[caja(w,.06,.06,0,yG+1.05,0),caja(w,.05,.05,0,yG+.25,0)], n=basico?0:liviano?5:11; for(let k=0;k<n;k++) g.push(caja(.035,.85,.035,-w/2+w*(k+.5)/n,yG+.65,0)); repite(mergeGeometries(g),negro,N,i=>[medio(i),R,0],false); }
  // techo de la galería: paneles claros con nervios
  giro(techo,[[R-.3,H-3.05],[Ri+.2,H-3.2]]); repite(new THREE.BoxGeometry(.16,.14,R-Ri-.6),rojoOsc,N,i=>[i*paso,(R+Ri)/2,H-3.06],false);
  giro(piso,[[R-.2,yG],[Ri+.2,yG]]);
  // banda roja y zócalo blanco por fuera
  giro(banda,[[R+.12,yB],[R+.12,yG+.02],[R+.3,yG+.02],[R+.3,yG+.16],[R-.3,yG+.16]]);
  // palcos: balcones pequeños que asoman a la gradería
  { const w=1.9; repite(mergeGeometries([caja(w,.55,.1,0,yG+.35,-.75),caja(.1,.55,.75,-w/2,yG+.35,-.4),caja(.1,.55,.75,w/2,yG+.35,-.4),caja(w,.1,.8,0,yG+.03,-.4)]),verde,N/2,i=>[(2*i+.5)*paso,Ri,0]); }

  /* ---- gradería: dos niveles con pasillo en el medio ---- */
  const nivel=({de,a,desde,hasta,filas})=>{ const n=basico?Math.round(filas/2):filas, dr=(a-de)/n, dy=(hasta-desde)/n, h=[], c=[]; for(let k=0;k<n;k++){ h.push([de+dr*k,de+dr*(k+1),desde+dy*(k+1)]); c.push([de+dr*k,desde+dy*k,desde+dy*(k+1)]); }
    // banca clara y pasillo oscuro en cada fila
    for(const [r0,r1,y] of h){ if(basico){ giro(huella,[[r1,y],[r0,y]]); continue; } const m=r0+(r1-r0)*.5; giro(huella,[[m,y],[r0,y]]); giro(contra,[[r1,y],[m,y]]); } for(const [r,ya,yb] of c) giro(contra,[[r,yb],[r,ya]]); };
  const [bajo,alto]=D.graderia; nivel(bajo); nivel(alto);
  const yP=bajo.hasta; giro(piso,[[alto.de+.05,yP],[bajo.a,yP]]);
  giro(rojo,[[bajo.a+.25,yP],[bajo.a+.25,yP+.7]]); giro(verde,[[bajo.a+.25,yP+.7],[bajo.a,yP+.7]]); giro(rojo,[[bajo.a,yP+.7],[bajo.a,yP-.1]]);
  giro(rojo,[[alto.de+.3,alto.desde],[alto.de+.3,alto.desde+.85]]); giro(verde,[[alto.de+.3,alto.desde+.86],[alto.de,alto.desde+.86]]); giro(rojo,[[alto.de,alto.desde+.86],[alto.de,yP]]);
  giro(rojo,[[Ri+.1,yG+.12],[Ri-.35,yG+.12],[Ri-.35,alto.hasta-.05]]);
  // escaleras rojas y bocas de acceso
  const escalera=(n,a)=>{ const F=basico?Math.round(n.filas/2):n.filas, dr=(n.a-n.de)/F, dy=(n.hasta-n.desde)/F; for(let k=0;k<F;k++) pieza(escal,a,n.de+dr*(k+.5),n.desde+dy*(k+1)-.02,1.1,.16,dr*.98); };
  D.escaleras_bajas.forEach(a=>escalera(bajo,a)); D.escaleras_altas.forEach(a=>escalera(alto,a));
  for(const a of D.escaleras_bajas){ const l=3.4, r=alto.de+l/2-.15; for(const s of [-1,1]) pieza(rojo,a+s*1.35/r/G,r,yP+1.25,.3,2.5,l); pieza(rojo,a,r,yP+2.4,3,.2,l); for(const s of [-1,1]) pieza(verde,a+s*1.35/r/G,r,yP+2.54,.34,.1,l); pieza(verde,a,alto.de+.02,yP+2.54,3,.1,.3); pieza(oscuro,a,r,yP+2.51,2.4,.04,l-.3); pieza(oscuro,a,alto.de-.02,yP+1.2,2.4,2.35,.1); }

  /* ---- ruedo, barrera, callejón y puertas ---- */
  { const r=D.ruedo; const c=new THREE.CircleGeometry(r+.1,N).rotateX(-Math.PI/2).translate(0,.06,0); pon(arena,c,9);
    giro(rojo,[[r+.25,.05],[r+.25,1.35],[r+.02,1.35],[r+.02,.05]]); giro(blanco,[[r+.3,1.36],[r-.02,1.36]]);
    giro(piso,[[bajo.de-1.4,.07],[r+.25,.07]]); giro(blanco,[[bajo.de+.05,bajo.desde+.55],[bajo.de-.35,bajo.desde+.55],[bajo.de-.35,1.05],[bajo.de-1.4,1.05],[bajo.de-1.4,.05]]); giro(blanco,[[bajo.de+.05,bajo.desde],[bajo.de+.05,bajo.desde+.55]]);
    giro(verde,[[bajo.de+.06,bajo.desde+.57],[bajo.de-.36,bajo.desde+.57]]); giro(verde,[[bajo.de-1.2,1.07],[bajo.de-1.42,1.07]]);
    for(const a of [45,135,225,315]){ pieza(rojo,a,r-.7,.7,1.8,1.3,.1); pieza(blanco,a,r-.76,.7,.35,.35,.04); }   // burladeros
    const t=D.toriles; pieza(blanco,t,bajo.de-.1,1.5,8,2.9,1.5); for(const k of [-1,0,1]) pieza(escal,t+k*2.4/bajo.de/G,bajo.de-.9,1.3,1.7,2.3,.12); pieza(rojo,t,bajo.de-.1,3,8.1,.12,1.6); for(const k of [-1,1]) pieza(rojo,t+k*1.9/r/G,r+.08,.75,2,1.55,.2); }

  /* ---- accesos: aletas rojas que bajan en curva, telas blancas y escalinata ---- */
  const largo=D.accesos.largo, medioA=D.accesos.vanos*paso/2, baja=t=>(yG+.1)*Math.pow(1-t,1.2)+.3*t, sectores=[];
  for(const c of D.accesos.angulos){ sectores.push([c-medioA,c+medioA]); const n=D.accesos.vanos, S=basico?4:8, an=(k,t)=>c-medioA+k*paso+(c-medioA+k*paso-c)*.22*t*t, r=t=>R+.1+largo*t;
    const t3=[], gz=.17; for(let k=0;k<=n;k++) for(let i=0;i<S;i++){ const [u,v]=[i/S,(i+1)/S], q=(t,y,s)=>{ const a=an(k,t), p=P(a,r(t),y); return [p[0]-Math.sin(a*G)*gz*s,p[1],p[2]+Math.cos(a*G)*gz*s]; };
      const m=an(k,(u+v)/2), T=[-Math.sin(m*G),0,Math.cos(m*G)];
      for(const e of [-1,1]) t3.push(...hacia(quad(q(v,0,e),q(u,0,e),q(u,baja(u),e),q(v,baja(v),e)),T.map(c=>c*e)));
      t3.push(...hacia(quad(q(v,baja(v),-1),q(u,baja(u),-1),q(u,baja(u),1),q(v,baja(v),1)),[0,1,0])); if(i===S-1) t3.push(...hacia(quad(q(1,0,1),q(1,0,-1),q(1,baja(1),-1),q(1,baja(1),1)),P(m,1,0))); }
    pon(rojo,deTriangulos(t3),6);
    const t4=[], T=S/2; for(let k=0;k<n;k++) for(let i=0;i<T;i++){ const u=.56*i/T, v=.56*(i+1)/T, q=(j,t)=>P(an(j,t),r(t),baja(t)-.35); t4.push(...quad(q(k+1,v),q(k,v),q(k,u),q(k+1,u))); } pon(tela,deTriangulos(t4));
    const E=[], pe=basico?5:11, top=2.9; for(let i=0;i<pe;i++){ const r0=R+largo*.95-(largo*.8)*i/pe, r1=R+largo*.95-(largo*.8)*(i+1)/pe; E.push([r0,top*i/pe],[r0,top*(i+1)/pe],[r1,top*(i+1)/pe]); } E.push([R+.1,top]); giro(ladrillo,E,c-medioA*1.08,c+medioA*1.08); giro(oscuro,[[R+.2,top],[R+.2,yB+.3]],c-medioA,c+medioA); }

  /* ---- talud de pasto entre accesos, con bordillo blanco; el tramo de servicio queda abierto ---- */
  const [s0,s1]=D.servicio.sector, talud=[[R+D.talud,.4],[R+D.talud*.55,3.1],[R+1.4,yB+.75],[R+.1,yB+.95]];
  sectores.push([s0+360,s1+360]); sectores.sort((a,b)=>a[0]-b[0]);
  sectores.forEach(([,b],i)=>{ const f=sectores[(i+1)%sectores.length][0]+(i===sectores.length-1?360:0); if(f-b<1) return; giro(pasto,talud,b,f,34); const w=R+D.talud; giro(blanco,[[w+.3,0],[w+.3,.62],[w,.62],[w,.35]],b,f);
    for(const a of [b,f]) placa(blanco,a+(a===b?.25:-.25),[[w+.2,0],...talud.map(([r,y])=>[r,y+.25]),[R+.1,0]],.14);
    if(f-b>30) for(const [a,s] of [[b,1],[f,-1]]) for(let k=0;k<5;k++) pieza(blanco,a+s*(3+k*.95),R+.16,yG-.95,.3,.85,.12); });

  /* ---- lado de servicio: arcos blancos grandes, corrales y casita ---- */
  { const n=D.servicio.arcos, an=(s1-s0)/n, w=2*(R+.1)*Math.sin(an*G/2), alto=yB+.02, r=w*.37, ys=alto-.55-r, s=new THREE.Shape(), h=new THREE.Path(); s.moveTo(-w/2-.02,0); s.lineTo(w/2+.02,0); s.lineTo(w/2+.02,alto); s.lineTo(-w/2-.02,alto); s.closePath(); h.moveTo(-r,.02); h.lineTo(-r,ys); h.absarc(0,ys,r,Math.PI,0,true); h.lineTo(r,.02); h.closePath(); s.holes.push(h);
    const geo=uvMundo(new THREE.ExtrudeGeometry(s,{depth:.6,bevelEnabled:false,curveSegments:basico?5:10}),6); repite(geo,blanco,n,i=>[s0+an*(i+.5),(R+.1)*Math.cos(an*G/2)-.4,0]);
    giro(piso,[[R+.1,.05],[R-6,.05]],s0,s1); giro(rojo,[[R-6,0],[R-6,yB]],s0,s1); giro(oscuro,[[R-6,yB-.02],[R+.12,yB-.02]],s0,s1); for(let i=0;i<=n;i++) placa(i>=n-2?blanco:rojo,s0+an*i+(i===0?.3:i===n?-.3:0),[[R-.2,0],[R-.2,yB],[R-6,yB],[R-6,0]],.15);
    const muro=(m,[ax,az],[bx,bz],h,g=.3,y=0)=>pon(m,caja(g,h,Math.hypot(bx-ax,bz-az)+g,(ax+bx)/2,y+h/2,(az+bz)/2,Math.atan2(bx-ax,bz-az)),5);
    for(const [a,b] of D.servicio.muros){ muro(blanco,a,b,2.3); muro(verde,a,b,.08,.34,2.3); } for(const [a,b] of D.servicio.tejas) muro(escal,a,b,.18,2.6,2.45);
    { const [a,b]=D.servicio.pasarela; muro(piso,a,b,.2,1.1,2.4); for(const s of [-.5,.5]) muro(negro,[a[0],a[1]+s],[b[0],b[1]+s],.05,.05,3.4); }
    const [x,z,ry]=D.servicio.casita; pon(blanco,caja(8,3,5,x,1.5,z,ry*G)); pon(escal,caja(8.4,.25,3.2,x,3.1,z,ry*G)); }

  /* ---- andén y muro rojo de afuera, abierto frente a cada acceso ---- */
  { const w=D.muro_exterior, abre=D.accesos.angulos.map(a=>[a-8,a+8]).concat([[s0+360-4,s1+360+2]]).sort((a,b)=>a[0]-b[0]); abre.forEach(([,b],i)=>{ const f=abre[(i+1)%abre.length][0]+(i===abre.length-1?360:0); if(f<=b) return; giro(rojo,[[w+.15,0],[w+.15,2],[w-.15,2],[w-.15,0]],b,f); }); }

  for(const [m,l] of lote){ const o=new THREE.Mesh(mergeGeometries(l.map(g=>{ g=g.index?g.toNonIndexed():g; if(!g.attributes.normal) g.computeVertexNormals(); for(const k of Object.keys(g.attributes)) if(!['position','normal','uv'].includes(k)) g.deleteAttribute(k); return g; })),m); o.castShadow=o.receiveShadow=true; grupo.add(o); }

  /* ---- luces de noche: reflectores blancos sobre la cresta y cálidas al pie del muro ---- */
  const blancas=[], calidas=[]; for(let i=0;i<N;i+=4){ const p=P(i*paso,Ri+.4,H-2.4); blancas.push(p[0]+cx,p[1],p[2]+cz); }
  sectores.forEach(([,b],i)=>{ const f=sectores[(i+1)%sectores.length][0]+(i===sectores.length-1?360:0); for(let a=b+3;a<f-2;a+=7){ const p=P(a,R+1.6,yB+1.2); calidas.push(p[0]+cx,p[1],p[2]+cz); } });
  for(const c of D.accesos.angulos) for(let k=0;k<D.accesos.vanos;k++){ const p=P(c-medioA+(k+.5)*paso,R+largo*.4,baja(.4)+.2); calidas.push(p[0]+cx,p[1],p[2]+cz); }

  /* ---- sitio para eventos: origen en el centro del ruedo, a ras de arena; el público mira hacia -Z y la tarima va en z=-fondo ---- */
  const eventos=new THREE.Group(); eventos.name='plaza-eventos'; eventos.position.y=.07; eventos.rotation.y=-(D.eventos.tarima_angulo+90)*G; grupo.add(eventos);
  return { grupo, eventos, blancas, calidas };
}
