// Plaza de toros de Cartagena, al lado del estadio. Según las fotos de imagenes/Plaza-de-Toros (la cenital da los radios y los accesos).
// Medidas en plano/medidas.json ("plaza_de_toros"). Ángulos en grados: x = cx + r*cos(a), z = cz + r*sin(a); 180 mira al estadio y 90 a la avenida.
// La plaza está metida en el terreno: y=0 es el piso de afuera; el ruedo y el patio de los arcos blancos quedan más abajo (piso_ruedo y piso_patio) y el suelo de entorno.js lleva el hueco de huecoPlaza.
// El ruedo queda libre para eventos: lo que se monte (tarima, pantallas, sillas) va dentro de "eventos", ver al final.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { crearTarima } from './tarima.js';
import { crearPollito } from './pollito.js';

// contorno del hueco en el piso: el ruedo con su gradería, el patio de servicio y la rampa por donde sale. [x,z] en metros del mundo
export function huecoPlaza(D){ const G=Math.PI/180, [cx,cz]=D.centro, [s0,s1]=D.servicio.sector, r0=D.radio-3, rP=D.servicio.radio, rI=rP-6, fin=D.servicio.rampa_hasta, o=[], arco=(r,a,b)=>{ const n=Math.round(Math.abs(b-a)/3.75); for(let i=0;i<=n;i++){ const t=(a+(b-a)*i/n)*G; o.push([cx+Math.cos(t)*r,cz+Math.sin(t)*r]); } };
  arco(r0,s0,s1-360); arco(rI,s1,fin); arco(rP,fin,s0); return o; }

export function crearPlazaToros({world, MED, MT, std, noche, quad, deTriangulos, uvMundo, caja, basico=false, liviano=false}){
  const D=MED.plaza_de_toros, [cx,cz]=D.centro, R=D.radio, N=D.arcos, G=Math.PI/180, paso=360/N, yG=D.piso_galeria, Ri=D.radio_galeria, yB=D.banda_desde, yR=D.piso_ruedo, yPt=D.piso_patio; let base=0;   // base: lo que se suma a las alturas de cada parte
  const grupo=new THREE.Group(); grupo.name='plaza-toros'; grupo.position.set(cx,0,cz); world.add(grupo);
  const lote=new Map(), pon=(m,g,esc=6)=>{ g=uvMundo(g,esc); if(!lote.has(m)) lote.set(m,[]); lote.get(m).push(g); };

  /* ---- colores ---- */
  const DS=THREE.DoubleSide, mapa=MT.rojo.map, muroClaro=MT.blancoToros.map;
  const lad=texLadrillo(); const rojo=std({map:lad,color:'#ffffff',emissive:'#c9552a',emissiveIntensity:0}), banda=std({map:lad,color:'#ffffff',emissive:'#f0702a',emissiveIntensity:0}), rojoOsc=std({color:'#8f3423'}), blanco=std({map:muroClaro,color:'#f4efe6',emissive:'#ffd9a8',emissiveIntensity:0}), tela=std({color:'#f3eee6',side:DS,emissive:'#ffb060',emissiveIntensity:0});
  const tGrada=texGrada(), grada=std({map:tGrada,emissive:'#ffffff',emissiveMap:tGrada,emissiveIntensity:0}), madera=std({color:'#8c2a28',roughness:.75}), escal=std({color:'#c04a33'}), verde=std({color:'#2f8a55'}), arena=std({map:texArena(),color:'#ffffff',emissive:'#d8bd8a',emissiveIntensity:0}), ladrillo=std({color:'#a8513c'}), oscuro=std({color:'#2b2320'}), pasto=MT.pasto.clone(),  negro=std({color:'#1b1d1e'}), piso=std({map:muroClaro,color:'#b7afa1'}), techo=std({color:'#ebe6dd',side:DS});
  pasto.color.set('#8a9d58');
  // barandas y letreros: láminas con transparencia, mucho más livianas que hacer cada barrote
  const telas=[], lamina=(t)=>{ const m=std({map:t,transparent:true,depthWrite:false,side:DS,roughness:.7}); telas.push(m); return m; }, mAros=lamina(texBaranda('aros')), mBarras=lamina(texBaranda('barras')), mLetras=lamina(texLetras());
  noche.push([rojo,.13],[banda,.42],[blanco,.12],[tela,.75],[grada,.17],[arena,.13]);

  /* ---- ayudas ---- */
  const P=(a,r,y)=>[Math.cos(a*G)*r,y+base,Math.sin(a*G)*r];
  // gira un perfil [r,y] entre dos ángulos. Orden: de afuera-abajo, hacia arriba y hacia adentro
  // igual que giro, pero la textura sigue la curva: p=[r,y,v] y cada tramo de arco repite la textura rep veces
  const cinta=(m,p,rep,a=0,b=360)=>{ const n=Math.max(1,Math.round(Math.abs(b-a)/paso)), t=[], uv=[]; for(let i=0;i<n;i++){ const u=a+(b-a)*i/n, v=a+(b-a)*(i+1)/n, s=i*rep, e=(i+1)*rep;
    for(let k=0;k<p.length-1;k++){ const [r0,y0,v0]=p[k], [r1,y1,v1]=p[k+1], A=P(v,r0,y0), B=P(u,r0,y0), C=P(u,r1,y1), F=P(v,r1,y1); t.push(...A,...B,...C,...A,...C,...F); uv.push(e,v0,s,v0,s,v1,e,v0,s,v1,e,v1); } }
    const g=deTriangulos(t); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); if(!lote.has(m)) lote.set(m,[]); lote.get(m).push(g); };
  const giro=(m,p,a=0,b=360,esc=6)=>{ if(m===rojo||m===banda){ let l=0; const q=p.map(([r,y],k)=>{ if(k) l+=Math.hypot(r-p[k-1][0],y-p[k-1][1]); return [r,y,l/6]; }); return cinta(m,q,p[0][0]*paso*G/6,a,b); }   // ladrillo: hiladas a nivel
    const n=Math.max(1,Math.round(Math.abs(b-a)/paso)), t=[]; for(let i=0;i<n;i++){ const u=a+(b-a)*i/n, v=a+(b-a)*(i+1)/n; for(let k=0;k<p.length-1;k++) t.push(...quad(P(v,...p[k]),P(u,...p[k]),P(u,...p[k+1]),P(v,...p[k+1]))); } pon(m,deTriangulos(t),esc); };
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
  const y1=yG+D.arranque_arco, trozo=(rad,trough,punta,fondo)=>{ const w=2*Math.PI*rad/N, a=w/2+.03, r=w*.405, s=new THREE.Shape(), h=new THREE.Path();
    s.moveTo(-a,yG-.1); s.lineTo(a,yG-.1); s.lineTo(a,punta); s.lineTo(a-.07,punta); s.quadraticCurveTo(a-.5,trough+.1,0,trough); s.quadraticCurveTo(-a+.5,trough+.1,-a+.07,punta); s.lineTo(-a,punta); s.closePath();
    h.moveTo(-r,yG+.12); h.lineTo(-r,y1); h.absarc(0,y1,r,Math.PI,0,true); h.lineTo(r,yG+.12); h.closePath(); s.holes.push(h);
    return uvMundo(new THREE.ExtrudeGeometry(s,{depth:fondo,bevelEnabled:false,curveSegments:basico?3:liviano?4:7}),7); };
  const H=D.altura, medio=i=>(i+.5)*paso;
  repite(trozo(R,H-2,H-.75,.5),rojo,N,i=>[medio(i),R-.25,0]); repite(trozo(Ri,H-2.1,H-.9,.4),rojo,N,i=>[medio(i),Ri-.2,0]);
  // remates torneados sobre cada punta
  { const f=basico?4:liviano?5:7, perfil=(basico?[[.2,0],[0,1.2]]:[[.2,0],[.2,.12],[.1,.2],[.17,.36],[.17,.46],[.08,.56],[.13,.7],[.05,.84],[0,1.2]]).map(([r,y])=>new THREE.Vector2(r*.8,y*.65)), g=new THREE.LatheGeometry(perfil,f), m=std({color:'#b05a48'});
    repite(g,m,N,i=>[i*paso,R,H-.8]); if(!basico) repite(g,m,N,i=>[i*paso,Ri,H-.95]); }
  // baranda negra de cada arco
  { const w=2*Math.PI*R/N*.8, g=[caja(w,.06,.06,0,yG+1.05,0),caja(w,.05,.05,0,yG+.25,0)], n=basico?0:liviano?5:11; for(let k=0;k<n;k++) g.push(caja(.035,.85,.035,-w/2+w*(k+.5)/n,yG+.65,0)); repite(mergeGeometries(g),negro,N,i=>[medio(i),R,0],false); }
  // techo de la galería: paneles claros con nervios
  giro(techo,[[R-.3,H-2.15],[Ri+.2,H-2.3]]); repite(new THREE.BoxGeometry(.16,.14,R-Ri-.6),rojoOsc,N,i=>[i*paso,(R+Ri)/2,H-2.16],false);
  giro(piso,[[R-.2,yG],[Ri+.2,yG]]);
  // banda roja y zócalo blanco por fuera
  giro(banda,[[R+.12,yB],[R+.12,yG+.02],[R+.3,yG+.02],[R+.3,yG+.16],[R-.3,yG+.16]]);
  // palcos: balcones pequeños que asoman a la gradería
  { const w=2.9, pl=(l,x,z,ry)=>{ const g=new THREE.PlaneGeometry(l,1.05); const uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setX(i,uv.getX(i)*l/2); g.rotateY(ry); g.translate(x,yG+.6,z); return g; };
    repite(caja(w,.14,.95,0,yG,-.45),oscuro,N/2,i=>[(2*i+.5)*paso,Ri,0]); repite(mergeGeometries([pl(w,0,-.9,0),pl(.9,-w/2,-.45,Math.PI/2),pl(.9,w/2,-.45,Math.PI/2)]),mBarras,N/2,i=>[(2*i+.5)*paso,Ri,0],false); }
  cinta(mBarras,[[Ri,yG+.1,0],[Ri,yG+1.15,1]],2);   // baranda verde en los arcos de adentro

  /* ---- gradería: dos niveles con pasillo en el medio ---- */
  const nivel=({de,a,desde,hasta,filas})=>{ const n=basico?Math.round(filas/2):filas, dr=(a-de)/n, dy=(hasta-desde)/n, bz=D.banca;
    // cada fila: pasillo, banca y frente de ladrillo con un cuadro blanco por asiento (franjas de la misma textura, 4 asientos por repetición)
    for(let k=0;k<n;k++){ const r0=de+dr*k, r1=r0+dr, y=desde+dy*(k+1), ya=y-dy, m=r0+dr*.48, rep=Math.round(r0*paso*G/.5)/4;
      cinta(grada,basico?[[r1,y,.98],[r0,y,.45],[r0,ya,.02]]:[[r1,y,.98],[m,y,.68],[m,y+bz,.62],[r0,y+bz,.42],[r0,ya,.02]],rep); } };
  const [bajo,alto]=D.graderia; nivel(bajo); nivel(alto);
  const yP=bajo.hasta; giro(piso,[[alto.de+.05,yP],[bajo.a,yP]]);
  giro(rojo,[[bajo.a+.25,yP],[bajo.a+.25,yP+.7]]); giro(verde,[[bajo.a+.25,yP+.7],[bajo.a,yP+.7]]); giro(rojo,[[bajo.a,yP+.7],[bajo.a,yP-.1]]);
  giro(rojo,[[alto.de+.3,alto.desde],[alto.de+.3,alto.desde+.85]]); giro(verde,[[alto.de+.3,alto.desde+.86],[alto.de,alto.desde+.86]]); giro(rojo,[[alto.de,alto.desde+.86],[alto.de,yP]]);
  giro(rojo,[[Ri+.1,yG+.12],[Ri-.35,yG+.12],[Ri-.35,alto.hasta-.05]]);
  // letrero mirando al ruedo; u0,v0,u1,v1 = su recorte en la textura de letras
  const letrero=(a,r,y,w,h,u0,v0,u1,v1)=>{ const d=w/2/r/G, A=P(a-d,r,y-h/2), B=P(a+d,r,y-h/2), C=P(a+d,r,y+h/2), F=P(a-d,r,y+h/2), g=deTriangulos([...A,...B,...C,...A,...C,...F]); g.setAttribute('uv',new THREE.Float32BufferAttribute([u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1],2)); if(!lote.has(mLetras)) lote.set(mLetras,[]); lote.get(mLetras).push(g); };
  // escaleras rojas y bocas de acceso
  const escalera=(n,a)=>{ const F=basico?Math.round(n.filas/2):n.filas, dr=(n.a-n.de)/F, dy=(n.hasta-n.desde)/F; for(let k=0;k<F;k++) { const b=basico?.03:D.banca+.03; pieza(escal,a,n.de+dr*(k+.5)-.03,n.desde+dy*(k+.5)+b/2,1.1,dy+b,dr); } };   // tapa la fila entera
  D.escaleras_bajas.forEach(a=>escalera(bajo,a)); D.escaleras_altas.forEach(a=>escalera(alto,a));
  for(const a of D.escaleras_bajas){ const l=3.4, r=alto.de+l/2-.15; for(const s of [-1,1]) pieza(rojo,a+s*1.35/r/G,r,yP+1.25,.3,2.5,l); pieza(rojo,a,r,yP+2.4,3,.2,l); for(const s of [-1,1]) pieza(verde,a+s*1.35/r/G,r,yP+2.54,.34,.1,l); pieza(verde,a,alto.de+.02,yP+2.54,3,.1,.3); pieza(oscuro,a,r,yP+2.51,2.4,.04,l-.3); pieza(oscuro,a,alto.de-.02,yP+1.2,2.4,2.35,.1);
    pieza(rojo,a,alto.de+.1,yP+2.78,3.1,.55,.3); letrero(a,alto.de-.14,yP+2.79,2.9,.42,0,.5,1,1);   // SALIDA DE EMERGENCIA
    for(const s of [-1,1]){ pieza(rojo,a+s*3/r/G,alto.de+.35,yP+.85,3,1.7,.7); pieza(rojo,a+s*5.6/r/G,alto.de+.35,yP+.65,2.4,1.3,.7); } }   // muros bajos escalonados a los lados
  cinta(mAros,[[bajo.a+.12,yP+.66,0],[bajo.a+.12,yP+1.55,1]],Math.round(bajo.a*paso*G/2*2)/2); if(!basico) cinta(mBarras,[[bajo.de-.15,bajo.desde+.55,0],[bajo.de-.15,bajo.desde+1.15,1]],1);
  D.escaleras_bajas.forEach((a,i)=>letrero(a+4,bajo.de-.37,bajo.desde+.08,.85,.85,D.numeros[i]/8-.125,0,D.numeros[i]/8,.5));

  /* ---- ruedo, barrera, callejón y puertas ---- */
  { base=yR; const bd=bajo.desde-yR, r=D.ruedo; const c=new THREE.CircleGeometry(r+.1,N).rotateX(-Math.PI/2).translate(0,yR+.06,0); pon(arena,c,9);
    giro(madera,[[r+.25,.05],[r+.25,1.35],[r+.02,1.35],[r+.02,.05]]); giro(blanco,[[r+.3,1.36],[r-.02,1.36]]); giro(blanco,[[r-.02,.42],[r-.12,.42],[r-.12,.3]]);   // barrera de madera con su estribo
    if(!basico) repite(caja(.14,1.25,.1,0,.68,0),rojoOsc,N,i=>[i*paso,r-.02,0],false); for(let a=20;a<360;a+=40) if(Math.abs(a-180)>30) pieza(madera,a,bajo.de-1.75,.75,2.2,1.4,.1);
    giro(piso,[[bajo.de-1.4,.07],[r+.25,.07]]); giro(blanco,[[bajo.de+.05,bd+.55],[bajo.de-.35,bd+.55],[bajo.de-.35,1.05],[bajo.de-1.4,1.05],[bajo.de-1.4,.05]]); giro(blanco,[[bajo.de+.05,bd],[bajo.de+.05,bd+.55]]);
    giro(verde,[[bajo.de+.06,bd+.57],[bajo.de-.36,bd+.57]]); giro(verde,[[bajo.de-1.2,1.07],[bajo.de-1.42,1.07]]);
    for(const a of [45,135,225,315]){ pieza(madera,a,r-.7,.7,1.8,1.3,.1); pieza(blanco,a,r-.76,.7,.35,.35,.04); }   // burladeros
    const t=D.toriles; pieza(blanco,t,bajo.de-.1,1.5,8,2.9,1.5); for(const k of [-1,0,1]) pieza(escal,t+k*2.4/bajo.de/G,bajo.de-.9,1.3,1.7,2.3,.12); pieza(rojo,t,bajo.de-.1,3,8.1,.12,1.6); for(const k of [-1,1]) pieza(rojo,t+k*1.9/r/G,r+.08,.75,2,1.55,.2); base=0; }

  /* ---- accesos: aletas rojas que bajan en curva, telas blancas y escalinata ---- */
  const largo=D.accesos.largo, medioA=D.accesos.vanos*paso/2, baja=t=>(yG+.1)*Math.pow(1-t,1.6)+.3*t, sectores=[];
  for(const c of D.accesos.angulos){ sectores.push([c-medioA,c+medioA]); const n=D.accesos.vanos, S=basico?4:8, an=(k,t)=>c-medioA+k*paso+(c-medioA+k*paso-c)*.22*t*t, r=t=>R+.1+largo*t;
    const t3=[], gz=.17; for(let k=0;k<=n;k++) for(let i=0;i<S;i++){ const [u,v]=[i/S,(i+1)/S], q=(t,y,s)=>{ const a=an(k,t), p=P(a,r(t),y); return [p[0]-Math.sin(a*G)*gz*s,p[1],p[2]+Math.cos(a*G)*gz*s]; };
      const m=an(k,(u+v)/2), T=[-Math.sin(m*G),0,Math.cos(m*G)];
      for(const e of [-1,1]) t3.push(...hacia(quad(q(v,0,e),q(u,0,e),q(u,baja(u),e),q(v,baja(v),e)),T.map(c=>c*e)));
      t3.push(...hacia(quad(q(v,baja(v),-1),q(u,baja(u),-1),q(u,baja(u),1),q(v,baja(v),1)),[0,1,0])); if(i===S-1) t3.push(...hacia(quad(q(1,0,1),q(1,0,-1),q(1,baja(1),-1),q(1,baja(1),1)),P(m,1,0))); }
    pon(rojo,deTriangulos(t3),6);
    const t4=[], T=S/2; for(let k=0;k<n;k++) for(let i=0;i<T;i++){ const u=.36*i/T, v=.36*(i+1)/T, q=(j,t)=>P(an(j,t),r(t),baja(t)-.35); t4.push(...quad(q(k+1,v),q(k,v),q(k,u),q(k+1,u))); } pon(tela,deTriangulos(t4));
    const E=[], pe=basico?5:11, top=1.7; for(let i=0;i<pe;i++){ const r0=R+largo*.95-(largo*.8)*i/pe, r1=R+largo*.95-(largo*.8)*(i+1)/pe; E.push([r0,top*i/pe],[r0,top*(i+1)/pe],[r1,top*(i+1)/pe]); } E.push([R+.1,top]); giro(ladrillo,E,c-medioA*1.08,c+medioA*1.08); giro(oscuro,[[R+.2,top],[R+.2,yB+.3]],c-medioA,c+medioA); }

  /* ---- talud de pasto entre accesos, con bordillo blanco; el tramo de servicio queda abierto ---- */
  const [s0,s1]=D.servicio.sector, talud=[[R+D.talud,.85],[R+D.talud*.5,3.2],[R+1.4,yB+.75],[R+.1,yB+.95]];
  sectores.push([s0+360,s1+360]); sectores.sort((a,b)=>a[0]-b[0]);
  sectores.forEach(([,b],i)=>{ const f=sectores[(i+1)%sectores.length][0]+(i===sectores.length-1?360:0); if(f-b<1) return; giro(pasto,talud,b,f,34); const w=R+D.talud; giro(blanco,[[w+.3,0],[w+.3,1.05],[w,1.05],[w,.75]],b,f);
    for(const a of [b,f]){ const hondo=a===f&&f===s0+360?D.servicio.radio+.2:a===b&&b===s1+360?D.servicio.radio-6:0;   // junto al patio el muro baja hasta el fondo
      placa(blanco,a+(a===b?.25:-.25),[...(hondo?[[hondo,yPt],[hondo,1]]:[[w+.2,0]]),...(hondo?[[w+.2,1]]:[]),...talud.map(([r,y])=>[r,y+.25]),[R+.1,hondo?yPt:0]],.14); }
    if(f-b>30) for(const [a,s] of [[b,1],[f,-1]]) for(let k=0;k<5;k++) pieza(blanco,a+s*(3+k*.95),R+.16,yG-.95,.3,.85,.12); });

  /* ---- lado de servicio: arcos blancos grandes, corrales y casita ---- */
  { base=yPt; const hb=yB-yPt, rP=D.servicio.radio, rI=rP-6, fin=D.servicio.rampa_hasta, n=D.servicio.arcos, an=(s1-s0)/n, w=2*(R+.1)*Math.sin(an*G/2), alto=hb+.02, r=w*.42, ys=alto-.55-r, s=new THREE.Shape(), h=new THREE.Path(); s.moveTo(-w/2-.02,0); s.lineTo(w/2+.02,0); s.lineTo(w/2+.02,alto); s.lineTo(-w/2-.02,alto); s.closePath(); h.moveTo(-r,.02); h.lineTo(-r,ys); h.absarc(0,ys,r,Math.PI,0,true); h.lineTo(r,.02); h.closePath(); s.holes.push(h);
    const geo=uvMundo(new THREE.ExtrudeGeometry(s,{depth:.6,bevelEnabled:false,curveSegments:basico?5:10}),6); repite(geo,blanco,n,i=>[s0+an*(i+.5),(R+.1)*Math.cos(an*G/2)-.4,0]);
    giro(piso,[[rP,.05],[R-6,.05]],s0,s1); giro(rojo,[[R-6,0],[R-6,hb]],s0,s1); giro(oscuro,[[R-6,hb-.02],[R+.12,hb-.02]],s0,s1); for(let i=0;i<=n;i++) placa(i>=n-3?blanco:rojo,s0+an*i+(i===0?.3:i===n?-.3:0),[[R-.2,0],[R-.2,hb],[R-6,hb],[R-6,0]],.15);
    // muros que sostienen el terreno alrededor del patio y la rampa que sube a la vía de circulación
    giro(blanco,[[rP+.3,-yPt],[rP+.3,1-yPt],[rP,1-yPt],[rP,0]],s0,fin); giro(blanco,[[rI,0],[rI,1-yPt],[rI-.3,1-yPt],[rI-.3,-yPt]],s1,fin);
    { const t=[], m=Math.round((fin-s1)/paso), q=(i,r)=>P(s1+(fin-s1)*i/m,r,.05-yPt*i/m); for(let i=0;i<m;i++) t.push(...quad(q(i+1,rP),q(i,rP),q(i,rI),q(i+1,rI))); pon(piso,deTriangulos(t)); }
    // el primer arco es un cuarto de dos pisos; el segundo, una terraza a donde llega la pasarela
    { const a=s0+an*(n-.5); pieza(blanco,a,R-.5,2.3,w*.86,4.6,.3); for(const s of [-1,1]) pieza(oscuro,a+s*1.7/R/G,R-.33,3.1,1.1,1,.06); pieza(blanco,a-an,R-3.2,1.1,w*.86,2.2,5.6); }
    const muro=(m,[ax,az],[bx,bz],h,g=.3,y=0)=>pon(m,caja(g,h,Math.hypot(bx-ax,bz-az)+g,(ax+bx)/2,yPt+y+h/2,(az+bz)/2,Math.atan2(bx-ax,bz-az)),5);
    for(const [a,b] of D.servicio.muros){ muro(blanco,a,b,2.3); muro(verde,a,b,.08,.34,2.3); } for(const [a,b] of D.servicio.tejas) muro(escal,a,b,.18,2.6,2.45);
    { const [a,b]=D.servicio.pasarela; muro(piso,a,b,.2,1.1,2.4); for(const s of [-.5,.5]) muro(negro,[a[0],a[1]+s],[b[0],b[1]+s],.05,.05,3.4); }
    const [x,z,ry]=D.servicio.casita; pon(blanco,caja(8,3,5,x,yPt+1.5,z,ry*G)); pon(escal,caja(8.4,.25,3.2,x,yPt+3.1,z,ry*G)); base=0; }

  /* ---- andén y muro rojo de afuera, abierto frente a cada acceso ---- */
  { const w=D.muro_exterior, abre=D.accesos.angulos.filter(a=>a>D.servicio.rampa_hasta).map(a=>[a-8,a+8]).concat([[s0+360-1,s1+360]]).sort((a,b)=>a[0]-b[0]); abre.forEach(([,b],i)=>{ const f=abre[(i+1)%abre.length][0]+(i===abre.length-1?360:0); if(f<=b) return; giro(rojo,[[w+.15,0],[w+.15,2],[w-.15,2],[w-.15,0]],b,f); }); }

  for(const [m,l] of lote){ const o=new THREE.Mesh(mergeGeometries(l.map(g=>{ g=g.index?g.toNonIndexed():g; if(!g.attributes.normal) g.computeVertexNormals(); for(const k of Object.keys(g.attributes)) if(!['position','normal','uv'].includes(k)) g.deleteAttribute(k); return g; })),m); o.castShadow=!telas.includes(m); o.receiveShadow=true; grupo.add(o); }

  /* ---- luces de noche: reflectores blancos sobre la cresta y cálidas al pie del muro ---- */
  const blancas=[], calidas=[]; for(let i=0;i<N;i+=4){ const p=P(i*paso,Ri+.4,H-1.5); blancas.push(p[0]+cx,p[1],p[2]+cz); }
  sectores.forEach(([,b],i)=>{ const f=sectores[(i+1)%sectores.length][0]+(i===sectores.length-1?360:0); for(let a=b+3;a<f-2;a+=7){ const p=P(a,R+1.6,yB+1.2); calidas.push(p[0]+cx,p[1],p[2]+cz); } });
  for(const c of D.accesos.angulos) for(let k=0;k<D.accesos.vanos;k++){ const p=P(c-medioA+(k+.5)*paso,R+largo*.4,baja(.4)+.2); calidas.push(p[0]+cx,p[1],p[2]+cz); }

  /* ---- sitio para eventos: origen en el centro del ruedo, a ras de arena; el público mira hacia -Z y la tarima va en z=-fondo ---- */
  const eventos=new THREE.Group(); eventos.name='plaza-eventos'; eventos.position.y=yR+.07; eventos.rotation.y=-(D.eventos.tarima_angulo+90)*G; grupo.add(eventos);
  const tarima=crearTarima({grupo:eventos,E:D.eventos,std,noche,caja,basico,liviano}); telas.push(...tarima.telas); eventos.updateWorldMatrix(true,true); for(const f of tarima.focos) blancas.push(...eventos.localToWorld(new THREE.Vector3(...f)).toArray());
  const E=D.eventos, K=E.pollito, pollito=K?crearPollito({grupo:eventos,P:{...K,piso:E.tarima_alto+.08,z:-E.tarima_fondo+E.tarima[1]/2-K.borde,mundo:eventos.rotation.y},noche,basico,liviano}):null; eventos.updateWorldMatrix(true,true);
  // dónde quedan los ojos de quien se para o se sienta en el punto p (del mundo); null si ahí no se puede estar
  const sitio=p=>{ const x=p.x-cx, z=p.z-cz, r=Math.hypot(x,z), a=Math.atan2(z,x)/G, en=(r,y)=>{ const q=P(a,r,y); return new THREE.Vector3(q[0]+cx,q[1],q[2]+cz); };
    const l=eventos.worldToLocal(p.clone()), arriba=tarima.encima(l); if(arriba&&pollito){ const q=pollito.grupo.position; if(Math.hypot(arriba.x-q.x,arriba.z-q.z)<1.7) arriba.x=q.x+1.7*(arriba.x<q.x?-1:1); } if(arriba) return eventos.localToWorld(arriba); if(r<D.ruedo+2&&tarima.debajo(l)) return null;
    if(r<D.ruedo+.4) return en(Math.min(r,D.ruedo-1),yR+1.7); if(r>R||p.y<yR+.8) return null;
    if(r>Ri-.6) return p.y>yG-1?en(Math.max(Ri+.7,Math.min(r,R-1.5)),yG+1.65):null;
    for(const n of [bajo,alto]) if(r>=n.de-2&&r<=n.a){ const dr=(n.a-n.de)/n.filas, k=Math.max(0,Math.min(n.filas-1,Math.floor((r-n.de)/dr))); return en(n.de+dr*(k+.3),n.desde+(n.hasta-n.desde)/n.filas*(k+1)+1.15); }
    return en(bajo.a+.8,yP+1.65); };
  // puestos para recorrer: [ángulo desde el frente de la tarima, radio, altura del punto]
  const puestos=D.eventos.puestos.map(([a,r,y])=>{ const q=P(D.eventos.tarima_angulo+180+a,r,y); return new THREE.Vector3(q[0]+cx,q[1],q[2]+cz); });
  return { grupo, eventos, blancas, calidas, telas, sitio, puestos, pollito, pantalla:tarima.pantalla };
}

/* ---- texturas ---- */
function lienzo(w,h){ const c=document.createElement('canvas'); c.width=w; c.height=h; return [c,c.getContext('2d')]; }
function textura(c){ const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; }
const azar=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(4242);
function ladrillos(g,x0,y0,w,h,bw,bh){ g.fillStyle='#8f6552'; g.fillRect(x0,y0,w,h); for(let j=0,y=0;y<h;j++,y+=bh) for(let x=j%2?-bw/2:0;x<w;x+=bw){ const l=43+azar()*11; g.fillStyle=`hsl(${13+azar()*5},${50+azar()*9}%,${l}%)`; g.fillRect(x0+x+1,y0+y+1,bw-2,bh-2); } }
function texArena(){ const [c,g]=lienzo(256,256); g.fillStyle='#cbb184'; g.fillRect(0,0,256,256); for(let k=0;k<5000;k++){ g.fillStyle=azar()<.5?'rgba(120,92,50,.13)':'rgba(255,240,205,.13)'; const s=1+azar()*2.5; g.fillRect(azar()*256,azar()*256,s,s); } return textura(c); }
// 2 m de muro: 8 ladrillos por hilada, 24 hiladas
function texLadrillo(){ const [c,g]=lienzo(512,512); ladrillos(g,0,0,512,512,64,512/24); const t=textura(c); t.repeat.set(3,3); return t; }
// una fila de la gradería, 4 asientos de 50 cm. De abajo arriba: frente 0-.4, banca .4-.6, espalda .6-.66, pasillo .66-1
function texGrada(){ const [c,g]=lienzo(256,256), Y=v=>256*(1-v), franja=(v0,v1,col)=>{ g.fillStyle=col; g.fillRect(0,Y(v1),256,Y(v0)-Y(v1)); };
  g.save(); g.beginPath(); g.rect(0,Y(.4),256,256); g.clip(); ladrillos(g,0,Y(.4),256,104,32,17); g.restore(); franja(.4,.6,'#cfc9be'); franja(.6,.66,'#8a5a48'); franja(.66,1,'#a39d93');
  for(let k=0;k<4;k++){ g.fillStyle='#ece7dc'; g.fillRect(k*64+9,Y(.37),44,Y(.13)-Y(.37)); g.fillStyle='rgba(60,45,38,.4)'; g.fillRect(k*64,Y(.6),2,Y(.4)-Y(.6)); g.fillRect(k*64+32,Y(1),1.5,Y(.66)-Y(1)); }
  g.fillStyle='rgba(50,45,40,.35)'; g.fillRect(0,Y(.83),256,1.5); return textura(c); }
// baranda verde: 'aros' termina en arcos redondos, 'barras' con pasamanos. 2 m de largo
function texBaranda(tipo){ const [c,g]=lienzo(256,128); g.strokeStyle='#1f6a48'; g.fillStyle='#1f6a48'; g.lineWidth=5;
  if(tipo==='aros'){ for(let x=0;x<256;x+=32){ g.beginPath(); g.moveTo(x+4,128); g.lineTo(x+4,18); g.arc(x+16,18,12,Math.PI,0); g.lineTo(x+28,128); g.stroke(); } g.fillRect(0,44,256,8); g.fillRect(0,108,256,8); }
  else { for(let x=8;x<256;x+=16) g.fillRect(x-2,6,4,122); g.fillRect(0,0,256,10); g.fillRect(0,112,256,9); }
  const t=textura(c); t.wrapT=THREE.ClampToEdgeWrapping; return t; }
// arriba el letrero de salida; abajo los números 1 a 8 dentro de un círculo
function texLetras(){ const [c,g]=lienzo(1024,256); g.textAlign='center'; g.textBaseline='middle'; g.fillStyle='#f4efe6'; g.font='800 84px Archivo, Arial, sans-serif'; g.fillText('SALIDA DE EMERGENCIA',512,68,980);
  g.fillStyle=g.strokeStyle='#23211f'; g.lineWidth=7; g.font='800 74px Archivo, Arial, sans-serif'; for(let k=0;k<8;k++){ g.beginPath(); g.arc(k*128+64,192,54,0,7); g.stroke(); g.fillText(k+1,k*128+64,197); } const t=textura(c); t.wrapT=THREE.ClampToEdgeWrapping; return t; }
