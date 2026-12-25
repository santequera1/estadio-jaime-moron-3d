// Dollarcity frente a la tribuna norte, cruzando la calle. Según capturas de Street View (agosto de 2025).
// Origen local: centro de la fachada, a ras de piso; la fachada mira a la calle (+Z, hacia el estadio) y +X es el oriente.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// contornos del letrero, calcados del logo: [exterior, huecos...] con ancho total 1 y origen en el centro abajo
const LETRAS=[[[[0.3938,0.1584],[0.3906,0.1548],[0.3906,0.0723],[0.3953,0.061],[0.4068,0.0507],[0.4251,0.0448],[0.436,0.0448],[0.4451,0.0475],[0.4552,0.054],[0.4575,0.0525],[0.4555,0.0457],[0.4472,0.0375],[0.4384,0.0339],[0.4263,0.0327],[0.4042,0.0386],[0.4003,0.038],[0.3988,0.0357],[0.3988,0.0298],[0.4039,0.0088],[0.4095,0.0047],[0.4322,0.0],[0.4525,0.0],[0.467,0.0035],[0.4823,0.0124],[0.4912,0.0224],[0.4971,0.0339],[0.5,0.0451],[0.4994,0.1563],[0.495,0.159],[0.4593,0.159],[0.4549,0.1563],[0.4543,0.0958],[0.4525,0.0908],[0.4496,0.0879],[0.4431,0.087],[0.4381,0.0908],[0.4363,0.0958],[0.4357,0.1563],[0.4313,0.159]]],[[[0.2334,0.1584],[0.2305,0.1557],[0.229,0.1469],[0.2296,0.0504],[0.234,0.0472],[0.2729,0.0475],[0.2759,0.0513],[0.2753,0.1557],[0.2709,0.159]]],[[[0.1205,0.1477],[0.1128,0.1389],[0.1069,0.1295],[0.1016,0.1127],[0.1016,0.0935],[0.1028,0.0876],[0.1098,0.0705],[0.1163,0.0613],[0.1261,0.0531],[0.1358,0.0484],[0.1491,0.0448],[0.18,0.0448],[0.1918,0.0472],[0.2051,0.0525],[0.2083,0.056],[0.2134,0.0805],[0.2128,0.0879],[0.2083,0.0891],[0.1957,0.0835],[0.1812,0.0799],[0.1738,0.0799],[0.1653,0.0823],[0.1585,0.0867],[0.1544,0.0917],[0.152,0.097],[0.152,0.1079],[0.1544,0.1144],[0.1594,0.1197],[0.1715,0.125],[0.1836,0.125],[0.1968,0.1215],[0.2081,0.1168],[0.2116,0.1174],[0.2134,0.1206],[0.2134,0.1244],[0.2078,0.1498],[0.1983,0.156],[0.1883,0.159],[0.173,0.1613],[0.155,0.1613],[0.1382,0.1578],[0.1311,0.1548]]],[[[-0.1013,0.1536],[-0.1143,0.1392],[-0.119,0.1295],[-0.1237,0.1115],[-0.1225,0.0864],[-0.1196,0.0764],[-0.1113,0.0613],[-0.0981,0.0495],[-0.0857,0.0448],[-0.0677,0.0448],[-0.052,0.0516],[-0.0453,0.0472],[-0.0093,0.0481],[-0.0072,0.0513],[-0.0072,0.1539],[-0.0084,0.1566],[-0.0122,0.159],[-0.0441,0.159],[-0.0497,0.1533],[-0.0523,0.1533],[-0.0665,0.1601],[-0.0821,0.1613],[-0.0907,0.159]],[[-0.0653,0.1247],[-0.0568,0.1221],[-0.0529,0.1162],[-0.0529,0.0899],[-0.0547,0.0861],[-0.0618,0.0811],[-0.0668,0.0811],[-0.073,0.084],[-0.0792,0.0917],[-0.0815,0.0982],[-0.0815,0.1079],[-0.078,0.1156],[-0.0718,0.1221]]],[[[0.0851,0.1601],[0.0798,0.1625],[0.0653,0.1625],[0.0553,0.159],[0.0473,0.1533],[0.0397,0.159],[0.004,0.159],[0.0001,0.1566],[-0.001,0.1539],[-0.001,0.0513],[0.001,0.0481],[0.0408,0.0472],[0.0435,0.0484],[0.0447,0.0504],[0.0447,0.0832],[0.047,0.0941],[0.0512,0.1023],[0.0579,0.1091],[0.0689,0.1144],[0.0798,0.1156],[0.0916,0.1121],[0.0957,0.1141],[0.0966,0.1197],[0.0889,0.1545]]],[[[-0.4997,0.1867],[-0.5,0.0537],[-0.4968,0.0501],[-0.418,0.0495],[-0.4062,0.0519],[-0.3927,0.0578],[-0.3859,0.0631],[-0.3764,0.0752],[-0.3711,0.0879],[-0.3685,0.0894],[-0.3579,0.0696],[-0.3478,0.0596],[-0.3325,0.0507],[-0.3157,0.046],[-0.2977,0.046],[-0.2844,0.0495],[-0.2691,0.0572],[-0.2579,0.0672],[-0.2485,0.0823],[-0.2443,0.097],[-0.2443,0.1079],[-0.2479,0.1224],[-0.2526,0.1321],[-0.2585,0.1398],[-0.2667,0.1477],[-0.2768,0.1539],[-0.2906,0.159],[-0.306,0.1613],[-0.3228,0.159],[-0.3316,0.156],[-0.3467,0.1477],[-0.3579,0.1365],[-0.3629,0.1289],[-0.3658,0.1277],[-0.3682,0.1324],[-0.3705,0.1492],[-0.3764,0.164],[-0.3859,0.1761],[-0.3986,0.1843],[-0.4168,0.1896],[-0.4959,0.1896]],[[-0.3098,0.1191],[-0.3036,0.1191],[-0.2971,0.1168],[-0.2918,0.1118],[-0.2889,0.1056],[-0.2889,0.1006],[-0.2918,0.0944],[-0.2959,0.0905],[-0.3048,0.087],[-0.3086,0.087],[-0.3183,0.0911],[-0.3222,0.0953],[-0.3245,0.1017],[-0.3245,0.1056],[-0.3216,0.1118],[-0.3163,0.1168]],[[-0.4404,0.1439],[-0.4369,0.1439],[-0.4295,0.141],[-0.4233,0.1345],[-0.4198,0.1244],[-0.4198,0.1147],[-0.4233,0.1047],[-0.4295,0.0982],[-0.4369,0.0953],[-0.4416,0.0955],[-0.4449,0.0997],[-0.4449,0.1395]]],[[[-0.1774,0.1932],[-0.1803,0.1911],[-0.1815,0.1881],[-0.1815,0.0522],[-0.1803,0.0495],[-0.1765,0.0472],[-0.1361,0.0472],[-0.1323,0.0504],[-0.1323,0.1902],[-0.1352,0.1932]]],[[[-0.2375,0.1929],[-0.2405,0.189],[-0.2405,0.0522],[-0.2393,0.0492],[-0.2364,0.0472],[-0.1942,0.0475],[-0.1912,0.0513],[-0.1912,0.1902],[-0.1942,0.1932]]],[[[0.3425,0.1943],[0.3107,0.1861],[0.3039,0.1831],[0.3021,0.1787],[0.3018,0.1613],[0.2998,0.1592],[0.2945,0.1587],[0.2906,0.1548],[0.2827,0.1206],[0.2862,0.118],[0.2989,0.118],[0.3015,0.1162],[0.3033,0.1112],[0.3021,0.1068],[0.3033,0.077],[0.3068,0.0669],[0.3151,0.0557],[0.3231,0.0495],[0.3354,0.0448],[0.3558,0.0448],[0.3694,0.049],[0.375,0.054],[0.382,0.0876],[0.38,0.0908],[0.377,0.0914],[0.3617,0.0858],[0.3526,0.087],[0.349,0.0923],[0.3493,0.1156],[0.3523,0.118],[0.3803,0.118],[0.3829,0.12],[0.3832,0.1244],[0.3744,0.1566],[0.3708,0.159],[0.3514,0.159],[0.3493,0.1604],[0.349,0.1914],[0.3469,0.194]]],[[[0.226,0.1887],[0.2254,0.1796],[0.2284,0.1734],[0.2358,0.1675],[0.2458,0.164],[0.2579,0.164],[0.2679,0.1675],[0.2741,0.1722],[0.2782,0.1808],[0.2782,0.1858],[0.2738,0.194],[0.2679,0.1991],[0.2579,0.2026],[0.2446,0.2026],[0.2325,0.1973]]]];

const std=o=>new THREE.MeshStandardMaterial(o);
const caja=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z);
const lienzo=(w,h)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; return [c,c.getContext('2d')]; };
const tex=c=>{ const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; };

export function crearDollarcity({world, MED, noche, basico=false}){
  const D=MED.dollarcity; if(!D) return null;
  const W=D.ancho, F=D.fondo, P=D.portico, A=D.anden, hw=W/2, g=new THREE.Group(); g.name='dollarcity';
  let s=11; const rnd=()=>{ s=(s*16807)%2147483647; return s/2147483647; };   // azar propio: no altera el del barrio
  const pon=(m,...gs)=>{ const l=gs.flat().map(q=>q.index?q.toNonIndexed():q), o=new THREE.Mesh(l.length>1?mergeGeometries(l):l[0],m); o.castShadow=o.receiveShadow=true; g.add(o); return o; };
  const x=f=>(f-.5)*W;   // fracción de la fachada, de izquierda a derecha

  /* ---- muros, columnas, viga y techo a dos aguas ---- */
  const hD=2.95, hV=3.7, hL=5.95, hA=6.05, hC=7.6;
  const muro=std({color:'#b5a391',roughness:.92}), hastial=z=>new THREE.ExtrudeGeometry(new THREE.Shape([[-hw,hV],[hw,hV],[hw,hA],[0,hC],[-hw,hA]].map(q=>new THREE.Vector2(...q))),{depth:.25,bevelEnabled:false}).translate(0,0,z);
  const col=[[0,.08],[.24,.27],[.49,.517],[.918,1]];
  pon(muro, col.map(([a,b])=>caja((b-a)*W,hD,.6,x((a+b)/2),hD/2,-.3)), caja(W,hV-hD,.7,0,(hV+hD)/2,-.35), hastial(-.35), hastial(-F), caja(W,hV,.25,0,hV/2,-F+.12), [-1,1].map(k=>caja(.25,hA,F,k*(hw-.125),hA/2,-F/2)));
  const agua=k=>{ const q=[[k*(hw+.25),hA-.02,.05],[k*(hw+.25),hA-.02,-F-.2],[0,hC+.03,-F-.2],[0,hC+.03,.05]], i=k>0?[0,1,2,0,2,3]:[0,2,1,0,3,2], b=new THREE.BufferGeometry(); b.setAttribute('position',new THREE.Float32BufferAttribute(i.flatMap(j=>q[j]),3)); b.setAttribute('uv',new THREE.Float32BufferAttribute(i.flatMap(j=>[q[j][2]/1.2,0]),2)); b.computeVertexNormals(); return b; };
  { const [c,q]=lienzo(64,4); q.fillStyle='#b3b1ab'; q.fillRect(0,0,64,4); q.fillStyle='#8d8b86'; q.fillRect(0,0,9,4); q.fillStyle='#cac8c3'; q.fillRect(9,0,7,4); const t=tex(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; pon(std({map:t,roughness:.6,metalness:.15,side:THREE.DoubleSide}),agua(1),agua(-1)); }

  /* ---- franja verde de lámina y letras en relieve ---- */
  const verde=std({color:'#17694d',roughness:.5,emissive:'#0d4a34',emissiveIntensity:0}), amar=std({color:'#ffd21c',roughness:.38,emissive:'#f3b800',emissiveIntensity:0}), foco=std({color:'#e8e8e4',emissive:'#fff6e0',emissiveIntensity:0});
  noche.push([verde,.45],[amar,.6],[foco,3]);
  const nR=basico?0:Math.round(W/.45);
  pon(verde, caja(W+.15,hL-hV,.35,0,(hL+hV)/2,.17), Array.from({length:nR},(_,i)=>caja(.05,hL-hV-.06,.05,-hw+(i+.5)*W/nR,(hL+hV)/2,.365)));
  const aL=.404*W, forma=LETRAS.map(([e,...h])=>{ const f=new THREE.Shape(e.map(([a,b])=>new THREE.Vector2(a*aL,b*aL))); f.holes=h.map(q=>new THREE.Path(q.map(([a,b])=>new THREE.Vector2(a*aL,b*aL)))); return f; });
  pon(amar,new THREE.ExtrudeGeometry(forma,basico?{depth:.16,bevelEnabled:false}:{depth:.13,bevelEnabled:true,bevelSize:.02,bevelThickness:.03,bevelSegments:1}).translate(x(.482),hV+.24,.42));
  pon(foco,[.09,.45,.78].map(f=>caja(.3,.12,.22,x(f),hL+.12,.35)));

  /* ---- vitrina al fondo del pórtico ---- */
  { const an=W-.5, [c,q]=lienzo(basico?1024:2048,basico?160:320), ex=c.width/an, ey=c.height/3.25, R=(a,y0,b,y1,col)=>{ q.fillStyle=col; q.fillRect((a+an/2)*ex,(3.25-y1)*ey,(b-a)*ex,(y1-y0)*ey); };
    R(-an/2,0,an/2,3.25,'#5d5046'); const v0=x(.13), v1=x(.47);
    R(v0,0,v1,3.1,'#141414'); R(v0+.08,.35,v1-.08,2.95,'#c79a4c'); R(v0+.08,2.3,v1-.08,2.9,'#f4dfa6');
    const tonos=['#c33b2e','#2f7d46','#e0b02c','#2d5fa0','#d8d3c6','#8e3f7c','#d9772b','#3b3b3b','#b9d3dc'];
    for(let e=0;e<4;e++){ const y=.42+e*.46; R(v0+.08,y-.05,v1-.08,y,'#6b5230'); for(let a=v0+.12;a<v1-.25;){ const w=.08+rnd()*.2; R(a,y,a+w,y+.18+rnd()*.2,tonos[(rnd()*tonos.length)|0]); a+=w+.02; } }
    for(let a=v0+.4;a<v1;a+=.55) R(a,2.75,a+.4,2.8,'#fffbe8');
    for(let k=0;k<=5;k++){ const a=v0+(v1-v0)*k/5; R(a-.035,0,a+.035,3.1,'#111'); } R(v0,2.25,v1,2.32,'#111'); R(v0,0,v1,.33,'#1a1a1a');
    const p0=v0+(v1-v0)*.62; R(p0,0,p0+1.9,2.28,'#101010'); for(const k of [0,1]) R(p0+.1+k*.93,.12,p0+.87+k*.93,2.18,'#a98a50'); R(p0+.6,2.42,p0+1.5,2.85,'#1d3f7a');
    for(const [a,b,c1,c2] of [[.545,.66,'#6f4a32','#c08a4a'],[.70,.85,'#26302f','#7d8a86']]){ R(x(a)-.07,.5,x(b)+.07,2.78,'#151515'); const l=q.createLinearGradient((x(a)+an/2)*ex,0,(x(b)+an/2)*ex,c.height); l.addColorStop(0,c1); l.addColorStop(1,c2); R(x(a),.57,x(b),2.71,l); }
    R(x(.05)-.3,1.5,x(.05)+.3,2.1,'#0d4a34');
    const t=tex(c), m=std({map:t,emissiveMap:t,emissive:'#ffffff',emissiveIntensity:0,roughness:.5}); noche.push([m,.85]);
    const o=pon(m,new THREE.PlaneGeometry(an,3.25).translate(0,1.625,-P)); o.castShadow=false; }
  pon(std({color:'#8a837a',roughness:.95}),caja(W-.4,.12,P,0,3.3,-P/2), [-1,1].map(k=>caja(.06,3.2,P-.3,k*(hw-.28),1.6,-P/2-.15)));

  /* ---- piso: andén, cupo azul, topes y rayas gastadas ---- */
  { const L=P+A, [c,q]=lienzo(basico?512:1024,Math.round((basico?512:1024)*L/W)), e=c.width/W, X=a=>(a+hw)*e, Z=z=>(z+P)*e;
    q.fillStyle='#aaa498'; q.fillRect(0,0,c.width,c.height); for(let i=0;i<900;i++){ q.fillStyle=`rgba(${rnd()<.5?'70,64,56':'215,210,200'},${.02+rnd()*.035})`; const r=(.05+rnd()*.35)*e; q.beginPath(); q.ellipse(rnd()*c.width,rnd()*c.height,r,r*.5,rnd()*3,0,7); q.fill(); }
    q.strokeStyle='rgba(80,74,66,.35)'; q.lineWidth=1.5; for(const z of [0,A*.5]){ q.beginPath(); q.moveTo(0,Z(z)); q.lineTo(c.width,Z(z)); q.stroke(); }
    const a0=x(.285), a1=x(.40), a2=x(.48); q.fillStyle='#2c5fa8'; q.fillRect(X(a0),Z(-P+1),X(a1)-X(a0),(P-1)*e); q.strokeStyle='#e0ab25'; q.lineWidth=.1*e; q.strokeRect(X(a0),Z(-P+1),X(a1)-X(a0),(P-1)*e);
    q.strokeStyle='#e9e7e0'; q.lineWidth=.1*e; for(let z=-P+1.2;z<-.2;z+=.5){ q.beginPath(); q.moveTo(X(a1)+.15*e,Z(z)); q.lineTo(X(a2),Z(z)); q.stroke(); }
    { const cx=X((a0+a1)/2), cz=Z(-P/2+.3), u=.55*e; q.lineWidth=.13*e; q.lineCap='round'; q.fillStyle='#fff'; q.strokeStyle='#fff'; q.beginPath(); q.arc(cx-.15*u,cz-1.5*u,.2*u,0,7); q.fill(); q.beginPath(); q.moveTo(cx-.15*u,cz-1.1*u); q.lineTo(cx-.1*u,cz-.1*u); q.lineTo(cx+.6*u,cz-.1*u); q.lineTo(cx+.95*u,cz+.8*u); q.moveTo(cx-.12*u,cz-.65*u); q.lineTo(cx+.45*u,cz-.65*u); q.stroke(); q.beginPath(); q.arc(cx-.05*u,cz+.25*u,.75*u,.35,4.1); q.stroke(); }
    q.strokeStyle='rgba(214,160,44,.38)'; q.lineWidth=.3*e; q.lineCap='butt'; for(let k=0;k<7;k++){ const a=x(.56+k*.052); q.beginPath(); q.moveTo(X(a),Z(.5)); q.lineTo(X(a+.9),Z(A*.55)); q.stroke(); }
    const o=pon(std({map:tex(c),roughness:.95}),new THREE.PlaneGeometry(W,L).rotateX(-Math.PI/2).translate(0,.07,(A-P)/2)); o.castShadow=false; }
  const am2=std({color:'#dda61f',roughness:.7});
  pon(am2,[.31,.37,.45,.56,.64,.73,.82,.89].map(f=>caja(.9,.13,.16,x(f),.13,-P+.75)), [.085,.913].map(f=>caja(.1,.35,.1,x(f),.75,.05)));
  pon(std({color:'#1a1a1a',roughness:.7}),[.085,.913].flatMap(f=>[caja(.1,.55,.1,x(f),.33,.05),caja(.1,.25,.1,x(f),1.05,.05)]));

  g.position.set(D.x,0,D.z_fachada); world.add(g);
  return { grupo:g, carros:[.60,.71,.83].map((f,i)=>[D.x+x(f),D.z_fachada-3.1+(i===2?.2:0),Math.PI/2]) };
}
