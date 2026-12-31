// Buses de Transcaribe (SITM de Cartagena), padrón de 12 m y articulado de 18 m, según el plano del fabricante y fotos de prensa.
// Un material por modelo y una geometría por cuerpo: el padrón cuesta una llamada de dibujo y el articulado, dos.
// Local del bus: +X el frente, +Z el costado derecho (el de las puertas del andén; las de estación van a la izquierda), a ras de piso. El dibujo va en centímetros.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { crearAveria } from './averia.js';

const NARANJA='#ea5c1c', BLANCO='#f1f0ec', NEGRO='#101214';
const ejes=L=>[L/2-2.7, -L/2+3.35];   // eje delantero y trasero
/* cuerpos de cada modelo, a lo largo de X con el cero en la mitad del bus: el articulado son dos, unidos por el fuelle */
const padron=L=>[{x0:-L/2,x1:L/2,ejes:ejes(L),cara:true,cola:true,techo:'techo',franja:[-L*.395,L*.165],domo:[-L*.375,0]}];
const ARTICULADO=[{x0:-.9,x1:9,ejes:[6.25,.4],cara:true,techo:'naranja',franja:[-.7,6.6],domo:[.2,4.2],fuelle:[-2.62,-.75]},{x0:-9,x1:-2.4,ejes:[-5.7],cola:true,techo:'blanco',franja:[-8.2,-2.6],domo:[-7.6,-3.4]}], GIRO=-1.65;
const R_RUEDA=.48, R_ARCO=.58;

/* ============================ dibujo ============================ */
/* Atlas de 2048: los dos costados arriba, frente y espalda abajo, la rueda y los colores lisos a la derecha.
   Tres lienzos con el mismo dibujo: color, brillo (rugosidad y metal) y lo que se enciende de noche */
const ZONA={ der:[0,0,2048,540], izq:[0,544,2048,540], frente:[0,1090,650,800], atras:[660,1090,650,800], rueda:[1320,1090,256,256] };
const LISO={ naranja:[1600,1090], negro:[1680,1090], gris:[1760,1090], caucho:[1840,1090], techo:[1920,1090], fuelle:[1600,1170], blanco:[1680,1170] };
function pintar(L,W,H,k,art=false){
  const cod=art?'TC11001':'TC32040';
  const T=2048, N=[k,k/2,k/2], c=N.map(q=>{ const e=document.createElement('canvas'); e.width=e.height=T*q; return e; }), G=c.map(e=>e.getContext('2d'));
  G[0].fillStyle=NARANJA; G[1].fillStyle='rgb(0,90,20)'; G[2].fillStyle='#000'; G.forEach((g,i)=>g.fillRect(0,0,T*N[i],T*N[i]));
  let izq=false, ancho=0;
  const zona=(z,w,h)=>{ const [x,y,a,b]=z; ancho=w; G.forEach((g,i)=>g.setTransform(a/w*N[i],0,0,b/h*N[i],x*N[i],y*N[i])); };
  const U=u=>izq?ancho-u:u, h=H*100, Y=v=>h-v;
  // relleno: color, rugosidad 0..1, metal 0..1, luz de noche
  const pinta=(camino,f,rug=.35,met=0,luz='#000')=>G.forEach((g,i)=>{ g.beginPath(); camino(g); g.fillStyle=i===0?f:i===1?`rgb(0,${rug*255|0},${met*255|0})`:luz; g.fill(); });
  const poli=(p,...r)=>pinta(g=>{ p.forEach(([u,v],i)=>g[i?'lineTo':'moveTo'](U(u),Y(v))); g.closePath(); },...r);
  const caja=(u0,u1,v0,v1,rad,...r)=>pinta(g=>g.roundRect(Math.min(U(u0),U(u1)),Y(v1),Math.abs(u1-u0),v1-v0,rad),...r);
  const disco=(u,v,r,...q)=>pinta(g=>g.arc(U(u),Y(v),r,0,Math.PI*2),...q);
  const raya=(p,w,f)=>{ const g=G[0]; g.beginPath(); p.forEach(([u,v],i)=>g[i?'lineTo':'moveTo'](U(u),Y(v))); g.strokeStyle=f; g.lineWidth=w; g.lineCap='round'; g.stroke(); };
  const letra=(t,u,v,tam,f,luz,fuente='700')=>[0,2].forEach(i=>{ if(i&&!luz) return; const g=G[i]; g.font=`${fuente} ${tam}px Archivo, Arial, sans-serif`; g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=i?luz:f; g.fillText(t,U(u),Y(v)); });
  const grad=(v0,v1,...p)=>{ const q=G[0].createLinearGradient(0,Y(v1),0,Y(v0)); p.forEach((e,i)=>q.addColorStop(i/(p.length-1),e)); return q; };
  // vidrio polarizado, con sillas y tubos que apenas se adivinan
  const vidrio=(u0,u1,v0,v1,sillas=true)=>{
    caja(u0,u1,v0,v1,5,grad(v0,v1,'#46555f','#2a343b','#1c2328'),.07,.25,'#4a3b22');
    G.forEach((g,i)=>{ if(i===1) return; g.save(); g.beginPath(); g.roundRect(Math.min(U(u0),U(u1)),Y(v1),Math.abs(u1-u0),v1-v0,5); g.clip();
      if(sillas) for(let u=u0+22;u<u1;u+=74){ g.fillStyle=i?'#17120a':'rgba(12,16,19,.75)'; g.beginPath(); g.roundRect(U(u)-19,Y(v0+46),38,60,8); g.fill(); }
      g.fillStyle=i?'#5a4410':'rgba(205,160,30,.45)'; for(let u=u0+60;u<u1;u+=148) g.fillRect(U(u)-1.5,Y(v1),3,v1-v0);
      if(!i){ g.fillStyle='rgba(205,225,235,.10)'; for(const [d,w] of [[.18,.16],[.42,.05]]){ const a=Math.min(U(u0),U(u1))+(u1-u0)*d, n=(u1-u0)*w; g.beginPath(); g.moveTo(a+50,Y(v1)); g.lineTo(a+50+n,Y(v1)); g.lineTo(a+n-20,Y(v0)); g.lineTo(a-20,Y(v0)); g.fill(); } }
      g.restore(); }); };
  const puerta=(u0,u1)=>{ const m=(u0+u1)/2;
    caja(u0,u1,34,274,4,NEGRO,.4); for(const [a,b] of [[u0+7,m-4],[m+4,u1-7]]){ vidrio(a,b,52,262,false); raya([[a+6,95],[b-6,135],[b-6,190]],3,'#d9a918'); }
    raya([[m,36],[m,272]],1.6,'#000'); caja(u0,u1,31,36,0,'#d8b01c',.6); };

  /* ---- costados ---- */
  const l=L*100, [xd,xt]=ejes(L), ud=l/2+xd*100, ut=l/2+xt*100, F=t=>l*(1-t), logos=[];   // F: fracción desde el frente
  // calcomanía blanca con el logo; la imagen se pinta cuando termina de cargar
  const calco=(u,v,w)=>{ const a=w/1.38, x=U(u)-w/2, y=Y(v)-a/2; caja(U(U(u))-w/2-4,U(U(u))+w/2+4,v-a/2-4,v+a/2+4,9,'#fdfdfb',.4); logos.push([G[0].getTransform(),x,y,w,a]); };
  const curva=(g,p)=>p.forEach(q=>{ const r=q.slice(1).map((v,i)=>i%2?Y(v):U(F(v))); g[{M:'moveTo',L:'lineTo',Q:'quadraticCurveTo',C:'bezierCurveTo'}[q[0]]](...r); });
  const forma=(p,...r)=>pinta(g=>{ curva(g,p); g.closePath(); },...r);
  const puertaAlta=(u0,u1)=>{ const m=(u0+u1)/2; caja(u0,u1,93,282,4,'#050607',.4); for(const [a,b] of [[u0+6,m-3],[m+3,u1-6]]){ vidrio(a,b,104,272,false); raya([[a+8,130],[a+8,215]],3,'#d9a918'); } raya([[m,95],[m,280]],1.4,'#000'); caja(m-5,m+5,284,287,1,'#d5261c',.3,0,'#a01408'); };   // la de las estaciones: a la altura de la plataforma
  for(const lado of art?[]:['der','izq']){
    izq=lado==='izq'; zona(ZONA[lado],l,h);
    caja(0,l,0,h,0,BLANCO,.3);
    // ola naranja: sube bajo la ventana del conductor, baja en el medio y vuelve a subir atrás
    forma([['M',0,0],['L',0,150],['L',.33,186],['L',.338,112],['C',.37,78,.42,57,.5,55],['L',.62,55],['C',.68,57,.74,72,.80,92],['L',.86,97],['L',1,190],['L',1,0]],NARANJA,.3);
    // vidrio negro: el del conductor y, tras el arco blanco, el del salón
    forma([['M',.0,138],['L',.012,240],['Q',.022,290,.075,291],['L',.295,291],['Q',.32,291,.32,272],['L',.32,198],['Q',.32,181,.29,177]],NEGRO,.12,.1);
    forma([['M',.372,291],['L',1,291],['L',1,190],['L',.86,97],['L',.372,97],['Q',.345,97,.345,122],['L',.345,270],['Q',.345,291,.372,291]],NEGRO,.12,.1);
    caja(F(.9),F(.36),281,291,0,'#050607',.4); raya([[F(.345),296],[F(.99),296]],.8,'rgba(70,70,70,.5)');
    caja(0,l,0,34,0,'#24272a',.7); raya([[F(.5),36],[F(.5),96]],.7,'rgba(70,60,50,.55)'); raya([[F(.56),36],[F(.56),96]],.7,'rgba(70,60,50,.55)');
    const e=l/1200, V0=160, V1=277, vs=izq?[[24,170],[180,322],[332,458]]:[[24,190],[198,364],[372,546],[712,782]];
    for(const [a,b] of vs) vidrio(a*e,b*e,V0,V1);
    vidrio(834*e,992*e,184,V1); if(izq) vidrio(1004*e,1160*e,166,V1,false); else vidrio(1142*e,1174*e,166,V1,false);
    if(izq){ puertaAlta(470*e,610*e); puertaAlta(622*e,762*e); caja(1040*e,1044*e,166,V1,0,NEGRO,.3); } else { puerta(555*e,700*e); puerta(1000*e,1132*e); }
    // ruta en el vidrio delantero
    caja(850*e,935*e,246,270,2,'#1c1a12',.25,0,'#120a00'); letra('PORTAL',892*e,258,16,'#ffb02e','#ff9a1a','800');
    // rejilla del motor, tapas, reflectores y cejas blancas de las ruedas
    for(let v=46;v<86;v+=6) caja(30,122,v,v+3,1,'#8a3410',.7);
    raya([[ut+90,42],[ut+90,84],[ut+130,84],[ut+130,42],[ut+90,42]],.8,'rgba(90,50,30,.55)'); raya([[l-60,40],[l-60,135]],.8,'rgba(90,50,30,.5)');
    for(const u of [ut-92,l*.5-30,l*.5+(izq?250:225)]) caja(u-7,u+7,66,71,2,'#f0a31c',.3,0,'#a35c08');
    for(const u of [ud,ut]){ disco(u,48,R_ARCO*100+17,BLANCO,.3); disco(u,48,R_ARCO*100+5,'#191b1d',.8); }
    caja(ut-75,ut+75,0,30,0,'#24272a',.7);
    letra('TransCaribe S.A.',ud-2,154,8.5,'#2a2a2a'); letra(cod,ud-2,139,17,'#151515',null,'800');
    if(izq) calco(1077*e,92,108); calco(76*e,118,72);
  }
  /* articulado: arco y ceja del techo naranjas, falda blanca y todas las puertas a la izquierda, para las estaciones */
  if(art) for(const lado of ['der','izq']){
    izq=lado==='izq'; zona(ZONA[lado],l,h); const c=p=>g=>{ p.forEach(q=>{ const r=q.slice(1).map((v,i)=>i%2?Y(v):U(v)); g[{M:'moveTo',L:'lineTo',Q:'quadraticCurveTo',C:'bezierCurveTo'}[q[0]]](...r); }); g.closePath(); };
    caja(0,l,0,h,0,BLANCO,.3); caja(810,l,0,h,0,NARANJA,.3);
    pinta(c([['M',1800,0],['L',1800,136],['C',1740,136,1700,100,1660,72],['C',1630,54,1610,48,1590,46],['L',1590,0]]),BLANCO,.3);   // nariz
    pinta(c([['M',1470,0],['L',1470,44],['C',1420,62,1360,60,1300,60],['L',1020,60],['L',1000,0]]),BLANCO,.3); poli([[810,0],[868,0],[862,96],[810,96]],BLANCO,.3);
    pinta(c([['M',0,0],['L',0,190],['L',150,97],['L',660,97],['L',660,40],['C',600,42,560,60,500,64],['C',450,66,420,50,400,30],['L',400,0]]),NARANJA,.3);
    // vidrios negros: el del conductor, el del salón y el del segundo cuerpo
    pinta(c([['M',1800,138],['L',1786,240],['Q',1772,287,1712,288],['L',1500,288],['Q',1478,288,1478,268],['L',1478,196],['Q',1478,180,1510,175]]),NEGRO,.12,.1);
    pinta(c([['M',1430,288],['L',812,288],['L',812,97],['L',1430,97],['Q',1457,97,1457,122],['L',1457,266],['Q',1457,288,1430,288]]),NEGRO,.12,.1);
    pinta(c([['M',0,288],['L',658,288],['L',658,97],['L',150,97],['L',0,190]]),NEGRO,.12,.1);
    caja(0,l,0,34,0,'#24272a',.7);
    const V0=160, V1=276, a0=[[20,150],[160,290],[300,430],[588,648],[822,996],[1306,1446]], b0=[[20,150],[160,290],[300,430],[440,570],[580,648],[822,972],[982,1132],[1142,1292],[1302,1446]];
    for(const [a,b] of izq?a0:b0) vidrio(a,b,V0,V1); vidrio(1490,1622,184,V1); vidrio(1634,1768,164,V1,false);
    if(izq){ puertaAlta(1160,1296); puertaAlta(1006,1142); puertaAlta(442,578); }
    caja(1500,1590,246,270,2,'#1c1a12',.25,0,'#120a00'); letra('PORTAL',1545,258,17,'#ffb02e','#ff9a1a','800');
    for(let v=46;v<86;v+=6) caja(30,122,v,v+3,1,'#8a3410',.7); for(const u of [1190,1330]) for(let i=0;i<7;i++) caja(u+i*5,u+i*5+2.4,64,92,0,'#8a3410',.7);
    for(const u of [1420,1100,900,600,240]) caja(u-7,u+7,48,53,2,'#f0a31c',.3,0,'#a35c08');
    for(const u of [1525,940,330]){ disco(u,48,R_ARCO*100+14,NARANJA,.3); disco(u,48,R_ARCO*100+5,'#191b1d',.8); caja(u-75,u+75,0,30,0,'#24272a',.7); }
    letra('TransCaribe S.A.',1530,152,8.5,'#2a2a2a'); letra(cod,1530,137,18,'#151515',null,'800');
    if(izq) calco(1677,92,108); calco(76,118,72);
  }
  izq=false;

  /* ---- frente ---- */
  zona(ZONA.frente,260,h);
  caja(0,260,0,h,0,BLANCO,.3); pinta(g=>{ g.moveTo(0,Y(0)); g.lineTo(0,Y(300)); g.lineTo(260,Y(300)); g.lineTo(260,Y(0)); },NARANJA,.3); if(art) caja(0,260,0,124,0,BLANCO,.3);
  // parabrisas alto de marco negro, con el letrero arriba
  pinta(g=>{ g.moveTo(16,Y(120)); g.lineTo(11,Y(290)); g.quadraticCurveTo(12,Y(303),28,Y(304)); g.lineTo(232,Y(304)); g.quadraticCurveTo(248,Y(303),249,Y(290)); g.lineTo(244,Y(120)); g.quadraticCurveTo(236,Y(104),196,Y(99)); g.quadraticCurveTo(130,Y(93),64,Y(99)); g.quadraticCurveTo(24,Y(104),16,Y(120)); },NEGRO,.12,.1);
  const cristal=g=>{ g.moveTo(24,Y(128)); g.lineTo(19,Y(262)); g.lineTo(241,Y(262)); g.lineTo(236,Y(128)); g.quadraticCurveTo(230,Y(114),192,Y(109)); g.quadraticCurveTo(130,Y(103),68,Y(109)); g.quadraticCurveTo(30,Y(114),24,Y(128)); };
  pinta(cristal,grad(105,262,'#9fb1ba','#66767f','#333d43','#1f262a'),.05,.3,'#33291a');
  G.forEach((g,i)=>{ g.save(); g.beginPath(); cristal(g); g.clip(); const s=(f,r,z)=>i===0?f:i===1?`rgb(0,${r*255|0},20)`:z;
    g.fillStyle=s('#15181a',.5,'#000'); g.fillRect(0,Y(134),260,40); g.beginPath(); g.ellipse(182,Y(140),25,9,0,0,Math.PI*2); g.fill();   // tablero y timón
    g.fillStyle=s('rgba(18,22,25,.6)',.08,'#1a150d'); for(const u of [30,162]){ g.beginPath(); g.roundRect(u,Y(200),46,66,11); g.fill(); }
    if(!i){ g.fillStyle='rgba(225,238,245,.12)'; for(const [a,w] of [[66,40],[116,12]]){ g.beginPath(); g.moveTo(a,Y(262)); g.lineTo(a+w,Y(262)); g.lineTo(a+w-62,Y(105)); g.lineTo(a-62,Y(105)); g.fill(); } } g.restore(); });
  caja(48,212,269,295,3,'#1c1a12',.25,0,'#120a00'); letra('TRANSCARIBE',130,282,19,'#ffb02e','#ff9a1a','800');
  for(const u of [24,236]) for(const v of [276,290]){ disco(u,v,4.6,'#cfd2d2',.2,.3); disco(u,v,2.8,'#f3f4f2',.1,.1); }
  raya([[122,104],[104,124],[44,158]],2.6,'#050607'); raya([[138,104],[156,124],[216,158]],2.6,'#050607');
  // costuras, emblema redondo y esquinas blancas con las farolas
  raya([[64,97],[72,60],[78,34]],.8,'rgba(110,50,20,.6)'); raya([[196,97],[188,60],[182,34]],.8,'rgba(110,50,20,.6)');
  disco(130,80,8.5,'#c9ced2',.2,.85); disco(130,80,6.6,'#22262a',.3); raya([[126,77],[130,84],[134,77]],1.5,'#c9ced2'); raya([[128,80.5],[132,80.5]],1.2,'#c9ced2');
  for(const s of [0,1]){ const q=v=>s?260-v:v, P=p=>p.map(([a,b])=>[q(a),b]);
    poli(P([[0,112],[14,108],[70,74],[62,34],[0,34]]),BLANCO,.3); poli(P([[4,98],[20,95],[66,74],[60,64],[26,63],[6,78]]),'#17191b',.1,.2);
    for(const [a,b,r] of [[20,83,8.5],[40,76,6.5]]){ disco(q(a),b,r,'#8d949a',.15,.8,'#6b665a'); disco(q(a),b,r*.66,'#f4f7f8',.08,.2,'#fff6e0'); }
    raya(P([[8,93],[24,91],[62,74]]),1.8,'#eef3f5'); poli(P([[52,70],[60,71],[58,66],[50,66]]),'#f0a31c',.3,0,'#a35c08');
    poli(P([[10,56],[44,50],[40,42],[14,44]]),'#1b1d1f',.5); disco(q(22),49.5,4,'#e9ecea',.2,.2,'#a8a498'); }
  caja(102,158,44,60,2,'#f3f1e8',.5); letra(cod,130,52,12,'#1a1a1a',null,'800'); caja(18,31,104,117,1.5,'#1d57b5',.4); letra('♿',24.5,110.5,10,'#fff');
  caja(0,260,0,32,0,'#24272a',.7);

  /* ---- espalda ---- */
  zona(ZONA.atras,260,h);
  caja(0,260,0,h,0,BLANCO,.3);
  poli([[30,196],[230,196],[222,300],[38,300]],NEGRO,.12,.1); vidrio(46,214,206,272,false); caja(80,180,277,294,3,'#1c1a12',.25,0,'#120a00'); letra('TRANSCARIBE',130,285.5,11,'#ffb02e','#ff9a1a','800');
  for(const u of [22,238]) disco(u,290,5,'#d5261c',.12,0,'#c01a0c');
  for(let v=166;v<190;v+=7) caja(34,226,v,v+4,1,'#1d2022',.6);
  for(const s of [0,1]){ const q=v=>s?260-v:v, P=p=>p.map(([a,b])=>[q(a),b]);
    poli(P([[0,196],[20,190],[40,120],[46,34],[0,34]]),NARANJA,.3); poli(P([[5,158],[20,164],[32,132],[30,92],[14,84],[5,96]]),'#3a0f0c',.15,.1);
    for(const [v,f,z,r] of [[147,'#d5261c','#ff2a18',7.5],[126,'#e8941c','#5a3206',6.5],[105,'#e2352a','#ff2a18',8]]) disco(q(19),v,r,f,.12,0,z); }
  poli([[46,34],[42,66],[74,66],[90,80],[170,80],[186,66],[218,66],[214,34]],'#2b2e31',.7); caja(103,157,44,60,2,'#e8c21c',.5); letra(cod,130,52,11,'#1a1a1a',null,'800');
  calco(130,122,88); caja(56,70,134,148,1.5,'#1d57b5',.4); letra('♿',63,141,11,'#fff'); caja(0,260,0,34,0,'#24272a',.7);

  /* ---- rueda y colores lisos ---- */
  zona(ZONA.rueda,100,100); const rin=(r,f,rg,m)=>pinta(g=>g.arc(50,50,r,0,Math.PI*2),f,rg,m);
  pinta(g=>g.rect(0,0,100,100),'#17181a',.9); rin(47,'#1f2022',.9,0); rin(31,'#0c0d0e',.7,0); rin(29,'#b4b9bd',.3,.75); rin(24,'#8b9195',.35,.75);
  for(let i=0;i<10;i++){ const a=i*Math.PI/5; pinta(g=>g.arc(50+19.5*Math.cos(a),50+19.5*Math.sin(a),2.7,0,Math.PI*2),'#1a1b1c',.8); } rin(12,'#c3c8cb',.3,.8); rin(6,'#6f757a',.4,.7);
  G.forEach((g,i)=>g.setTransform(N[i],0,0,N[i],0,0));
  for(const [n,f,r,m] of [['negro',NEGRO,.45,.1],['gris','#34383b',.7,.1],['caucho','#1a1b1d',.92,0],['techo',BLANCO,.35,0],['naranja',NARANJA,.32,0],['fuelle',(()=>{ const q=G[0].createLinearGradient(0,LISO.fuelle[1],0,LISO.fuelle[1]+64); q.addColorStop(.1,'#b4bbbc'); q.addColorStop(.9,'#4c5355'); return q; })(),.75,.05],['blanco',BLANCO,.35,0]]) pinta(g=>g.rect(LISO[n][0]-32,LISO[n][1],76,64),f,r,m);
  return { lienzos:c, logos, k:N[0] };
}

/* ============================ geometría ============================ */
const uvZona=(z,a,b)=>[(z[0]+a*z[2])/2048, 1-(z[1]+(1-b)*z[3])/2048];
function liso(g,n){ g=g.index?g.toNonIndexed():g; const [u,v]=LISO[n], q=g.attributes.position.count, t=new Float32Array(q*2); for(let i=0;i<q;i++){ t[i*2]=(u+6)/2048; t[i*2+1]=1-(v+32)/2048; } g.setAttribute('uv',new THREE.BufferAttribute(t,2)); return g; }
const cubo=(a,b,c,x,y,z)=>new THREE.BoxGeometry(a,b,c).translate(x,y,z);

// un cuerpo del bus; queda con el origen en su mitad
function geometria(L,W,H,basico,C){
  const partes=[], hw=W/2, xr=C.x0, xf=C.x1, medio=(xr+xf)/2, dF=C.cara?.45:.04, dT=C.cola?.18:.04, nF=C.cara?(basico?10:18):4, nT=C.cola?(basico?6:8):4, corte=1.15;
  const color=n=>[(LISO[n][0]+6)/2048,1-(LISO[n][1]+32)/2048];
  const uv=(x,y,z,nx,ny,nz)=> ny>.6?color(C.techo) : Math.abs(nx)>Math.abs(nz)?(!(nx>0?C.cara:C.cola)?color('gris'):nx>0?uvZona(ZONA.frente,.5-z/2.6,y/H):uvZona(ZONA.atras,.5+z/2.6,y/H)) : nz>0?uvZona(ZONA.der,.5+x/L,y/H):uvZona(ZONA.izq,.5-x/L,y/H);

  /* carrocería: el contorno en planta se apila por alturas [y, cuánto se recoge] */
  const niv=[[.3,0],[corte,0],[1.9,.005],[2.6,.03],[2.86,.055],[3.0,.10],[3.09,.18],[3.15,.32],[3.18,.60]].map(([y,i])=>[y*H/3.2,i]);
  const punta=(n,prof,signo,x0,i)=>{ const p=[]; for(let k=0;k<=n;k++){ const t=k/n*Math.PI, c=Math.cos(t), s=Math.max(0,Math.sin(t)); p.push([x0+signo*prof*Math.sqrt(s),signo*Math.sign(c)*Math.sqrt(Math.abs(c))*(hw-i)]); } return p; };
  const contorno=(y,i)=>{ const f=Math.min(1,Math.max(0,(y-1)/2.1)), atrasa=C.cara?.3*f*f:0; return [...punta(nF,dF,1,xf-dF-(C.cara?i:0)-atrasa,i),...punta(nT,dT,-1,xr+dT+(C.cola?i:0),i)]; };
  const pos=[], ix=[], m=nF+nT+2; niv.forEach(([y,i])=>contorno(y,i).forEach(([x,z])=>pos.push(x,y,z)));
  const iF=nF, iT=m-1;   // tramos rectos: costado izquierdo (tras el frente) y derecho (tras la espalda)
  for(let j=0;j<niv.length-1;j++) for(let k=0;k<m;k++){ const a=j*m+k, b=j*m+(k+1)%m; ix.push(a,b,b+m,a,b+m,a+m); }
  const tope=pos.length/3; pos.push(medio,H-.01,0); for(let k=0;k<m;k++) ix.push((niv.length-1)*m+k,(niv.length-1)*m+(k+1)%m,tope);
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(ix); g.computeVertexNormals();
  const N=g.attributes.normal, P=[], Q=[], T=[], va=new THREE.Vector3(), vb=new THREE.Vector3(), vc=new THREE.Vector3();
  for(let t=0;t<ix.length;t+=3){
    const cara=Math.floor(t/6); if(cara<m&&(cara===iF||cara===iT)) continue;   // el tramo bajo de los costados va aparte, con los arcos de las ruedas
    const v=[ix[t],ix[t+1],ix[t+2]], [a,b,c]=v; va.fromArray(pos,a*3); vb.fromArray(pos,b*3).sub(va); vc.fromArray(pos,c*3).sub(va); vb.cross(vc).normalize();
    for(const q of v){ P.push(pos[q*3],pos[q*3+1],pos[q*3+2]); Q.push(N.getX(q),N.getY(q),N.getZ(q)); T.push(...uv(pos[q*3],pos[q*3+1],pos[q*3+2],vb.x,vb.y,vb.z)); }
  }
  const cu=new THREE.BufferGeometry(); cu.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); cu.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3)); cu.setAttribute('uv',new THREE.Float32BufferAttribute(T,2)); partes.push(cu);

  /* costados bajos con los arcos de las ruedas recortados */
  const eje=C.ejes, a0=Math.asin((R_RUEDA-.3)/R_ARCO), x0=xr+dT, x1=xf-dF, y1=niv[1][0], y0=niv[0][0], seg=basico?6:12;
  const s=new THREE.Shape(); s.moveTo(x0,y1); s.lineTo(x0,y0); for(const x of [...eje].sort((a,b)=>a-b)) s.absarc(x,R_RUEDA,R_ARCO,Math.PI+a0,-a0,true); s.lineTo(x1,y0); s.lineTo(x1,y1);
  for(const lado of [1,-1]){ const f=new THREE.ShapeGeometry(s,seg).toNonIndexed(), p=f.attributes.position;
    if(lado<0){ for(let i=0;i<p.count;i+=3){ const x=p.getX(i+1), y=p.getY(i+1); p.setXY(i+1,p.getX(i+2),p.getY(i+2)); p.setXY(i+2,x,y); } f.computeVertexNormals(); }
    for(let i=0;i<p.count;i++){ p.setZ(i,lado*hw); f.attributes.uv.setXY(i,...uv(p.getX(i),p.getY(i),lado*hw,0,0,lado)); } partes.push(f);
    for(const x of eje){
      const tunel=new THREE.CylinderGeometry(R_ARCO,R_ARCO,.4,seg*2,1,true).toNonIndexed(), tp=tunel.attributes.position; for(let i=0;i<tp.count;i+=3){ const q=[tp.getX(i+1),tp.getY(i+1),tp.getZ(i+1)]; tp.setXYZ(i+1,tp.getX(i+2),tp.getY(i+2),tp.getZ(i+2)); tp.setXYZ(i+2,...q); }   // se ve por dentro
      tunel.computeVertexNormals(); partes.push(liso(tunel.rotateX(Math.PI/2).translate(x,R_RUEDA+.02,lado*(hw-.21)),'negro'));
      const n=basico?14:26, llanta=new THREE.CylinderGeometry(R_RUEDA,R_RUEDA,.3,n,1,true).rotateX(Math.PI/2).translate(x,R_RUEDA,lado*(hw-.2)); partes.push(liso(llanta,'caucho'));
      const tapa=new THREE.CircleGeometry(R_RUEDA,n).toNonIndexed(), t=tapa.attributes.uv; for(let i=0;i<t.count;i++) t.setXY(i,...uvZona(ZONA.rueda,t.getX(i),t.getY(i))); if(lado<0) tapa.rotateY(Math.PI); partes.push(tapa.translate(x,R_RUEDA,lado*(hw-.05)));
    } }
  partes.push(liso(cubo(xf-xr-(C.cara&&C.cola?1.1:.7),.95,W-.8,medio-(C.cara&&!C.cola?.25:0)+(C.cola&&!C.cara?.25:0),.76,0),'negro'));

  /* techo: franja negra y, atrás, el carenado blanco del aire acondicionado */
  partes.push(liso(cubo(C.franja[1]-C.franja[0],.09,1.9,(C.franja[0]+C.franja[1])/2,H+.005,0),'negro'));
  { const [xa,xb]=C.domo, c=new THREE.Shape(); c.moveTo(xa,0); c.bezierCurveTo(xa+.15,.3,xa+.7,.38,xa+1.5,.38); c.bezierCurveTo(xb-1.6,.37,xb-.7,.2,xb,0); c.closePath();
    const dm=new THREE.ExtrudeGeometry(c,{depth:1.34,curveSegments:basico?3:8,bevelEnabled:true,bevelSize:.1,bevelThickness:.16,bevelSegments:basico?1:3}).toNonIndexed(); partes.push(liso(dm.translate(0,H+.05,-.67),'blanco')); }
  /* espejos con su brazo */
  if(C.cara) for(const z of [1,-1]) partes.push(liso(cubo(.34,.07,.07,L/2-.16,2.7,z*1.2),'naranja'),liso(cubo(.07,.07,.3,L/2,2.7,z*1.36),'naranja'),liso(new THREE.BoxGeometry(.13,.46,.22).rotateY(z*.18).translate(L/2,2.42,z*1.5),'naranja'),liso(new THREE.BoxGeometry(.02,.4,.18).rotateY(z*.18).translate(L/2-.07,2.42,z*1.5+(z*-.015)),'negro'));
  /* fuelle: pliegues que se angostan y se ensanchan; entra un poco en los dos cuerpos para que no se abra al doblar */
  if(C.fuelle){ const [a,b]=C.fuelle, n=basico?10:24, p=[], t=[], corteF=i=>{ const e=i%2?.11:.03, w=hw-e, y=H-.1-e; return [[.36,w],[y-.22,w],[y,w-.22],[y,-w+.22],[y-.22,-w],[.36,-w]].map(([v,z])=>[a+(b-a)*i/n,v,z]); };
    for(let i=0;i<n;i++){ const A=corteF(i), D=corteF(i+1); for(let k=0;k<5;k++) p.push(...A[k],...D[k],...D[k+1],...A[k],...D[k+1],...A[k+1]); }
    const q=new THREE.BufferGeometry(); q.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); q.computeVertexNormals(); const f=liso(q,'fuelle'), z=[0,1,1,0,1,0]; for(let i=0;i<f.attributes.uv.count;i++){ const par=(Math.floor(i/30)+z[i%6])%2; f.attributes.uv.setY(i,1-(LISO.fuelle[1]+(par?58:6))/2048); } partes.push(f); }   // claro en la cresta y oscuro en el fondo del pliegue
  return mergeGeometries(partes.map(p=>{ p=p.index?p.toNonIndexed():p; for(const k of Object.keys(p.attributes)) if(!['position','normal','uv'].includes(k)) p.deleteAttribute(k); return p; })).translate(-medio,0,0);
}

/* enAv(x,d) da [x, z, ángulo] a d metros del eje de la avenida. Se conduce por la derecha: d>0 (sur) va al oriente y d<0 al occidente */
export function crearTranscaribe({world, MED, enAv, noche, semaforo, estaciones=[], trancon=null, aniso=8, liviano=false, basico=false}){
  const B=MED.transcaribe; if(!B) return null;
  const material=(L,art)=>{
  const dib=pintar(L,B.ancho,B.alto,basico||liviano?.5:1,art), lz=dib.lienzos.map((c,i)=>{ const t=new THREE.CanvasTexture(c); if(i!==1) t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=aniso; return t; });
  const mat=new THREE.MeshStandardMaterial({map:lz[0],roughnessMap:lz[1],metalnessMap:lz[1],roughness:1,metalness:1,emissiveMap:lz[2],emissive:'#ffffff',emissiveIntensity:0}); noche.push([mat,1.1]);
  { const im=new Image(); im.onload=()=>{ const g=dib.lienzos[0].getContext('2d'); g.imageSmoothingQuality='high'; for(const [t,x,y,w,a] of dib.logos){ g.setTransform(t); g.drawImage(im,x,y,w,a); } lz[0].needsUpdate=true; }; im.src=B.logo; }
  return mat; };
  const mat=material(B.largo,false), geo=geometria(B.largo,B.ancho,B.alto,basico,padron(B.largo)[0]), g=new THREE.Group(); g.name='transcaribe';
  for(const [x,d] of B.buses){ const o=new THREE.Mesh(geo,mat), [px,pz,a]=enAv(x,d); o.position.set(px,0,pz); o.rotation.y=-a+(d<0?Math.PI:0); o.castShadow=o.receiveShadow=true; g.add(o); }

  /* los que andan por el carril central: van de "de" a "a" y vuelven a empezar, lejos, entre la bruma. La sombra del estadio es fija,
     así que ellos no la proyectan: llevan debajo una mancha oscura */
  const M=B.marcha, andan=[], telas=[]; if(M){
    const c=document.createElement('canvas'); c.width=128; c.height=32; const q=c.getContext('2d'); q.filter='blur(4px)'; q.fillStyle='#000'; q.fillRect(10,7,108,18);
    const piso=l=>new THREE.PlaneGeometry(l*1.18,B.ancho*1.75).rotateX(-Math.PI/2), mancha=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,opacity:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    const sombra=(o,l)=>{ const p=new THREE.Mesh(piso(l),mancha); p.position.y=.05; p.raycast=()=>{}; o.receiveShadow=true; o.add(p); telas.push(p); };
    const mA=M.articulado_cada?material(18,true):null, gA=mA?ARTICULADO.map(c=>geometria(18,B.ancho,B.alto,basico,c)):null;
    const largo=M.a-M.de; (trancon?.salidas_bus??M.salidas).forEach(([x0,s])=>{ for(let i=0;i<M.por_sentido;i++){
      const art=mA&&i%M.articulado_cada===0, o=new THREE.Mesh(art?gA[0]:geo,art?mA:mat); sombra(o,art?9.9:B.largo); g.add(o);
      const cola=art?new THREE.Mesh(gA[1],mA):null; if(cola){ sombra(cola,6.6); o.add(cola); }
      andan.push(o); o.userData={cola,anda:true,s,x:M.de+((x0+i*largo/M.por_sentido-M.de)%largo+largo)%largo}; } });
  }
  const suave=t=>{ t=Math.min(1,Math.max(0,t)); return t*t*(3-2*t); };
  // junto a una estación el bus se abre hacia afuera para no rozarla; el resto del camino va pegado al centro, lejos de los árboles
  const carril=x=>{ let k=0; for(const [a,b] of estaciones) k=Math.max(k,suave((x-a+52)/28)*suave((b+52-x)/28)); return M.carril+(M.carril_estacion-M.carril)*k; };
  const pon=(o,x)=>enAv(x,o.userData.s*carril(x));
  // con ?trancon: el de ese sentido se queda parado detrás del choque de motos, con el frente a 3,5 m; nunca lo pisa
  const CH=trancon?.choque, alto=CH?{s:CH.sentido,x:(CH.sentido>0?CH.x[0]:CH.x[1])-CH.sentido*2.5}:null;
  // y en el trancón, si una moto se le queda quieta en el camino, la espera
  let motos=null; const deMotos=u=>{ let r=1e9; for(const m of motos) if(m.s===u.s){ const x=(m.x-u.x)*u.s-(u.cola?9:6)-1; if(x>-2&&x<45&&Math.abs(Math.abs(m.d)-carril(m.x))<1.28+.62) r=Math.min(r,Math.max(0,x-1.5)); } return r; };
  // frena al llegar a la estación, espera y arranca otra vez
  const ritmo=(u,dt)=>{ const p=M.paradas?.[u.s], d=p===undefined?1e9:(p-u.x)*u.s; u.v??=M.velocidad;
    if(u.espera>0){ u.espera-=dt; u.v=0; return; } if(d<-1||d>80) u.paso=false;
    let tope=u.paso||d<-1||d>80?M.velocidad:Math.min(M.velocidad,Math.sqrt(2*1.1*Math.max(d,0))+.15);
    // el semáforo, y nunca a menos de 45 m del bus de adelante
    let r=semaforo?semaforo.falta(u,u.x,u.s,u.v,u.cola?10:7):1e9; for(const o of andan){ const x=(o.userData.x-u.x)*u.s; if(o.userData!==u&&o.userData.s===u.s&&x>0) r=Math.min(r,Math.max(0,x-45)); }
    if(alto&&u.s===alto.s){ const x=(alto.x-u.x)*u.s-(u.cola?10:7); if(x>-4) r=Math.min(r,Math.max(0,x)); } if(motos) r=Math.min(r,deMotos(u)); if(r<80) tope=Math.min(tope,Math.sqrt(2*1.6*r)); u.v=Math.min(tope,u.v+1.1*dt); if(!u.paso&&d<.1&&d>-1){ u.paso=true; u.espera=M.espera; u.v=0; } };
  const anima=dt=>{ for(const o of andan){ const u=o.userData; ritmo(u,dt); u.x+=u.s*u.v*dt*Math.cos(enAv(u.x,0)[2]); if(u.x>M.a) u.x-=M.a-M.de; else if(u.x<M.de) u.x+=M.a-M.de;
    const [x,z]=pon(o,u.x), [x1,z1]=pon(o,u.x+u.s*4), [x2,z2]=pon(o,u.x-u.s*4); o.position.set(x,0,z); const ry=o.rotation.y=Math.atan2(-(z1-z2),x1-x2);   // mira hacia donde va
    if(u.cola){ // el segundo cuerpo va enganchado en el centro del fuelle y su eje pisa por donde pasó el primero
      const pv=GIRO-4.05, r=4.05, gx=x+pv*Math.cos(ry), gz=z-pv*Math.sin(ry), [ex,ez]=pon(o,u.x+u.s*(pv-r)*Math.cos(enAv(u.x,0)[2])), rel=Math.atan2(-(gz-ez),gx-ex)-ry;
      u.cola.rotation.y=rel; u.cola.position.set(pv-r*Math.cos(rel),0,r*Math.sin(rel)); } } };
  anima(0);
  // el primero de los parados es el que se daña al tocarlo
  const averia=B.buses.length?crearAveria({bus:g.children[0],grupo:g,largo:B.largo,noche,basico,liviano}):null;
  world.add(g); return { grupo:g, anima:dt=>{ anima(dt); averia?.anima(dt); }, telas, averia, andan, conMotos:l=>{ if(trancon) motos=l; } };
}
