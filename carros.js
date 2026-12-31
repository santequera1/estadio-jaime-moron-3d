// Carros de las calles y los parqueaderos: sedán, compacto, camioneta, pickup y taxi. Formas genéricas, sin marcas.
// Todos comparten un material y un dibujo. De lejos van en una versión liviana y los que quedan cerca de la cámara pasan a la detallada.
// Local del carro: +X el frente, +Z el costado derecho, a ras de piso, en metros.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const T=2048, PPM=192, PF=218, ANCHO=1.9;   // lienzo; píxeles por metro del costado y del frente
/* techo: silueta de arriba [x, y] de adelante hacia atrás; hombro: la línea donde empiezan los vidrios; puertas: cortes en x;
   parabrisas y trasero: [x abajo, x arriba] de cada vidrio; faro y stop: [y abajo, y arriba, cuánto dobla hacia el costado] */
const TIPOS={
  sedan:{ L:4.45, W:1.76, piso:.21, ejes:[1.36,-1.26], R:.315, techo:[[2.225,.70],[2.0,.785],[1.5,.885],[1.02,.965],[.22,1.405],[-.25,1.462],[-.85,1.43],[-1.62,1.085],[-2.05,1.05],[-2.225,.99]], hombro:[[2.225,.66],[1.02,.90],[-1.6,.99],[-2.225,.94]], puertas:[.86,-.16,-1.08], vidrios:[.95,-1.5], parabrisas:[1.0,.24], trasero:[-1.58,-.90], faro:[.59,.72,.42], stop:[.76,.93,.34], placa:.80 },
  compacto:{ L:3.68, W:1.62, piso:.21, ejes:[1.16,-1.24], R:.295, techo:[[1.84,.76],[1.68,.86],[1.28,.95],[.80,1.01],[.14,1.425],[-.25,1.492],[-1.0,1.475],[-1.48,1.415],[-1.80,1.0],[-1.84,.90]], hombro:[[1.84,.72],[.80,.93],[-1.5,1.02],[-1.84,.88]], puertas:[.67,-.22,-1.02], vidrios:[.73,-1.50], parabrisas:[.78,.16], trasero:[-1.78,-1.50], faro:[.60,.77,.46], stop:[.78,1.02,.24], placa:.62 },
  camioneta:{ L:4.36, W:1.84, piso:.27, ejes:[1.32,-1.30], R:.355, plastico:true, techo:[[2.18,.95],[2.03,1.045],[1.5,1.095],[.90,1.135],[.30,1.60],[-.15,1.665],[-1.2,1.64],[-1.78,1.585],[-2.10,1.13],[-2.18,1.0]], hombro:[[2.18,.91],[.90,1.06],[-1.75,1.13],[-2.18,1.0]], puertas:[.80,-.16,-1.06], vidrios:[.83,-1.80], parabrisas:[.88,.32], trasero:[-2.08,-1.80], faro:[.76,.92,.36], stop:[.84,1.12,.26], placa:.74 },
  pickup:{ L:5.24, W:1.86, piso:.32, ejes:[1.66,-1.50], R:.375, plastico:true, platon:-1.02, techo:[[2.62,1.0],[2.47,1.09],[2.0,1.135],[1.34,1.175],[.74,1.69],[.32,1.755],[-.55,1.735],[-.80,1.68],[-1.0,1.16],[-1.06,1.10],[-2.62,1.10]], hombro:[[2.62,.95],[1.34,1.09],[-1.0,1.10],[-2.62,1.07]], puertas:[1.14,.24,-.66], vidrios:[1.27,-.78], parabrisas:[1.32,.76], trasero:[-.99,-.80], faro:[.79,.97,.36], stop:[.72,1.03,.17], placa:.60 },
};
const NOMBRES=Object.keys(TIPOS), orilla=i=>[(i%2)*1024,(i>>1)*1024];
const tramo=(p,x)=>{ if(x>=p[0][0]) return p[0][1]; for(let i=1;i<p.length;i++) if(x>=p[i][0]){ const [a,b]=p[i-1],[c,d]=p[i]; return b+(d-b)*(a-x)/(a-c); } return p.at(-1)[1]; };
const techoEn=(C,x)=>(tramo(C.techo,x-.05)+2*tramo(C.techo,x)+tramo(C.techo,x+.05))/4;
const LISO={ negro:[856,762], pintura:[856,802], caucho:[856,842], plastico:[856,882] };

/* ============================ dibujo ============================ */
/* Color, brillo (rojo = cuánto toma del color de cada carro, verde rugosidad, azul metal) y luces de noche.
   Por tipo: costado arriba, medio techo debajo, luego frente, espalda, rueda y colores lisos */
function pintar(k){
  const N=[k,k/2,k/2], cs=N.map(q=>{ const c=document.createElement('canvas'); c.width=c.height=T*q; return c; }), G=cs.map(c=>c.getContext('2d'));
  G[0].fillStyle='#f6f6f6'; G[1].fillStyle='rgb(255,66,28)'; G[2].fillStyle='#000'; G.forEach((g,i)=>g.fillRect(0,0,T*N[i],T*N[i]));
  NOMBRES.forEach((n,t)=>{
    const C=TIPOS[n], [ox,oy]=orilla(t), M=C.L/2; let X=x=>x, Y=y=>y;
    const zona=(x,y,w,h,e,fx,fy)=>{ G.forEach((g,i)=>{ g.restore(); g.save(); g.setTransform(N[i],0,0,N[i],0,0); g.beginPath(); g.rect(ox+x,oy+y,w,h); g.clip(); g.setTransform(e*N[i],0,0,e*N[i],(ox+x)*N[i],(oy+y)*N[i]); }); X=fx; Y=fy; };
    const pinta=(camino,f,rug=.3,met=0,luz='#000',tinte=/^#[0-2]/.test(f)?1:0)=>G.forEach((g,i)=>{ g.beginPath(); camino(g); g.fillStyle=i===0?f:i===1?`rgb(${tinte*255|0},${rug*255|0},${met*255|0})`:luz; g.fill(); });
    const poli=(p,...r)=>pinta(g=>{ p.forEach(([a,b],i)=>g[i?'lineTo':'moveTo'](X(a),Y(b))); g.closePath(); },...r);
    const caja=(a,b,c,d,rad,...r)=>pinta(g=>g.roundRect(Math.min(X(a),X(b)),Math.min(Y(c),Y(d)),Math.abs(X(b)-X(a)),Math.abs(Y(d)-Y(c)),rad),...r);
    const disco=(a,b,rad,...r)=>pinta(g=>g.arc(X(a),Y(b),rad,0,Math.PI*2),...r);
    const raya=(p,w,f)=>{ const g=G[0]; g.beginPath(); p.forEach(([a,b],i)=>g[i?'lineTo':'moveTo'](X(a),Y(b))); g.strokeStyle=f; g.lineWidth=w; g.lineJoin=g.lineCap='round'; g.stroke(); };
    const corte=p=>{ raya(p.map(([a,b])=>[a-.008,b-.004]),.009,'rgba(255,255,255,.5)'); raya(p,.011,'rgba(18,20,22,.85)'); };
    const vidrio=(y0,y1)=>{ const q=G[0].createLinearGradient(0,Y(y1),0,Y(y0)); q.addColorStop(0,'#1a2126'); q.addColorStop(.55,'#27323a'); q.addColorStop(1,'#3a4850'); return q; };
    const H=C.techo.reduce((m,p)=>Math.max(m,p[1]),0), hb=x=>tramo(C.hombro,x), tc=x=>techoEn(C,x);

    /* ---- costado ---- */
    zona(0,0,1024,362,PPM,x=>M+.03-x,y=>1.87-y);
    { const g=G[0], q=g.createLinearGradient(0,Y(hb(0)),0,Y(C.piso)); q.addColorStop(0,'rgba(20,24,30,0)'); q.addColorStop(.42,'rgba(20,24,30,.03)'); q.addColorStop(.5,'rgba(20,24,30,.17)'); q.addColorStop(1,'rgba(20,24,30,.34)'); g.fillStyle=q; g.fillRect(0,Y(hb(0)),6,2); }
    raya([[M-.5,hb(M-.5)-.085],[0,hb(0)-.10],[-M+.35,hb(-M+.35)-.07]],.012,'rgba(255,255,255,.75)'); raya([[M-.5,hb(M-.5)-.10],[0,hb(0)-.115],[-M+.35,hb(-M+.35)-.085]],.012,'rgba(20,24,30,.28)');
    // vidrios: siguen el hombro abajo y el techo arriba, con el paral parejo
    const [va,vb]=C.vidrios, borde=(m,a,b)=>{ const ab=[], ar=[]; for(let i=0;i<=60;i++){ const x=a+(b-a)*i/60, pe=(tc(x+.04)-tc(x-.04))/.08, y0=hb(x)+.035-m*.4, y1=tc(x)-(.085-m)*Math.sqrt(1+pe*pe)-.012; if(y1>y0+.012){ ab.push([x,y0]); ar.push([x,y1]); } } return [...ab,...ar.reverse()]; };
    poli(borde(.022,va+.03,vb-.03),'#101214',.35); 
    const pm=C.puertas[1], pt=C.puertas[2], huecos=[[va,pm+.045],[pm-.045,pt+.02]]; if(pt-.10>vb+.12) huecos.push([pt-.045,vb]);
    for(const [a,b] of huecos){ const p=borde(0,a,b); if(p.length<6) continue; poli(p,vidrio(hb(a),H-.1),.06,.35);
      G[0].save(); G[0].beginPath(); p.forEach(([u,v],i)=>G[0][i?'lineTo':'moveTo'](X(u),Y(v))); G[0].clip(); const m=(a+b)/2;
      G[0].fillStyle='rgba(8,10,12,.6)'; G[0].beginPath(); G[0].roundRect(X(m-.10)-.0,Y(hb(m)+.30),.24,.5,.06); G[0].fill();   // silla
      G[0].fillStyle='rgba(210,228,238,.16)'; G[0].beginPath(); G[0].moveTo(X(m+.22),Y(H)); G[0].lineTo(X(m+.05),Y(H)); G[0].lineTo(X(m+.25),Y(hb(m))); G[0].lineTo(X(m+.42),Y(hb(m))); G[0].fill(); G[0].restore(); }
    // puertas, manijas, tapa del tanque
    const pd=C.puertas[0], py=C.piso+.10, arT=C.R+.075;
    corte([[pd-.02,hb(pd)+.02],[pd+.03,hb(pd)-.2],[pd,py+.12],[pd-.06,py]]); corte([[pm,hb(pm)+.02],[pm+.015,py]]);
    corte([[pt,hb(pt)+.03],[pt+.0,hb(pt)-.16],[Math.max(pt+.02,C.ejes[1]+arT+.03),C.R+.24],[Math.max(pt+.10,C.ejes[1]+arT+.06),py]]); corte([[pd-.06,py],[Math.max(pt+.10,C.ejes[1]+arT+.06),py]]);
    for(const x of [pm+.17,pt+.17]){ const y=hb(x)-.135; caja(x-.075,x+.075,y-.022,y+.024,.02,'rgba(20,24,28,.45)',.4,0,'#000',.8); caja(x-.085,x+.085,y-.002,y+.02,.01,'#ffffff',.25,.2,'#000',1); }
    { const x=C.ejes[1]-.02, y=hb(x)-.20; if(!C.platon) raya(Array.from({length:17},(_,i)=>[x+.075*Math.cos(i/8*Math.PI),y+.075*Math.sin(i/8*Math.PI)]),.008,'rgba(18,20,22,.6)'); }
    if(C.platon) corte([[C.platon,hb(C.platon)+.02],[C.platon,py]]);
    // estribo y pasarruedas
    caja(-M,M,0,C.piso+.055,0,C.plastico?'#24272a':'#1c1e20',.75);
    for(const e of C.ejes){ if(C.plastico) disco(e,C.R,arT+.075,'#26292c',.75); disco(e,C.R,arT+.012,'#0c0d0e',.9); }
    if(C.plastico){ caja(M-.62,M+.1,0,C.piso+.17,.04,'#26292c',.75); caja(-M-.1,-M+.55,0,C.piso+.17,.04,'#26292c',.75); }
    // faro y stop doblan al costado
    { const [a,b,d]=C.faro; poli([[M+.1,a],[M-d*.45,a+.02],[M-d,b+.03],[M-d*.5,b+.035],[M+.1,b]],'#23272a',.2); poli([[M+.1,a+.018],[M-d*.42,a+.036],[M-d*.88,b+.018],[M+.1,b-.014]],'#97a5ae',.08,.3,'#6f675a'); poli([[M-d*.55,a+.05],[M-d*.88,b+.016],[M-d*.7,b+.014]],'#e08a22',.2);
      const [p,q,r]=C.stop; poli([[-M-.1,p-.014],[-M+r*.78,p+.006],[-M+r+.016,q+.014],[-M-.1,q+.024]],'#1a0a0b',.3); poli([[-M-.1,p],[-M+r*.75,p+.02],[-M+r,q],[-M-.1,q+.01]],'#8f1015',.15,0,'#5a0705'); poli([[-M-.1,p+.03],[-M+r*.6,p+.05],[-M+r*.68,p+.085],[-M-.1,p+.075]],'#e8e0dc',.15); }

    /* ---- medio techo, visto desde arriba ---- */
    zona(0,366,1024,194,PPM,x=>M+.03-x,z=>z+.03);
    const wx=x=>planta(C,x), sesgo=x=>Math.max(0,tc(x)-hb(x))*.24;
    { const trap=([a,b],m)=>{ const p=[]; for(let i=0;i<=10;i++){ const x=a+(b-a)*i/10; p.push([x,Math.max(.2,wx(x)-sesgo(x)-.115+m)]); } return [[a,-.1],...p,[b,-.1]]; };
      for(const v of [C.parabrisas,C.trasero]){ poli(trap(v,.03),'#0f1113',.3); const q=G[0].createLinearGradient(X(v[1]),0,X(v[0]),0); q.addColorStop(0,'#161c21'); q.addColorStop(.6,'#27333b'); q.addColorStop(1,'#33424b'); poli(trap([v[0]+(v[1]-v[0])*.07,v[1]-(v[1]-v[0])*.06],0),q,.06,.35); }
      const [a,b]=C.parabrisas; raya([[a-.03,.05],[a-.16,.5]],.014,'#08090a'); G[0].fillStyle='rgba(9,11,13,.55)'; for(const z of [.36]){ G[0].beginPath(); G[0].roundRect(X(b+.32),z-.13,.26,.26,.08); G[0].fill(); } caja(b+.1,b+.02,-.1,.07,.01,'#0b0c0d',.4);
      const cp=C.parabrisas[0]+.05; caja(cp-.03,cp+.035,-.1,wx(cp)-.12,.01,'#15171a',.7);   // rejilla bajo el parabrisas
      corte([[cp+.02,wx(cp)-.10],[(cp+M)/2,wx((cp+M)/2)-.09],[M-.22,wx(M-.22)-.14]]); raya([[cp+.1,.42],[M-.35,.34]],.012,'rgba(20,24,30,.22)'); raya([[cp+.1,.405],[M-.35,.325]],.012,'rgba(255,255,255,.8)');
      if(C.platon){ caja(C.platon-.10,-M+.10,-.1,C.W/2-.13,.02,'#17191b',.85); for(let x=C.platon-.35;x>-M+.2;x-=.36) raya([[x,0],[x,.78]],.016,'rgba(120,126,130,.35)'); }
      else if(n==='sedan') corte([[-1.62,wx(-1.62)-.16],[-M+.16,wx(-M+.16)-.16],[-M+.12,0]]);
      if(C.plastico) raya([[C.parabrisas[1]-.15,wx(0)-.27],[C.trasero[1]+.12,wx(0)-.27]],.03,'#202326');
      const [fa,fb,fd]=C.faro; poli([[M+.1,.52],[M-.10,.55],[M-fd*.8,wx(M-fd*.8)-.05],[M-fd*.8,1],[M+.1,1]],'#23272a',.2); poli([[M+.1,.56],[M-.08,.58],[M-fd*.7,wx(M-fd*.7)-.03],[M-fd*.7,1],[M+.1,1]],'#97a5ae',.08,.35,'#6f675a'); }

    /* ---- frente ---- */
    zona(0,562,414,410,PF,z=>ANCHO/2-z,y=>1.86-y);
    { const w=C.W/2, [a,b]=C.faro, ab=C.piso+.05; poli([[-w,b+.05],[w,b+.05],[w,b+.045],[-w,b+.045]],'rgba(18,20,22,.8)');
      caja(-w*.60,w*.60,a+.0,b-.02,.03,'#0d0f10',.5); for(let y=a+.03;y<b-.03;y+=.034) caja(-w*.57,w*.57,y,y+.011,.004,'#4c5256',.3,.6); caja(-w*.60,w*.60,b-.034,b-.018,.004,'#c9ced1',.2,.8);
      pinta(g=>g.ellipse(X(0),Y((a+b)/2),.062,.042,0,0,Math.PI*2),'#dfe3e5',.2,.8);
      if(C.plastico) caja(-1,1,0,ab+.17,0,'#26292c',.75); caja(-w*.66,w*.66,ab+.02,a-.13,.05,'#0d0f10',.7); for(let y=ab+.05;y<a-.15;y+=.045) caja(-w*.62,w*.62,y,y+.01,0,'#33383b',.6); caja(-1,1,0,ab,0,'#1c1e20',.75);
      for(const s of [1,-1]){ poli([[s*w*.56,a+.03],[s*w*1.1,a-.005],[s*w*1.1,b+.03],[s*w*.62,b]],'#23272a',.2); poli([[s*w*.60,a+.045],[s*w*1.1,a+.018],[s*w*1.1,b+.012],[s*w*.65,b-.014]],'#8b99a2',.08,.3,'#8d8371'); disco(s*w*.74,(a+b)/2+.008,.062,'#1c2023',.1,.3); disco(s*w*.74,(a+b)/2+.008,.05,'#eef3f6',.05,.3,'#fff3d8'); disco(s*w*.74,(a+b)/2+.008,.022,'#aab6bd',.05,.5,'#fffaf0');
        caja(s*w*.74,s*w*.94,ab+.06,ab+.17,.03,'#141618',.6); disco(s*w*.84,ab+.115,.036,'#dfe6ea',.1,.3,'#3c382f'); }
      placa(a-.09); }
    /* ---- espalda ---- */
    zona(424,562,414,410,PF,z=>ANCHO/2+z,y=>1.86-y);
    { const w=C.W/2, [a,b]=C.stop, ab=C.piso+.07, yb=C.placa-.14, [t0,t1]=C.trasero; caja(-1,1,0,ab+(C.plastico?.17:.05),0,'#202326',.75);
      if(n!=='sedan'){ const y0=C.platon?1.22:tc(t0)+.02, y1=tc(t1)-(C.platon?.10:.05); poli([[-w*.80,y0-.02],[w*.80,y0-.02],[w*.72,y1+.02],[-w*.72,y1+.02]],'#0f1113',.3); poli([[-w*.76,y0],[w*.76,y0],[w*.69,y1],[-w*.69,y1]],vidrio(y0,y1),.06,.35); if(!C.platon) raya([[.02,y0+.02],[-.38,y0+.05]],.014,'#08090a'); caja(-.16,.16,y1+.035,y1+.055,.006,'#8f1015',.2,0,'#5a0705'); }
      { const q=C.platon?.64:.80, r=C.platon?.64:.70; corte([[-w*q,tc(-M+.02)-.03],[-w*r,yb+.02],[w*r,yb+.02],[w*q,tc(-M+.02)-.03]]); if(C.platon) caja(-.16,.16,C.placa+.27,C.placa+.32,.015,'#141618',.5); } raya([[-w,yb-.045],[w,yb-.045]],.012,'rgba(20,24,30,.35)');
      const ma=C.platon?.67:.56; for(const s of [1,-1]){ poli([[s*w*ma,a-.002],[s*w*1.1,a-.016],[s*w*1.1,b+.026],[s*w*(ma-.02),b+.014]],'#1a0a0b',.3); poli([[s*w*(ma+.02),a+.015],[s*w*1.1,a],[s*w*1.1,b+.012],[s*w*ma,b]],'#8f1015',.15,0,'#8a0b08'); if(!C.platon) poli([[s*w*(ma+.05),a+.035],[s*w*1.1,a+.03],[s*w*1.1,a+.07],[s*w*(ma+.04),a+.07]],'#ece4e0',.15); caja(s*w*.7,s*w*.9,ab+.09,ab+.115,.008,'#a3161a',.2); }
      pinta(g=>g.ellipse(X(0),Y(Math.min(b-.02,C.placa+.17)),.058,.04,0,0,Math.PI*2),'#dfe3e5',.2,.8); caja(-.25,.25,C.placa+.085,C.placa+.105,.006,'#c9ced1',.25,.7); caja(-.24,.24,C.placa-.09,C.placa+.085,.02,'rgba(16,18,20,.55)',.5,0,'#000',.5);
      placa(C.placa); }
    function placa(y){ caja(-.17,.17,y-.083,y+.083,.012,'#1a1a1a',.5); caja(-.163,.163,y-.076,y+.076,.01,'#f2c21a',.45); const g=G[0]; g.fillStyle='#141414'; g.textAlign='center'; g.textBaseline='middle'; g.save(); g.scale(.01,.01); g.font='800 6.9px Archivo, Arial, sans-serif'; g.fillText('ABC·123',X(0)*100,Y(y+.014)*100); g.font='700 2.6px Archivo, Arial, sans-serif'; g.fillText('CARTAGENA',X(0)*100,Y(y-.052)*100); g.restore(); }

    /* ---- rueda y lisos ---- */
    zona(848,562,170,170,85,x=>1+x,y=>1-y);
    disco(0,0,1.3,'#17181a',.92); disco(0,0,.72,'#0b0c0d',.7); disco(0,0,.68,'#2a2d30',.5,.3); G[0].strokeStyle='#26282a'; G[0].lineWidth=.02; G[0].beginPath(); G[0].arc(1,1,.86,0,7); G[0].stroke();
    const rin=C.plastico?6:5; for(let i=0;i<rin;i++){ const a=i/rin*Math.PI*2+Math.PI/2, p=(r,d)=>[r*Math.cos(a+d),r*Math.sin(a+d)]; poli([p(.14,-.7),p(.66,-.17),p(.66,.17),p(.14,.7)],'#b4babd',.32,.7); raya([p(.2,0),p(.6,0)],.03,'rgba(60,66,70,.55)'); }
    pinta(g=>{ g.arc(1,1,.70,0,Math.PI*2); g.arc(1,1,.635,0,Math.PI*2,true); },'#c4c9cc',.28,.75); disco(0,0,.17,'#9aa1a5',.35,.7); disco(0,0,.08,'#4a4f53',.4,.5);
    zona(848,740,176,284,1,x=>x,y=>y);
    pinta(g=>g.rect(0,0,176,36),'#0b0c0d',.9); pinta(g=>g.rect(0,42,176,36),'#f6f6f6',.26,.11,'#000',1); pinta(g=>g.rect(0,82,176,36),'#17181a',.92); pinta(g=>g.rect(0,122,176,36),'#26292c',.75);
    pinta(g=>g.rect(0,166,176,80),'#f7f3e4',.4,0,'#8a7a48'); for(const i of [0,2]){ const g=G[i]; g.fillStyle='#111'; g.font='800 52px Archivo, Arial, sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('TAXI',88,208); }
  });
  G.forEach(g=>g.restore());
  return cs;
}

/* ============================ forma ============================ */
// media anchura en planta: se redondea en las dos puntas
function planta(C,x){ const M=C.L/2, f=d=>{ const s=Math.min(1,Math.max(0,d/.62)); return .80+.20*Math.sqrt(1-(1-s)*(1-s)); }; return C.W/2*Math.min(f(M-x),.03+.97*f(x+M)); }
/* La carrocería es una fila de cortes a lo ancho, de adelante hacia atrás. Cada corte sube del piso al hombro y del hombro al centro del techo;
   sobre las ruedas el borde de abajo sigue el arco. fino: 2 cerca, 1 cerca en celular, 0 de lejos */
function forma(tipo,fino,taxi){
  const C=TIPOS[tipo], M=C.L/2, [ox,oy]=orilla(NOMBRES.indexOf(tipo)), partes=[], Ra=C.R+.075, uvP=(x,y)=>[(ox+x)/T,1-(oy+y)/T];
  const piso=x=>{ let y=C.piso+(Math.abs(x)>M-.5?.04*(1-(M-Math.abs(x))/.5):0); for(const e of C.ejes){ const d=Math.abs(x-e); if(d<Ra) y=Math.max(y,C.R+Math.sqrt(Ra*Ra-d*d)); } return y; };
  const nA=[4,8,12][fino], pie=Math.asin((C.piso-C.R)/Ra); let xs=[M,M-[.2,.1,.06][fino],-M+[.16,.1,.06][fino],-M];
  if(fino) xs.push(M-.24,M-.45,-M+.22,-M+.42); for(const e of C.ejes) for(let i=0;i<=nA;i++) xs.push(e+Ra*Math.cos(pie+(Math.PI-2*pie)*i/nA));
  C.techo.slice(2,-1).forEach(([x])=>{ if(fino||!xs.some(q=>Math.abs(q-x)<.13)) xs.push(x); if(fino===2) xs.push(x-.07,x+.07); });
  xs=xs.filter(x=>x<=M&&x>=-M).sort((a,b)=>b-a).filter((x,i,l)=>!i||l[i-1]-x>.012); if(fino){ const paso=fino===2?.17:.34, l=[xs[0]]; for(const x of xs.slice(1)){ const a=l.at(-1), n=Math.ceil((a-x)/paso); for(let i=1;i<=n;i++) l.push(a+(x-a)*i/n); } xs=l; }
  const bajo=[[0,.45,1],[0,.25,.6,1],[0,.12,.3,.5,.7,.87,1]][fino], alto=[[[.86,0],[1,.36],[1,1]],[[.5,0],[.88,0],[.98,.2],[1,1]],[[.06,0],[.35,0],[.65,0],[.88,.0],[.96,.10],[.99,.26],[1,.6],[1,1]]][fino];
  const m=bajo.length+alto.length, P=[], I=[];
  xs.forEach(x=>{ const b=piso(x), h=tramo(C.hombro,x), t=Math.max(techoEn(C,x),h+.02), w=planta(C,x), panza=y=>w*(1-.055*Math.pow(Math.max(0,(.5-y)/.35),2)-.022*Math.max(0,(y-.55)/.5));
    const s=[...bajo.map(k=>{ const y=b+(h-b)*k; return [y,panza(y)-(k===1?.012:0)]; }),...alto.map(([k,c])=>{ const y=h+(t-h)*k, z=panza(h)-.032-(t-h)*.24*k-.03*Math.min(1,k*1.2); return [y+(c===1?.012:0),z*(1-c)]; })];
    s.forEach(([y,z])=>{ // la trompa y la cola se echan hacia adentro arriba y abajo del bómper
      const cae=(d,arr)=>{ const r=Math.max(0,1-d/.55); return r*r*((y>.5?arr*Math.min(1.4,(y-.5)/.4):0)+(y<.34?.07*(.34-y)/.14:0)); };
      P.push(x-cae(M-x,.13)+cae(x+M,C.platon?.03:.10),y,z); }); });
  const n=P.length/3; for(let i=0;i<n;i++) P.push(P[i*3],P[i*3+1],-P[i*3+2]);
  const cara=(a,b,c,d,lado)=>lado>0?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c);
  for(let i=0;i<xs.length-1;i++) for(let j=0;j<m-1;j++){ const a=i*m+j, b=(i+1)*m+j; cara(b,a,a+1,b+1,1); cara(b+n,a+n,a+1+n,b+1+n,-1); }
  for(const [f,s] of [[0,1],[(xs.length-1)*m,-1]]) for(let j=0;j<m-1;j++) cara(f+j,f+j+n,f+j+1+n,f+j+1,s);
  // el centro del techo está repetido en los dos lados: se une para que no quede raya
  const J=I.map(i=>i>=n&&(i-n)%m===m-1?i-n:i), g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setIndex(J); g.computeVertexNormals();
  const Q=g.attributes.normal, p=[], q=[], u=[], A=new THREE.Vector3(), B=new THREE.Vector3(), D=new THREE.Vector3();
  const uv=(x,y,z,N)=>Math.abs(N.x)>.72&&Math.abs(N.x)>Math.abs(N.z)?(N.x>0?uvP((ANCHO/2-z)*PF,562+(1.86-y)*PF):uvP(424+(ANCHO/2+z)*PF,562+(1.86-y)*PF)) : Math.abs(N.z)>.55?uvP((M+.03-x)*PPM,(1.87-y)*PPM) : uvP((M+.03-x)*PPM,366+(Math.abs(z)+.03)*PPM);
  for(let k=0;k<J.length;k+=6){ const N=new THREE.Vector3(); for(const o of [0,3]){ A.fromArray(P,J[k+o]*3); B.fromArray(P,J[k+o+1]*3).sub(A); D.fromArray(P,J[k+o+2]*3).sub(A); N.add(B.cross(D)); } if(N.lengthSq()<1e-12) continue; N.normalize();
    for(let o=0;o<6;o++){ const v=J[k+o]; p.push(P[v*3],P[v*3+1],P[v*3+2]); q.push(Q.getX(v),Q.getY(v),Q.getZ(v)); u.push(...uv(P[v*3],P[v*3+1],P[v*3+2],N)); } }
  const c=new THREE.BufferGeometry(); c.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); c.setAttribute('normal',new THREE.Float32BufferAttribute(q,3)); c.setAttribute('uv',new THREE.Float32BufferAttribute(u,2)); partes.push(c);

  const liso=(g,k)=>{ g=g.index?g.toNonIndexed():g; const t=g.attributes.uv, [a,b]=uvP(LISO[k][0]+30,LISO[k][1]-740+740+4); for(let i=0;i<t.count;i++) t.setXY(i,a,b); return g; };
  const w=C.W/2, nR=[8,14,22][fino];
  for(const e of C.ejes) for(const s of [1,-1]){
    const r=new THREE.CircleGeometry(C.R,nR).toNonIndexed(), t=r.attributes.uv; for(let i=0;i<t.count;i++) t.setXY(i,...uvP(848+t.getX(i)*170,562+(1-t.getY(i))*170)); if(s<0) r.rotateY(Math.PI); partes.push(r.translate(e,C.R,s*(w-.045)));
    if(fino) partes.push(liso(new THREE.CylinderGeometry(C.R,C.R,.2,nR,1,true).rotateX(Math.PI/2).translate(e,C.R,s*(w-.145)),'caucho'));
    if(fino){ const tu=new THREE.CylinderGeometry(Ra,Ra,.26,16,1,true,Math.PI/2,Math.PI).toNonIndexed(), v=tu.attributes.position, N=tu.attributes.normal; for(let i=0;i<v.count;i+=3){ const o=[v.getX(i+1),v.getY(i+1),v.getZ(i+1)]; v.setXYZ(i+1,v.getX(i+2),v.getY(i+2),v.getZ(i+2)); v.setXYZ(i+2,...o); } N.array.forEach((q,i)=>N.array[i]=-q); partes.push(liso(tu.rotateX(Math.PI/2).translate(e,C.R,s*(w-.15)),'negro')); }
    // fondo del pasarruedas
    const f=new THREE.CircleGeometry(Ra+.02,fino?12:6,0,Math.PI).toNonIndexed(); if(s<0) f.rotateY(Math.PI); partes.push(liso(f.translate(e,C.R-.02,s*(w-(fino?.24:.10))),'negro')); }
  partes.push(liso(new THREE.BoxGeometry(C.L-.5,.30,C.W-.5).translate(0,C.piso+.09,0),'negro'));
  if(fino){ // espejos, y barras de techo en la camioneta
    const x=C.parabrisas[0]-.20, y=tramo(C.hombro,x)+.085; for(const s of [1,-1]){ const b=new THREE.SphereGeometry(1,fino===2?10:6,fino===2?7:4); b.scale(.075,.075,.115); partes.push(liso(b.translate(x,y,s*(w+.055)),'pintura'),liso(new THREE.BoxGeometry(.05,.03,.12).translate(x+.01,y-.055,s*(w-.02)),'negro')); const v=new THREE.PlaneGeometry(.17,.10).rotateY(-Math.PI/2); partes.push(liso(v.translate(x-.077,y,s*(w+.055)),'plastico')); }
    if(tipo==='camioneta') for(const s of [1,-1]) partes.push(liso(new THREE.BoxGeometry(1.25,.028,.032).translate(-.85,1.676,s*.57),'negro'),liso(new THREE.BoxGeometry(.07,.05,.03).translate(-.27,1.652,s*.57),'negro'),liso(new THREE.BoxGeometry(.07,.05,.03).translate(-1.43,1.65,s*.57),'negro')); }
  if(taxi){ const y=techoEn(C,-.2)+.075, b=new THREE.BoxGeometry(.15,.13,.46).toNonIndexed(), t=b.attributes.uv, N=b.attributes.normal; for(let i=0;i<t.count;i++) t.setXY(i,...(Math.abs(N.getX(i))>.5?uvP(850+t.getX(i)*172,908+(1-t.getY(i))*76):uvP(852,912))); partes.push(b.translate(-.2,y,0)); }
  return mergeGeometries(partes.map(o=>{ o=o.index?o.toNonIndexed():o; for(const k of Object.keys(o.attributes)) if(!['position','normal','uv'].includes(k)) o.deleteAttribute(k); return o; }));
}

/* lista: { x, y, z, a (giro), color, marcha (en la calle: de noche con luces), via (carril por el que circula, en metros del eje de la avenida; 0 si está quieto) }.
   Devuelve anima(dt, cámara), que se llama en cada cuadro */
export function crearCarros({world, lista:todos, noche, enAv, trafico, semaforo, lento=null, aniso=8, liviano=false, basico=false}){   // lento(x,sentido): hasta cuántos m/s van ahí (con ?trancon, junto al choque)
  const tx=pintar(basico?.5:1).map((c,i)=>{ const t=new THREE.CanvasTexture(c); if(i!==1) t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=basico?4:aniso; return t; });
  const mat=new THREE.MeshStandardMaterial({map:tx[0],roughnessMap:tx[1],metalnessMap:tx[1],roughness:1,metalness:1,emissiveMap:tx[2],emissive:'#ffffff',emissiveIntensity:0}); noche.push([mat,1.5]);
  // el color de cada carro solo tiñe la lata, no vidrios ni luces; a los que van por la calle se les suma 2 al color para saber que llevan luces
  mat.onBeforeCompile=s=>{ s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','float enCalle=step(1.5,vColor.r); diffuseColor.rgb*=mix(vec3(1.),vColor.rgb-2.*enCalle,texture2D(roughnessMap,vRoughnessMapUv).r);')
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=enCalle;'); };
  const lista=todos.filter(c=>!c.via), tipoDe=(c,i)=>{ const azar=(Math.imul(i+7,2654435761)>>>0)/4294967296; return c.taxi?'taxi':azar<.30?'sedan':azar<.60?'compacto':azar<.86?'camioneta':'pickup'; };
  const clases=[...NOMBRES,'taxi'], hechas={}, malla=(k,f)=>hechas[k+f]??=forma(k==='taxi'?'compacto':k,f,k==='taxi');
  const col=new THREE.Color(), M4=new THREE.Matrix4(), nada=new THREE.Matrix4().makeScale(0,0,0), eje=new THREE.Vector3(0,1,0), Q=new THREE.Quaternion(), uno=new THREE.Vector3(1,1,1), grupos={};
  const carros=lista.map((c,i)=>{ const tipo=tipoDe(c,i); col.set(c.color); if(c.marcha) col.addScalar(2);
    const o={ x:c.x, z:c.z, tipo, color:col.clone(), m:M4.compose(new THREE.Vector3(c.x,c.y||0,c.z),Q.setFromAxisAngle(eje,c.a),uno).clone(), cerca:false }, zona=c.z>90?(c.x<60?'a':'b'):c.x<-60?'c':'d'; (grupos[tipo+zona]??=[]).push(o); return o; });
  const g=new THREE.Group(); g.name='carros'; world.add(g);
  for(const l of Object.values(grupos)){ const im=new THREE.InstancedMesh(malla(l[0].tipo,0),mat,l.length); im.castShadow=im.receiveShadow=true; l.forEach((o,j)=>{ o.im=im; o.j=j; im.setMatrixAt(j,o.m); im.setColorAt(j,o.color); }); im.computeBoundingSphere(); g.add(im); }
  /* sombra de contacto: una mancha suave bajo cada carro, para que se sienta apoyado */
  const mc=document.createElement('canvas'); mc.width=128; mc.height=64; { const q=mc.getContext('2d'); q.filter='blur(6px)'; q.fillStyle='#000'; q.fillRect(15,14,98,36); }
  const plano=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2), matS=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(mc),transparent:true,opacity:.78,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}), suelo=new THREE.InstancedMesh(plano,matS,carros.length), M5=new THREE.Matrix4();
  const mancha=(m,t)=>{ const C=TIPOS[t]||TIPOS.compacto; return M5.copy(m).multiply(M4.makeScale(C.L*1.22,1,C.W*1.42).setPosition(0,.045,0)); };
  carros.forEach((o,i)=>suelo.setMatrixAt(i,mancha(o.m,o.tipo))); suelo.raycast=()=>{}; suelo.frustumCulled=false; g.add(suelo);
  /* de cerca: los que entran al radio salen de la malla lejana y pasan a la detallada. Se revisa solo cuando la cámara se ha movido */
  const TOPE=basico?8:16, radio=basico?26:liviano?42:62, det={}, p=new THREE.Vector3(1e9,0,0);
  for(const k of clases){ if(!carros.some(o=>o.tipo===k)) continue; const im=new THREE.InstancedMesh(malla(k,basico||liviano?1:2),mat,TOPE); im.setColorAt(0,col.set('#fff')); im.count=0; im.visible=false; im.frustumCulled=false; im.castShadow=im.receiveShadow=true; g.add(im); det[k]=im; }
  const cerca=cam=>{ if(p.distanceToSquared(cam.position)<4) return; p.copy(cam.position); const y2=p.y*p.y; const n={};
    const orden=carros.map(o=>[(o.x-p.x)**2+(o.z-p.z)**2+y2,o]).filter(e=>e[0]<radio*radio).sort((a,b)=>a[0]-b[0]), van=new Set();
    for(const [,o] of orden){ const k=n[o.tipo]??=0; if(k>=TOPE) continue; det[o.tipo].setMatrixAt(k,o.m); det[o.tipo].setColorAt(k,o.color); n[o.tipo]++; van.add(o); }
    for(const o of carros){ const v=van.has(o); if(v!==o.cerca){ o.cerca=v; o.im.setMatrixAt(o.j,v?nada:o.m); o.im.instanceMatrix.needsUpdate=true; } }
    for(const k in det){ const d=det[k]; d.count=n[k]||0; d.visible=d.count>0; d.instanceMatrix.needsUpdate=true; d.instanceColor.needsUpdate=true; } };

  /* los que circulan: cada carril tiene su velocidad y sus carros guardan distancia, así que nunca se alcanzan. Entran y salen lejos, entre la bruma.
     La sombra del estadio es fija, por eso no la proyectan: llevan solo la mancha. En cada cuadro se dibujan únicamente los que caben en la vista */
  const van=[], telas=[suelo]; let anda=()=>{};
  if(trafico&&enAv){
    const F=trafico, fuente=todos.filter(c=>c.via), vias={}, cada=basico?F.cada*1.35:F.cada;
    for(const d of [...new Set(fuente.map(c=>c.via))]){ let P=[]; for(let x=F.de;x<=F.a;x+=4){ const [px,pz]=enAv(x,d); P.push([px,pz]); }
      for(let v=0;v<3;v++) P=P.map((q,i)=>{ const A=P[Math.max(0,i-1)], B=P[Math.min(P.length-1,i+1)]; return i&&i<P.length-1?[(A[0]+2*q[0]+B[0])/4,(A[1]+2*q[1]+B[1])/4]:q; });   // sin quiebres
      if(d<0) P.reverse(); const S=[0]; for(let i=1;i<P.length;i++) S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
      const largo=S.at(-1), n=Math.floor(largo/cada), l=fuente.filter(c=>c.via===d), vel=F.velocidad[Math.abs(d)<10?0:1]; const via=vias[d]={P,S,largo,paso:largo/(P.length-1),d,fila:[]}; if(semaforo){ const k=(semaforo.linea[Math.sign(d)]-F.de)/4, j=d<0?P.length-1-k:k, i=Math.floor(j); via.linea=S[i]+(S[i+1]-S[i])*(j-i); }
      for(let k=0;k<n;k++){ const c=l[k%l.length], i=van.length, h=(Math.imul(i+31,1597334677)>>>0)/4294967296; col.set(c.color).addScalar(2);
        van.push({ via:vias[d], d, vel, s0:(k+.5+(h-.5)*.5)*largo/n, fase:h*40, tipo:tipoDe(c,i+(k>=l.length?500:0)), color:col.clone(), m:new THREE.Matrix4(), s:0, v:vel, u:0 }); const o=van.at(-1); o.s=(o.s0+largo)%largo; o.media=(TIPOS[o.tipo]||TIPOS.compacto).L/2; o.turno=vias[d].fila.push(o); } }
    const tope={}; for(const o of van) tope[o.tipo]=(tope[o.tipo]||0)+1;
    const hacer=(k,f)=>{ const im=new THREE.InstancedMesh(malla(k,f),mat,tope[k]); im.setColorAt(0,col); im.count=0; im.visible=false; im.frustumCulled=false; im.receiveShadow=true; im.raycast=()=>{}; g.add(im); return im; };
    const mov={}; for(const k in tope) mov[k]=[hacer(k,0),hacer(k,basico||liviano?1:2)];
    const piso=new THREE.InstancedMesh(plano,matS,van.length); piso.frustumCulled=false; piso.raycast=()=>{}; g.add(piso); telas.push(piso);
    const fr=new THREE.Frustum(), bola=new THREE.Sphere(new THREE.Vector3(),6), pos=new THREE.Vector3(), tam=new THREE.Vector3(); let t=0;
    // cada uno sigue al de adelante, frena con el semáforo y con la moto que se le atraviese
    const maneja=(o,dt,motos)=>{ const f=o.via.fila, a=f[o.turno%f.length], sg=Math.sign(o.d), w=Math.min(o.vel*(1+.04*Math.sin(t*.25+o.fase)),lento?lento(o.u,sg):1e9); let g=1e9, va=0; const mira=(d,v)=>{ if(d<g){ g=d; va=v; } };
      if(a!==o) mira(((a.s-o.s+o.via.largo)%o.via.largo)-a.media-o.media,a.v); if(semaforo&&o.via.linea-o.s<120&&o.via.linea>o.s){ const x=semaforo.falta(o,o.u,sg,o.v,o.media+5.2); if(x<120) mira(x+2.2,0); }
      for(const p of motos) if(p.s===sg&&Math.abs(p.d-o.d)<1.38){ const x=(p.x-o.u)*sg; if(x>1&&x<60) mira(x-o.media-1.05,p.v); }
      const s=2.2+Math.max(0,o.v*1.05+o.v*(o.v-va)/4.2); let ac=1.8*(1-(o.v/w)**4-(s/Math.max(.3,g))**2); ac=Math.max(-7,ac); o.v=Math.max(0,o.v+ac*dt); if(g<.8) o.v=Math.min(o.v,va); return o.v*dt; };
    anda=(dt,cam,motos=[])=>{ t+=dt; cam.updateMatrixWorld(); fr.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)); for(const k in mov) mov[k][0].count=mov[k][1].count=0; piso.count=0;
      for(const o of van) o.av=maneja(o,dt,motos);
      for(const o of van){ const {P,S,largo,paso}=o.via, s=o.s=(o.s+o.av)%largo;
        let i=Math.min(P.length-2,Math.floor(s/paso)); while(i>0&&S[i]>s) i--; while(i<P.length-2&&S[i+1]<=s) i++;
        const f=(s-S[i])/(S[i+1]-S[i]); o.u=F.de+(o.d<0?P.length-1-i-f:i+f)*4; const A=P[i], B=P[i+1], Z=P[Math.max(0,i-1)], W=P[Math.min(P.length-1,i+2)], e=Math.max(.01,Math.min(1,s/15,(largo-s)/15));
        pos.set(A[0]+(B[0]-A[0])*f,0,A[1]+(B[1]-A[1])*f); const ux=(B[0]-Z[0])*(1-f)+(W[0]-A[0])*f, uz=(B[1]-Z[1])*(1-f)+(W[1]-A[1])*f; o.m.compose(pos,Q.setFromAxisAngle(eje,Math.atan2(-uz,ux)),tam.set(e,e,e));
        bola.center.copy(pos); if(!fr.intersectsSphere(bola)) continue;
        const im=mov[o.tipo][pos.distanceToSquared(cam.position)<radio*radio?1:0], j=im.count++; im.setMatrixAt(j,o.m); im.setColorAt(j,o.color); piso.setMatrixAt(piso.count++,mancha(o.m,o.tipo)); }
      for(const k in mov) for(const im of mov[k]){ im.visible=im.count>0; if(im.visible) im.instanceMatrix.needsUpdate=im.instanceColor.needsUpdate=true; } piso.visible=piso.count>0; piso.instanceMatrix.needsUpdate=true; };
  }
  return { grupo:g, anima:(dt,cam,motos)=>{ cerca(cam); anda(dt,cam,motos); }, lista:carros, van, telas };
}
