// El Transcaribe que se daña: al tocar el bus parado, tose, explota por el motor y queda varado echando humo, con conos y el letrero en "DAÑADO".
// Todo se arma con el primer toque: quien no lo toque no carga nada. Medidas en el marco del bus: +X el frente, +Z su derecha, el motor atrás (-X).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const TOSE=[.9,1.5,2.0], BUM=2.7, REPITE=7;   // segundos desde el toque: toses, explosión y cuándo se puede volver a tocar
export function crearAveria({bus, grupo, largo, noche, basico=false, liviano=false}){
  const luz={emissiveIntensity:0}; noche.push([luz,1]);   // 0 de día, 1 de noche: el humo no alumbra solo
  let t=-1, k=null, avisa=null; const q0=bus.quaternion.clone(), p0=bus.position.clone(), e=new THREE.Euler(), q=new THREE.Quaternion(), az=(a,b)=>a+Math.random()*(b-a);
  function romper(aviso){ if(t>=0&&t<REPITE) return false; k??=armar(); avisa=aviso; t=0; k.tos=0; k.bum=false; return true; }

  function armar(){ const L=largo/2, o={}, rota=new THREE.Group(), suelo=new THREE.Group(); suelo.name='averia'; suelo.position.copy(p0); suelo.quaternion.copy(q0); suelo.visible=rota.visible=false; bus.add(rota); grupo.add(suelo);
    // calcomanía que se amolda a la carrocería: cada punto se busca con un rayo desde afuera
    const molde=new THREE.Mesh(bus.geometry,new THREE.MeshBasicMaterial()), rayo=new THREE.Raycaster(), calca=(w,h,nx,ny,[x,y,z],giro,[u0,u1]=[0,1])=>{ const g=new THREE.PlaneGeometry(w,h,nx,ny).rotateY(giro).translate(x,y,z), n=new THREE.Vector3(Math.sin(giro),0,Math.cos(giro)), p=g.attributes.position, v=new THREE.Vector3();
      for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); rayo.set(v.clone().addScaledVector(n,2),n.clone().negate()); const c=rayo.intersectObject(molde)[0]; if(c&&c.distance<2.6) v.copy(c.point); v.addScaledVector(n,.014); p.setXYZ(i,v.x,v.y,v.z); }
      const uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setX(i,u0+(u1-u0)*uv.getX(i)); return g; };
    const lamina=(geo,m,en)=>{ const x=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,...m})); en.add(x); return x; };
    // letrero nuevo, encima del de siempre
    const lt=lienzo(512,160,g=>{ g.fillStyle='#17140d'; g.fillRect(0,0,512,160); g.fillStyle='#ffb02e'; g.textAlign='center'; g.textBaseline='middle'; g.font='800 62px Archivo, Arial, sans-serif'; g.fillText('DAÑADO',256,43,270); g.fillText('VARADO',256,123,270); }); lt.repeat.set(1,.5);
    const F=Math.PI/2; o.letrero=lamina(mergeGeometries([calca(1.68,.29,10,2,[L,2.82,0],F),calca(.86,.25,4,1,[2.92,2.58,1.28],0,[.2,.8])]),{map:lt,transparent:false},rota).material;
    // hollín alrededor del motor y el hueco que dejó la tapa
    const ho=lienzo(256,256,g=>{ for(let i=0;i<70;i++){ const a=az(0,6.3), r=az(0,62), x=128+Math.cos(a)*r, y=150+Math.sin(a)*r*.8-az(0,46), R=az(22,56), d=g.createRadialGradient(x,y,0,x,y,R); d.addColorStop(0,'rgba(9,8,8,.26)'); d.addColorStop(1,'rgba(9,8,8,0)'); g.fillStyle=d; g.fillRect(0,0,256,256); } });
    // nada de hollín en el borde del dibujo, para que no se vea el corte
    const N=basico?4:9; lamina(mergeGeometries([calca(3.4,3.2,N,N,[-L+1.25,1.75,1.28],0),calca(3.4,3.2,N,N,[-L+1.25,1.75,-1.28],Math.PI),calca(2.5,3.1,N,N,[-L,1.7,0],-F)]),{map:ho},rota);
    lamina(calca(1.3,.72,2,2,[-L,1.2,0],-F),{map:lienzo(256,144,g=>{ g.fillStyle='#060606'; g.fillRect(0,0,256,144); g.lineWidth=9; for(const [c,p] of [['#4a4d50',[20,120,70,40,150,60]],['#6b3a22',[40,30,120,110,230,90]],['#33373a',[110,20,180,130,240,30]]]){ g.strokeStyle=c; g.beginPath(); g.moveTo(p[0],p[1]); g.quadraticCurveTo(p[2],p[3],p[4],p[5]); g.stroke(); } g.fillStyle='#3b3f42'; g.fillRect(96,62,58,44); }),transparent:false},rota);
    // estacionarias
    const halo=lienzo(64,64,g=>{ const d=g.createRadialGradient(32,32,0,32,32,32); d.addColorStop(0,'rgba(255,255,255,1)'); d.addColorStop(.3,'rgba(255,255,255,.55)'); d.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=d; g.fillRect(0,0,64,64); });
    o.esta=lamina(mergeGeometries([[L,.92,1.02,F],[L,.92,-1.02,F],[-L,1.0,1.05,-F],[-L,1.0,-1.05,-F]].map(([x,y,z,a])=>calca(.62,.62,2,2,[x,y,z],a))),{map:halo,color:'#ff9410',blending:THREE.AdditiveBlending,opacity:0},rota).material;
    // en el piso: aceite, la tapa del motor, conos y triángulo
    const mancha=new THREE.Mesh(new THREE.CircleGeometry(1,28).rotateX(-F),new THREE.MeshStandardMaterial({color:'#0b0a0a',roughness:.16,metalness:.2,transparent:true,opacity:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
    mancha.position.set(-L+.5,.045,.9); o.mancha=mancha; suelo.add(mancha);
    const std=m=>new THREE.MeshStandardMaterial({roughness:.6,...m});
    o.tapa=new THREE.Mesh(new THREE.BoxGeometry(1.3,.05,.72),[0,0,0,1,0,0].map(i=>std({color:i?'#1b1b1c':'#e8571b',roughness:.4}))); suelo.add(o.tapa);
    const cono=new THREE.LatheGeometry([[.001,.72],[.035,.72],[.075,.52]].map(p=>new THREE.Vector2(...p)),14), partes=(l,m)=>new THREE.Mesh(mergeGeometries(l),m), tramo=(r1,r2,y1,y2)=>new THREE.CylinderGeometry(r2,r1,y2-y1,14,1,true).translate(0,(y1+y2)/2,0);
    const nar=std({color:'#ee4c12',emissive:'#ee4c12',emissiveIntensity:.12}), bla=std({color:'#eeeeea',emissive:'#ffffff',emissiveIntensity:.1}); o.conos=[];
    for(const [x,z] of [[7.3,-1.05],[-7.5,1.35],[-9.8,1.1]]){ const c=new THREE.Group(); c.add(partes([cono,tramo(.115,.092,.31,.43),tramo(.17,.135,.04,.20)].map(g=>g),nar),partes([tramo(.092,.075,.43,.52),tramo(.135,.115,.20,.31)],bla),partes([new THREE.BoxGeometry(.42,.04,.42).translate(0,.02,0)],nar)); c.position.set(x,.02,z); suelo.add(c); o.conos.push(c); }
    const tri=new THREE.Shape([[0,.62],[-.36,0],[.36,0]].map(p=>new THREE.Vector2(...p))); tri.holes.push(new THREE.Path([[0,.44],[.215,.08],[-.215,.08]].map(p=>new THREE.Vector2(...p)))); const tr=new THREE.Mesh(new THREE.ExtrudeGeometry(tri,{depth:.03,bevelEnabled:false}).rotateY(-F),std({color:'#d9121a',emissive:'#d9121a',emissiveIntensity:.25})); tr.position.set(-12,.05,.1); suelo.add(tr); o.conos.push(tr);
    // humo y candela
    const bruma=lienzo(128,128,g=>{ for(let i=0;i<60;i++){ const a=az(0,6.3), r=az(0,30), x=64+Math.cos(a)*r, y=64+Math.sin(a)*r, R=az(12,32), d=g.createRadialGradient(x,y,0,x,y,R); d.addColorStop(0,'rgba(255,255,255,.22)'); d.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=d; g.fillRect(0,0,128,128); } });
    const po=basico?.5:liviano?.7:1; o.po=po; o.humo=nube(Math.round(170*po),bruma,THREE.NormalBlending,true); o.candela=nube(Math.round(110*po),halo,THREE.AdditiveBlending,false); suelo.add(o.humo.puntos,o.candela.puntos); o.rota=rota; o.suelo=suelo; o.sale=0; return o; }

  const motor=()=>{ const r=Math.random(); return r<.35?[-largo/2-.2,az(1.0,1.9),az(-.8,.8)]:r<.6?[-largo/2+az(.3,1.3),az(.8,1.4),1.45]:[-largo/2+az(.1,1.3),3.25,az(-.9,.9)]; };   // por la tapa de atrás, por la rejilla del lado o por el techo
  const bocanada=(n,gris,fuerza)=>{ for(let i=0;i<n;i++) k.humo.echa(motor(),[az(-.6,.2)*fuerza,az(.5,1.3)*fuerza,az(-.4,.7)*fuerza],az(1.6,2.8),.5,az(1.6,2.6),[gris,gris,gris],.5); };
  function explota(){ k.bum=true; k.rota.visible=k.suelo.visible=true; k.sale=0; avisa?.(); const c=[-largo/2+.2,3.4,.6], P=k.po;
    k.candela.echa(c,[0,1,0],.25,5,6.4,[5,4.2,3],1); k.candela.echa(c,[0,3,0],.7,3.5,6,[2.4,1.1,.25],.9);
    for(let i=0;i<34*P;i++) k.candela.echa(motor(),[az(-4,3),az(1.5,8),az(-3.5,5)],az(.5,1.3),az(1.1,1.8),az(2,3.4),[2.4,az(.55,1.1),.10],.85,.3,1.6);
    for(let i=0;i<40*P;i++) k.candela.echa(motor(),[az(-8,7),az(4,12),az(-6,9)],az(1,2.1),.2,.07,[4,2.4,.8],1,-9.8);   // chispas
    for(let i=0;i<44*P;i++) k.humo.echa(motor(),[az(-4,3.5),az(2,9),az(-4,5)],az(2.6,5.5),az(1.2,2),az(4,7),[.05,.045,.042],.85,.2,1.5); }

  const golpe=(s,a,v)=>s<0?0:Math.exp(-a*s)*Math.sin(v*s);
  function anima(dt){ if(t<0) return; t+=dt; let y=0, rol=0, cab=0;
    if(t<BUM){ while(k.tos<TOSE.length&&t>TOSE[k.tos]){ k.tos++; if(!k.suelo.visible){ k.suelo.visible=true; k.tapa.visible=k.mancha.visible=false; k.conos.forEach(c=>c.visible=false); } bocanada(3+k.tos*2,.10-.02*k.tos,1+.3*k.tos); k.candela.echa(motor(),[0,.6,0],.18,.5,1.4,[3,1.5,.4],1); }
      for(const s of TOSE){ rol+=.012*golpe(t-s,7,46); cab+=.007*golpe(t-s,7,38); } if(k.bum0){ cab+=.022; rol+=.016; y-=.03; } }
    else { if(!k.bum) explota(); const s=t-BUM, c=k.tapa; k.bum0=true;
      y=(s<.42?.5*Math.sin(Math.PI*s/.42):0)-.03; cab=.022*Math.min(1,s/.3)+.03*golpe(s,3,13); rol=.016*Math.min(1,s/.3)+.05*golpe(s,2.6,11);
      // la tapa del motor sale volando, cae en el andén y rebota
      const v=Math.min(s,1.75), h=1.2+8.1*v-4.9*v*v, r=s>1.65?.35*Math.abs(Math.sin((s-1.65)*7))*Math.exp(-3.4*(s-1.65)):0; c.visible=true; c.position.set(-largo/2-.2+3.2*v,Math.max(h,.2)+r,.3+1.5*v); const g=Math.min(s/1.65,1); c.rotation.set(g*Math.PI*4+r*.5,g*2.6,F2*(1-g)*3);
      k.mancha.visible=true; k.mancha.scale.set(.2+1.0*(1-Math.exp(-s*.35)),1,.2+.8*(1-Math.exp(-s*.35))); k.conos.forEach((o,i)=>{ const j=Math.min(1,Math.max(0,(s-2-i*.25)/.35)); o.visible=j>0; o.scale.setScalar(Math.max(.01,j+.25*Math.sin(j*Math.PI))); });
      // sigue echando humo: negro y con candela al principio, después más flojo, pero no para
      const fuerza=s<12?1:Math.max(.42,1-(s-12)/14); k.sale+=dt*(9+13*fuerza)*k.po; while(k.sale>1){ k.sale--; const w=.05+.07*(1-fuerza)+az(0,.02), fu=s<11&&Math.random()<.22; k.humo.echa(motor(),[az(-.5,.1),az(1.3,2.3),az(-.2,.35)],fu?az(.7,1.2):az(4.2,6.6),az(.8,1.3),fu?1.8:az(3.6,6.2),fu?[.30,.09,.02]:[w,w*.96,w*.93],.5+.4*fuerza,.1,.25); if(s<11||Math.random()<.12) k.candela.echa(motor(),[az(-.2,.2),az(1,2.2),az(-.1,.3)],az(.3,.7),az(.9,1.6)*fuerza,.2,[2.2,az(.5,.95),.08],.8); } }
    k.esta.opacity=k.bum0&&t%.8<.42?1:0; k.letrero.map.offset.y=t%3.2<1.6?.5:0;
    bus.position.y=p0.y+y; bus.quaternion.copy(q0).multiply(q.setFromEuler(e.set(rol,0,cab)));
    k.humo.anima(dt,1-.86*luz.emissiveIntensity); k.candela.anima(dt,1); }
  // lo deja como nuevo: sin humo, sin conos y derecho
  function arreglar(){ t=-1; if(!k) return; k.bum=k.bum0=false; k.rota.visible=k.suelo.visible=false; k.humo.limpia(); k.candela.limpia(); bus.position.copy(p0); bus.quaternion.copy(q0); }
  return { bus, romper, arreglar, anima, rota:()=>!!k?.bum0 };
}
const F2=Math.PI/2;
function lienzo(w,h,f){ const c=document.createElement('canvas'); c.width=w; c.height=h; f(c.getContext('2d')); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return t; }
// bolitas de humo o de candela: todas en un solo dibujo; la más vieja se vuelve a usar. tam en metros
function nube(n,map,mezcla,niebla){ const P=new Float32Array(n*3), C=new Float32Array(n*4), T=new Float32Array(n*2), b=Array.from({length:n},()=>({v:9,vida:1})), g=new THREE.BufferGeometry(); let sig=0;
  for(const [k,a,i] of [['position',P,3],['color',C,4],['tam',T,2]]) g.setAttribute(k,new THREE.BufferAttribute(a,i).setUsage(THREE.DynamicDrawUsage));
  const m=new THREE.PointsMaterial({map,size:1,vertexColors:true,transparent:true,depthWrite:false,blending:mezcla,fog:niebla});
  m.onBeforeCompile=s=>{ s.vertexShader='attribute vec2 tam; varying float vGiro;\n'+s.vertexShader.replace('gl_PointSize = size;','vGiro=tam.y; gl_PointSize = size*tam.x*projectionMatrix[1][1];');
    s.fragmentShader='varying float vGiro;\n'+s.fragmentShader.replace('#include <map_particle_fragment>','vec2 gp=gl_PointCoord-.5; gp=vec2(gp.x*cos(vGiro)-gp.y*sin(vGiro),gp.x*sin(vGiro)+gp.y*cos(vGiro)); if(dot(gp,gp)>.25) discard; diffuseColor*=texture2D(map,gp+.5);'); };
  const puntos=new THREE.Points(g,m); puntos.frustumCulled=false; puntos.raycast=()=>{}; puntos.renderOrder=niebla?5:6;
  return { puntos, limpia(){ for(const o of b) o.v=1e3; }, echa(p,v,vida,t0,t1,c,a,g=0,freno=.6){ const o=b[sig]; sig=(sig+1)%n; Object.assign(o,{p:[...p],V:[...v],v:0,vida,t0,t1,c,a,g,freno,gi:Math.random()*6.3,dg:Math.random()*.8-.4}); },
    anima(dt,luz){ for(let i=0;i<n;i++){ const o=b[i]; o.v+=dt; const f=o.v/o.vida; if(f>=1){ C[i*4+3]=0; T[i*2]=0; continue; } const r=Math.exp(-o.freno*dt); o.V[0]=o.V[0]*r-.28*dt; o.V[1]=o.V[1]*(o.g<0?1:r)+(o.g+(o.g<0?0:.75))*dt; o.V[2]*=r;
        for(let j=0;j<3;j++) P[i*3+j]=o.p[j]+=o.V[j]*dt; if(o.p[1]<.06){ P[i*3+1]=o.p[1]=.06; o.V[1]*=-.35; }
        const s=1-(1-f)*(1-f); T[i*2]=o.t0+(o.t1-o.t0)*s; T[i*2+1]=o.gi+o.dg*o.v; for(let j=0;j<3;j++) C[i*4+j]=o.c[j]*luz; C[i*4+3]=o.a*Math.min(1,f*12)*Math.pow(1-f,1.3); }
      for(const k in g.attributes) g.attributes[k].needsUpdate=true; } };
}
