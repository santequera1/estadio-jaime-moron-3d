// Las motos de la avenida: se cuelan entre los carros, se adelantan en el semáforo y se meten por el carril de Transcaribe.
// Cuatro formas genéricas (de trabajo, de trabajo con parrillero, deportiva y automática), sin marcas. Local: +X el frente, +Z la derecha, las llantas en y=0, en metros.
// Cuántas son, a qué velocidad van y qué tantas invaden el solobús: plano/medidas.json, "motos".
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const PINTURA=1, CAMISA=2, CASCO=3, FARO=4, STOP=5, PANTALON=6, CAMISA2=7;   // qué color propio de cada moto recibe la pieza; 0 = el suyo
const V=(...a)=>new THREE.Vector3(...a), Y=V(0,1,0);

/* ============================ el modelo: f=0 de lejos, 1 de cerca en el celular, 2 de cerca ============================ */
export function forma(tipo,f,jinete=true){   // jinete: false, la moto sola
  const L=[], col=new THREE.Color(), n=[3,5,9][f], q=new THREE.Quaternion();
  const pon=(g,c,parte=0)=>{ g=g.index?g.toNonIndexed():g; g.deleteAttribute('uv'); const k=g.attributes.position.count, C=new Float32Array(k*3), P=new Float32Array(k).fill(parte); col.set(c); for(let i=0;i<k;i++) col.toArray(C,i*3); g.setAttribute('color',new THREE.BufferAttribute(C,3)); g.setAttribute('parte',new THREE.BufferAttribute(P,1)); L.push(g); };
  const tubo=(a,b,r,c,p=0,r2=r,m=n)=>{ const A=V(...a), B=V(...b), d=B.clone().sub(A), l=d.length(); pon(new THREE.CylinderGeometry(r2,r,l,m,1,f<2&&r<.03).applyQuaternion(q.setFromUnitVectors(Y,d.normalize())).translate(...A.add(B).multiplyScalar(.5).toArray()),c,p); };
  const miembro=(a,b,r,c,p=0)=>{ if(!f) return tubo(a,b,r,c,p,r,3); const A=V(...a), B=V(...b), d=B.clone().sub(A), l=d.length(); pon(new THREE.CapsuleGeometry(r,l,f>1?2:1,f>1?8:5).applyQuaternion(q.setFromUnitVectors(Y,d.normalize())).translate(...A.add(B).multiplyScalar(.5).toArray()),c,p); };
  const bola=(x,y,z,a,b,c,color,p=0,giro=0)=>pon(new THREE.SphereGeometry(1,[5,7,12][f],[2,5,8][f]).scale(a,b,c).rotateZ(giro).translate(x,y,z),color,p);
  const caja=(x,y,z,a,b,c,color,p=0,giro=0)=>pon(new THREE.BoxGeometry(a,b,c).rotateZ(giro).translate(x,y,z),color,p);
  // pieza de perfil con los bordes matados, centrada en z
  const perfil=(pts,w,c,p=0,z=0,b=.018)=>{ const s=new THREE.Shape(); s.moveTo(...pts[0]); for(const k of pts.slice(1)) k.length>2?s.quadraticCurveTo(...k):s.lineTo(...k); pon(new THREE.ExtrudeGeometry(s,{depth:f>1?w-2*b:w,bevelEnabled:f>1,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:[1,2,4][f]}).translate(0,0,z-(f>1?w-2*b:w)/2),c,p); };
  const NEG='#141516', GRIS='#3a3d40', MET='#8e9396', CRO='#b9bdc0', PIEL='#8a5a3c', sc=tipo==='automatica', dp=tipo==='deportiva', R=sc?.25:.305, ex=sc?.62:.66;

  /* llantas */
  for(const x of [ex,-ex]){ const w=x<0?(dp?.068:.055):.046;
    if(!f){ pon(new THREE.CylinderGeometry(R,R,w*1.7,7).rotateX(Math.PI/2).translate(x,R,0),NEG); continue; }
    pon(new THREE.TorusGeometry(R-w,w,f>1?6:4,f>1?22:12).translate(x,R,0),NEG); pon(new THREE.TorusGeometry(R-w*1.75,.013,3,f>1?22:12).scale(1,1,1.9).translate(x,R,0),sc||dp?'#26282a':MET);
    tubo([x,R,-.055],[x,R,.055],.045,GRIS); if(f>1) pon(new THREE.CylinderGeometry(.115,.115,.006,18).rotateX(Math.PI/2).translate(x,R,x>0?.062:-.062),CRO);
    const k=sc||dp?5:f>1?8:5; for(let i=0;i<k;i++){ const a=i/k*Math.PI*2, r=R-w*1.7; pon(new THREE.BoxGeometry(r,sc||dp?.032:.009,sc||dp?.02:.009).translate(r/2,0,0).rotateZ(a).translate(x,R,0),sc||dp?'#26282a':MET); } }
  const guarda=(x,r,a0,a1,w,c,p)=>{ const g=new THREE.CylinderGeometry(r,r,w,f>1?12:6,1,true,0,a1-a0).rotateX(Math.PI/2).rotateZ(a0+Math.PI/2).translate(x,R,0); const h=g.clone(); h.scale(1,1,1); const ix=h.index.array; for(let i=0;i<ix.length;i+=3){ const t=ix[i]; ix[i]=ix[i+1]; ix[i+1]=t; } const N=h.attributes.normal; for(let i=0;i<N.array.length;i++) N.array[i]*=-1; pon(g,c,p); pon(h,NEG); };

  /* ---- automática: escudo adelante, piso para los pies y cola ancha ---- */
  if(sc){
    perfil([[.40,.98],[.55,.86,.56,.70],[.52,.42],[.36,.30],[.32,.36],[.42,.62],[.33,.96]],.34,'#fff',PINTURA); perfil([[.30,.36],[.40,.28],[-.12,.24],[-.16,.33]],.32,NEG);
    perfil([[-.12,.36],[-.14,.62,-.10,.70],[-.84,.80],[-.90,.79,-.86,.70],[-.74,.56,-.52,.50],[-.30,.46,-.22,.34]],.27,'#fff',PINTURA,0,.03); perfil([[-.06,.70],[-.10,.78,-.30,.78],[-.80,.84],[-.82,.77],[-.12,.68]],.27,NEG);
    if(f){ guarda(ex,R+.03,.35,2.5,.12,'#fff',PINTURA); tubo([ex,R,.075],[.44,.72,.05],.02,MET); tubo([ex,R,-.075],[.44,.72,-.05],.02,MET); bola(-.42,.36,-.02,.24,.12,.12,GRIS); tubo([-.35,.30,.17],[-.80,.36,.19],.05,GRIS,0,.06); bola(.50,.79,0,.05,.075,.13,NEG); }
    bola(.535,.78,0,.035,.055,.10,'#fff',FARO); caja(-.915,.755,0,.03,.07,.20,'#c01016',STOP); tubo([.36,.94,0],[.33,1.02,0],.03,NEG); }
  /* ---- las de trabajo y la deportiva: tanque, motor a la vista y sillín ---- */
  else {
    for(const s of f?[1,-1]:[0]){ tubo([ex,R,s*.085],[.435,.93,s*.085],.024,MET); if(f) tubo([.55,.62,s*.085],[.435,.93,s*.085],.033,NEG); }
    if(f) guarda(ex,R+.035,.55,2.45,.115,'#fff',PINTURA); else caja(ex,.62,0,.3,.05,.1,'#fff',PINTURA);
    // tanque y tijas
    if(dp){ perfil([[.42,.80],[.40,.98,.20,1.00],[-.02,.90],[-.10,.80],[.08,.70],[.30,.62],[.46,.66]],.29,'#fff',PINTURA,0,.03); perfil([[.60,.98],[.72,.84],[.62,.74],[.46,.78],[.45,1.0]],.20,'#fff',PINTURA); bola(.665,.845,0,.05,.05,.085,'#fff',FARO); }
    else { bola(.17,.87,0,.27,.115,.135,'#fff',PINTURA,.09); if(f){ perfil([[.36,.84],[.38,.70],[.22,.64],[.10,.78]],.27,'#fff',PINTURA); pon(new THREE.CylinderGeometry(.032,.032,.02,n).translate(.20,.985,0),CRO); } bola(.555,.90,0,.09,.095,.095,NEG); bola(.60,.90,0,.052,.082,.082,'#fff',FARO); }
    // sillín, costados y cola
    if(dp){ perfil([[-.05,.84],[-.30,.80],[-.42,.90],[-.78,.97],[-.76,.92],[-.40,.82],[-.10,.74]],.23,NEG); perfil([[-.12,.76],[-.42,.84],[-.88,.98],[-.84,.88],[-.50,.72],[-.18,.62]],.20,'#fff',PINTURA); caja(-.875,.93,0,.03,.05,.14,'#c01016',STOP); }
    else { perfil([[-.05,.90],[-.14,.86,-.30,.87],[-.72,.92],[-.76,.86],[-.70,.82],[-.08,.80]],.25,NEG,0,0,.024); perfil([[-.10,.80],[-.72,.84],[-.78,.78],[-.46,.66],[-.16,.60]],.20,'#fff',PINTURA); caja(-.80,.79,0,.04,.08,.13,'#c01016',STOP); }
    caja(.06,.40,0,.36,.25,.22,GRIS); if(f){ caja(.17,.60,0,.15,.22,.17,'#55595c',0,-.35); if(f>1) for(let i=0;i<5;i++) caja(.13+i*.018,.53+i*.042,0,.19,.012,.21,MET,0,-.35); for(const s of [1,-1]) pon(new THREE.CylinderGeometry(.095,.095,.03,n).rotateX(Math.PI/2).translate(-.02,.40,s*.125),'#5d6164');
      tubo([.38,.80,0],[.24,.32,0],.022,NEG); for(const s of [1,-1]){ tubo([-.12,.38,s*.09],[-ex,R,s*.09],.022,GRIS); tubo([-.40,.76,s*.115],[-ex+.04,R+.05,s*.115],.026,dp?'#b01818':CRO); tubo([-.02,.29,s*.13],[-.02,.29,s*.27],.014,NEG); }
      tubo([.26,.56,.06],[.26,.30,.13],.02,CRO); tubo([.26,.30,.13],[-.18,.27,.15],.02,CRO); tubo([-.18,.27,.15],[-.80,dp?.46:.36,.18],.045,dp?NEG:CRO,0,dp?.06:.045);
      guarda(-ex,R+.04,.75,2.1,.12,NEG,0); } }
  /* manubrio, espejos, placa */
  const mx=sc?.30:.40, my=sc?1.04:dp?.99:1.04; for(const s of f?[1,-1]:[]){ tubo([mx+.03,my-.05,0],[mx,my,s*.17],.013,NEG); tubo([mx,my,s*.17],[mx-.06,my,s*.35],.018,NEG); tubo([mx,my,s*.20],[mx+.02,my+.17,s*.27],.007,NEG); bola(mx+.02,my+.20,s*.28,.012,.04,.062,NEG); } if(!f) caja(mx,my,0,.05,.04,.66,NEG);
  if(f){ caja(sc?-.93:-.86,sc?.60:dp?.72:.62,0,.012,.12,.20,'#e9b90f',0,-.25); caja(mx+.05,my-.03,0,.05,.07,.13,NEG,0,-.5); }

  /* ---- quien maneja: casco, camisa de manga corta, jean y tenis ---- */
  const gente=(x0,alto,manos,pie,rodilla,incl,CAMISA=2)=>{ const cx=x0, cy=alto, hx=cx+incl, hy=cy+.46, m=f?1:0;
    if(f){ const g=new THREE.CapsuleGeometry(.135,.27,f>1?3:1,f>1?11:7).scale(.86,1,1.22).translate(0,.225,0).rotateZ(-Math.atan2(incl,.46)).translate(cx,cy,0); pon(g,'#fff',CAMISA); } else { const g=new THREE.CylinderGeometry(.19,.14,.5,5).scale(.8,1,1.1).translate(0,.25,0).rotateZ(-Math.atan2(incl,.46)).translate(cx,cy,0); pon(g,'#fff',CAMISA); }
    bola(hx+.045,hy+.20,0,.145,.15,.13,'#fff',CASCO); if(f){ bola(hx+.085,hy+.195,0,.118,.066,.112,'#0b0d10'); tubo([hx,hy-.02,0],[hx+.02,hy+.1,0],.05,PIEL); }
    for(const s of [1,-1]){ const H=[hx-.01,hy-.03,s*.165], M=[manos[0],manos[1],s*manos[2]], C=[(H[0]+M[0])/2-.03,(H[1]+M[1])/2-.07,s*(Math.max(.17,manos[2])+.03)];
      if(f){ const k=H.map((v,i)=>v+(C[i]-v)*.72); miembro(H,k,.056,'#fff',CAMISA); miembro(k,C,.042,PIEL); miembro(C,M,.038,PIEL); } else miembro(H,M,.05,PIEL);
      const K=[rodilla[0],rodilla[1],s*rodilla[2]], F=[pie[0],pie[1],s*pie[2]]; miembro([cx,cy+.02,s*.085],K,.078,'#fff',PANTALON); miembro(K,F,.056,'#fff',PANTALON); if(f) bola(F[0]+.05,F[1]-.045,F[2],.125,.05,.05,'#e4e4e2'); } };
  const pa=tipo==='parrillero', x0=sc?-.24:dp?-.20:pa?-.12:-.20, a0=sc?.86:dp?.90:.94;
  if(jinete) gente(x0,a0,[mx-.05,my+.02,.30],sc?[.16,.35,.13]:[-.02,.33,.18],sc?[.20,.70,.17]:[.20,.74,.20],dp?.22:.08);
  if(pa&&jinete) gente(-.52,.97,[-.10,1.10,.15],[-.36,.40,.20],[-.20,.80,.24],.05,CAMISA2);
  const g=mergeGeometries(L); g.computeBoundingSphere(); return g;
}

/* ============================ andando ============================ */
const TIPOS=['trabajo','parrillero','deportiva','automatica'], LARGO=2.05, SOLO=4.45, ORILLA=5.84;   // SOLO: por el carril del bus; ORILLA: pegada a los separadores, cuando hay un bus cerca
export function crearMotos({world, MED, enAv, noche, carros, transcaribe, semaforo, trancon=null, liviano=false, basico=false}){
  const K=MED.motos, T=trancon, F=T?{...MED.trafico,de:T.de,a:T.a}:MED.trafico; if(!K||!F) return null;   // trancon (?trancon): muchas más, en un tramo corto, y el choque
  const g=new THREE.Group(); g.name='motos'; world.add(g); const huecos=MED.estacion?.separadores?.libres??[], az=(a,b)=>a+Math.random()*(b-a), uno=l=>l[Math.floor(Math.random()*l.length)];
  const N=Math.round((T?T.motos:K.cantidad)*(basico?.3:liviano?.55:1)), motos=[], buses=transcaribe?.andan??[], van=carros?.van??[];
  const [C1,C2]=MED.avenida.carriles, RAYA=(C1+C2)/2, AFUERA=MED.avenida.borde-.88;   // por la raya entre los dos carriles, o pegada al andén
  const raya=T?()=>uno([7,RAYA-.42,RAYA+.42,AFUERA,AFUERA]):()=>Math.random()<.4?AFUERA:RAYA;   // en el trancón también se meten pegadas al separador y van de a dos entre los carriles
  // en el trancón, frente a la cebra se llena todo el ancho de la calzada, dos filas por puesto; y por el solobús del choque se pasa de a una, pegada al separador
  const PUESTOS=[7,7.85,8.7,9.55,10.4,11.25,12.1,12.95,13.8], CH=T?.choque, AC=CH?{s:CH.sentido,cerca:CH.sentido>0?CH.x[0]:CH.x[1],lejos:CH.sentido>0?CH.x[1]:CH.x[0]}:null, ocupa={1:new Map(),'-1':new Map()};
  const pSolo=o=>AC&&o.s===AC.s&&(AC.cerca-o.x)*o.s>-3&&(AC.cerca-o.x)*o.s<90?.25:K.por_solobus;   // con el choque adelante, casi todas se salen del solobús
  const n1=T?Math.round(N*T.al_oriente):Math.ceil(N/2);
  for(let i=0;i<N;i++){ const s=T?(i<n1?1:-1):i%2?1:-1, j=T?(s>0?i:i-n1):i>>1, solo=Math.random()<K.por_solobus, base=raya(); motos.push({ s, x:F.de+(j+.5+az(-.3,.3))*(F.a-F.de)/(T?(s>0?n1:N-n1):n1), base, solo, d:solo?SOLO:base, m:0, v:12, vel:az(...K.velocidad), afan:Math.random()<K.se_pasan_el_rojo, ac:az(2.4,3.8), fase:az(0,40), rol:0, hueco:-1, tipo:uno([0,0,1,1,2,3,3]),
    pinta:new THREE.Color(uno(['#b3151b','#b3151b','#15181c','#15181c','#1d3f8f','#d9dcdd','#e06a12','#2a2d31','#c9b21b','#0f6b4a'])), ropa:[new THREE.Color(uno(['#e9e6df','#c4231f','#1f3f7d','#e8c21c','#2b2f33','#3f7f56','#d77a2a','#7fa8c9','#111315'])),new THREE.Color(uno(['#2b3a55','#1c2433','#4a5a70','#26282b','#7a6a52']))], casco:uno([.03,.03,.03,.75,.75,.35]), p:V(), Q:new THREE.Quaternion(), e:1 }); }

  /* un solo material: cada moto trae su pintura, su camisa, su pantalón y su casco */
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.52,metalness:.12,emissive:'#ffffff',emissiveIntensity:0}); noche.push([mat,1]);
  mat.onBeforeCompile=s=>{ s.vertexShader='attribute float parte; attribute vec4 ropa; attribute vec3 jean; varying vec3 vLuz;\n'+s.vertexShader.replace('#include <color_vertex>',`vColor=color; vLuz=vec3(0.);
      if(parte>6.5) vColor=mix(ropa.zxy,vec3(.75),.25); else if(parte>5.5) vColor=jean; else if(parte>4.5) vLuz=vec3(1.,.03,.02); else if(parte>3.5) vLuz=vec3(1.,.93,.78); else if(parte>2.5) vColor=vec3(ropa.w); else if(parte>1.5) vColor=ropa.xyz; else if(parte>.5) vColor=instanceColor;`);
    s.fragmentShader='varying vec3 vLuz;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance=vLuz*(.55+2.6*totalEmissiveRadiance);'); };   // de día también llevan la luz prendida
  const hacer=(t,f)=>{ const k=Math.max(1,motos.filter(o=>o.tipo===t).length), im=new THREE.InstancedMesh(forma(TIPOS[t],f),mat,k); im.setColorAt(0,new THREE.Color()); for(const [n,z] of [['ropa',4],['jean',3]]) im.geometry.setAttribute(n,new THREE.InstancedBufferAttribute(new Float32Array(k*z),z).setUsage(THREE.DynamicDrawUsage)); im.count=0; im.visible=false; im.frustumCulled=false; im.receiveShadow=true; im.raycast=()=>{}; g.add(im); return im; };
  const mov=TIPOS.map((_,t)=>[hacer(t,0),hacer(t,basico||liviano?1:2)]);
  const mc=document.createElement('canvas'); mc.width=64; mc.height=32; { const c=mc.getContext('2d'); c.filter='blur(4px)'; c.fillStyle='#000'; c.fillRect(8,9,48,14); }
  const piso=new THREE.InstancedMesh(new THREE.PlaneGeometry(2.5,1.05).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(mc),transparent:true,opacity:.7,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),N); piso.frustumCulled=false; piso.raycast=()=>{}; g.add(piso);

  // hueco entre separadores por el que va pasando (o al que llega), en metros por delante: [entrada, salida]
  const paso=(o)=>{ for(let i=0;i<huecos.length;i++){ const [a,b]=huecos[i], en=((o.s>0?a:b)-o.x)*o.s, sa=((o.s>0?b:a)-o.x)*o.s; if(en<3.2&&sa>0) return [i,en,sa]; } return null; };
  const busCerca=(o,atras,delante)=>buses.some(b=>b.userData.s===o.s&&(b.userData.x-o.x)*o.s>-atras-9&&(b.userData.x-o.x)*o.s<delante+9);
  let t=0;
  const deSentido={ 1:motos.filter(o=>o.s>0), '-1':motos.filter(o=>o.s<0) }, carrosDe={ 1:van.filter(c=>c.d>0), '-1':van.filter(c=>c.d<0) };
  function conduce(o,dt,lento){ const D=Math.abs(o.d), mias=deSentido[o.s], suyos=carrosDe[o.s];
    const espera=semaforo&&!o.afan?semaforo.falta(o,o.x,o.s,o.v,1.2):Infinity, rojo=espera<(o.solo?130:60);
    /* 1. por dónde quiere ir */
    const h=paso(o); if(!h) o.hueco=-1; else if(o.hueco!==h[0]&&o.v>1.5){   // al llegar al hueco decide si se cambia de lado; mientras no esté despejado, lo sigue intentando
      if(o.quiere!==h[0]*2+1&&o.quiere!==h[0]*2+2) o.quiere=Math.random()<pSolo(o)?h[0]*2+1:h[0]*2+2; const alSolo=o.quiere%2===1;
      if(alSolo===o.solo) o.hueco=h[0]; else { const falta=Math.abs(D-(alSolo?ORILLA:7.6))/.5+2.6, libre=!suyos.some(c=>Math.abs(c.d)<Math.max(D,8.2)+1.2&&(c.u-o.x)*o.s<7&&(c.u-o.x)*o.s>-6.4-Math.max(0,c.v-o.v)*2.4)&&!(alSolo&&busCerca(o,22,12))&&!mias.some(p=>p!==o&&p.solo===alSolo&&Math.abs(Math.abs(p.d)-RAYA)<(alSolo?99:2)&&(p.x-o.x)*o.s<4&&(p.x-o.x)*o.s>-4.5-Math.max(0,p.v-9)*2);
        if(h[2]>falta&&libre&&!(rojo&&espera<9)){ o.solo=alSolo; if(!alSolo) o.base=T?raya():RAYA; o.hueco=h[0]; o.puesto=0; } } }
    // trancón: antes del choque, la mitad se sale del solobús por encima del separador y se le mete a las de la calzada, sin caerle encima a la que va al lado
    if(AC&&o.s===AC.s&&o.solo){ const a=(AC.cerca-o.x)*o.s; if(a<80&&a>9){ o.cuela??=Math.random()<.5; if(o.cuela&&!mias.some(p=>p!==o&&!p.solo&&Math.abs(Math.abs(p.d)-7)<.9&&Math.abs(p.x-o.x)<2.6)){ o.solo=false; o.base=uno([7,7,RAYA-.42,RAYA+.42]); o.puesto=0; } } }
    /* 2. el semáforo: los afanados se lo pasan; los demás se adelantan hasta la cebra, frente a los carros */
    const falta=espera;
    if(rojo&&!o.solo&&falta<14&&!o.puesto){ if(T){ const m=ocupa[o.s]; let k=0, n=2; for(const q of PUESTOS){ const c=m.get(q)||0; if(c<n||c===n&&k&&Math.abs(q-D)<Math.abs(k-D)){ k=q; n=c; } } if(k){ o.puesto=k; m.set(k,n+1); } }
      else { const op=o.base>C2?[C2,AFUERA]:[C1,C2,RAYA]; o.puesto=op.find(k=>!mias.some(p=>p!==o&&p.puesto===k))||0; } }
    if(!rojo) o.puesto=0;
    const fila=o.solo&&(rojo||busCerca(o,40,60)); let meta=o.solo?(fila?ORILLA:SOLO+.35*Math.sin(o.x*.03+o.fase)):o.puesto&&falta<3.4?o.puesto:o.base+.12*Math.sin(o.x*.05+o.fase);
    const ac=AC&&o.s===AC.s?[(AC.cerca-o.x)*o.s,(AC.lejos-o.x)*o.s]:null;   // metros hasta donde empieza el choque y hasta donde termina
    if(ac&&o.solo&&ac[0]<40&&ac[1]>-12) meta=ORILLA;
    // mientras no termina el separador, no lo pisa; y no se le tira encima a la que lleva al lado
    if(h&&h[1]>-1.3) meta=D>6.35?Math.max(meta,7):Math.min(meta,ORILLA);
    if(!o.solo) for(const p of mias) if(p!==o&&!p.solo&&Math.abs(p.x-o.x)<3.2){ const k=Math.abs(p.d), quita=T&&Math.abs(k-D)<.95&&Math.abs(p.x-o.x)<2.4;   // en el trancón, a la que se le mete al lado le abre espacio
      if(k>D) meta=Math.min(meta,quita?k-1:Math.max(D,k-1)); else meta=Math.max(meta,quita?k+1:Math.min(D,k+1)); }
    // y nunca se corre contra el costado de un carro que lleva al lado: lo espera, o se le mete por delante con espacio para que el carro alcance a frenar
    if(T&&!o.solo) for(const c of suyos){ const dx=(c.u-o.x)*o.s; if(dx>-c.media-2.5-Math.max(0,c.v-o.v)*2&&dx<c.media+2.3+Math.max(0,o.v-c.v)){ const k=Math.abs(c.d);   // ni llegar a su carril ni atravesarlo,
      if(D<k){ meta=Math.min(meta,k-1.3); if(D>k-2.4) o.m=Math.min(o.m,Math.max(0,(k-1.3-D)*.45)); } else { meta=Math.max(meta,k+1.3); if(D<k+2.4) o.m=Math.max(o.m,Math.min(0,(k+1.3-D)*.45)); } } }   // y si venía corriéndose hacia él, ahí mismo para
    /* 3. velocidad: despacio entre carros parados o al cambiarse; sin pegarse al de adelante */
    let v=o.vel; if(!o.solo&&lento[o.s]&&(semaforo.linea[o.s]-o.x)*o.s>-4&&(semaforo.linea[o.s]-o.x)*o.s<lento[o.s]+12) v=Math.min(v,7.5); if(Math.abs(meta-D)>1.2) v=Math.min(v,9.5);
    const freno=(hueco,vd)=>{ v=Math.min(v,Math.sqrt(Math.max(0,vd*vd+2*4.2*(hueco-.35)))); if(hueco<.35) v=Math.min(v,vd*.9); };
    // junto al choque: si no alcanza a estar pegada al separador, espera; pasa despacio, mirando, y las de la calzada de al lado también aflojan
    if(ac){ if(o.solo&&ac[0]<40&&ac[1]>-2){ if(D<ORILLA-.3&&ac[0]>0) freno(ac[0]-1.4,0); if(ac[0]<7) v=Math.min(v,4.5); } else if(!o.solo&&ac[0]<16&&ac[1]>-6) v=Math.min(v,7); }
    if(falta<Infinity) freno(falta+.35,0);
    for(const p of mias) if(p!==o){ const x=(p.x-o.x)*o.s; if(x>0&&x<45&&(o.solo&&p.solo||Math.abs(Math.abs(p.d)-D)<(rojo?1.02:.88))) freno(x-LARGO-.25,p.v); }
    if(!o.solo||D>6) for(const c of suyos) if(Math.abs(Math.abs(c.d)-D)<1.34){ const x=(c.u-o.x)*o.s; if(x>1&&x<45) freno(x-LARGO/2-2.7,c.v); }
    o.v+=Math.max(-7.5*dt,Math.min(o.ac*dt,v-o.v)); if(o.v<.02) o.v=0;
    /* 4. avanza y dobla: solo se corre de lado si va andando, y se acuesta en la curva */
    const e=o.v*dt, k=o.puesto?.75:.62, quiere=Math.max(-k,Math.min(k,(meta-D)*.45)), m0=o.m; o.m+=(quiere-o.m)*Math.min(1,e*.75); o.d=o.s*Math.max(4,D+o.m*e); const a=enAv(o.x,0)[2]; o.x+=o.s*e*Math.cos(a)/Math.sqrt(1+o.m*o.m);
    const lado=e>1e-4?(o.m-m0)/e*o.v*o.v/9.8:0; o.rol+=(Math.max(-.42,Math.min(.42,lado*1.1))-o.rol)*Math.min(1,dt*6);
    if(o.s>0?o.x>F.a:o.x<F.de){ o.x=o.s>0?F.de:F.a; o.base=raya(); o.solo=Math.random()<K.por_solobus; o.d=o.s*(o.solo?SOLO:o.base); o.m=0; o.hueco=-1; o.quiere=0; o.puesto=0; o.cuela=undefined;
      // en el trancón la fila puede llegar hasta donde vuelven a salir: entra detrás de la última, sin dejarse ver, en vez de caerle encima
      if(T){ let cola=Infinity, vc=o.v; for(const p of mias) if(p!==o&&p.solo===o.solo){ const k=(p.x-o.x)*o.s; if(k<2.4&&k<cola){ cola=k; vc=p.v; } } if(cola<Infinity){ o.x+=o.s*Math.min(0,cola-2.5); o.v=Math.min(o.v,vc); } } } }

  const M4=new THREE.Matrix4(), fr=new THREE.Frustum(), bola=new THREE.Sphere(V(),2), qr=new THREE.Quaternion(), X=V(1,0,0), tam=V(), radio=basico?24:liviano?34:42;
  function anima(dt,cam){ t+=dt;
    // hasta dónde llega la fila de carros parados en cada sentido
    const lento={1:0,'-1':0}; if(semaforo) for(const c of van) if(c.v<3){ const s=Math.sign(c.d), x=(semaforo.linea[s]-c.u)*s; if(x>0&&x<140) lento[s]=Math.max(lento[s],x); }
    if(T){ for(const s of [1,-1]) ocupa[s].clear(); for(const o of motos) if(o.puesto) ocupa[o.s].set(o.puesto,(ocupa[o.s].get(o.puesto)||0)+1); }
    for(const o of motos) conduce(o,dt,lento);
    cam.updateMatrixWorld(); fr.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)); for(const l of mov) l[0].count=l[1].count=0; piso.count=0;
    for(const o of motos){ const [x,z]=enAv(o.x,o.d); o.p.set(x,0,z); bola.center.copy(o.p); const A=enAv(o.x-1.5,o.d), B=enAv(o.x+1.5,o.d), a=Math.atan2(-(B[1]-A[1])*o.s,(B[0]-A[0])*o.s)-Math.atan(o.m);
      o.Q.setFromAxisAngle(Y,a).multiply(qr.setFromAxisAngle(X,o.rol)); const w=Math.max(.01,Math.min(1,(o.x-F.de)/15,(F.a-o.x)/15)); o.e=w; if(!fr.intersectsSphere(bola)) continue;
      M4.compose(o.p,o.Q,tam.set(w,w,w)); const im=mov[o.tipo][o.p.distanceToSquared(cam.position)<radio*radio?1:0], j=im.count++; im.setMatrixAt(j,M4); im.setColorAt(j,o.pinta); const [c,q]=o.ropa; im.geometry.attributes.ropa.setXYZW(j,c.r,c.g,c.b,o.casco); im.geometry.attributes.jean.setXYZ(j,q.r,q.g,q.b);
      M4.compose(tam.copy(o.p).setY(.05),qr.setFromAxisAngle(Y,a),V(w,w,w)); piso.setMatrixAt(piso.count++,M4); }
    for(const l of mov) for(const im of l){ im.visible=im.count>0; if(im.visible) im.instanceMatrix.needsUpdate=im.instanceColor.needsUpdate=im.geometry.attributes.ropa.needsUpdate=im.geometry.attributes.jean.needsUpdate=true; } piso.visible=piso.count>0; piso.instanceMatrix.needsUpdate=true; }
  return { grupo:g, anima, motos, telas:[piso], material:mat };
}
