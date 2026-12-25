// Acceso norte: portones amarillos y el edificio de dos pisos que tiene al lado, según capturas de Street View (agosto de 2025).
// Medidas en plano/medidas.json ("acceso_norte"). Se agrega a las piezas fijas de entorno.js, así que no cuesta mallas aparte.
export function crearAccesoNorte({MED, MT, pon, caja, prisma, std, zN, basico=false}){
  const A=MED.acceso_norte; if(!A) return;
  const mPorton=std({color:'#eda90b',roughness:.5}), mMarco=std({color:'#b67d0a',roughness:.6}), mPersiana=std({color:'#c78a22',roughness:.65}), mFondo=std({color:'#2a241b'});

  /* ---- portón: dos hojas de lámina con marco ---- */
  { const {ancho:W,alto:H}=A.porton, w=W/2-.04;
    for(const k of [-1,1]){ const x=k*W/4; pon(mPorton,caja(w,H,.08,x,H/2+.06,zN));
      for(const z of [zN-.07,zN+.07]){ for(const y of [.14,H*.5,H]) pon(mMarco,caja(w,.09,.06,x,y,z)); for(const u of [-w/2+.045,0,w/2-.045]) pon(mMarco,caja(.09,H,.06,x+u,H/2+.06,z)); }
      pon(MT.oscuro,caja(.05,.5,.08,k*.28,1.25,zN-.14)); }
    for(const k of [-1,1]) pon(MT.tope,caja(.45,6.6,.8,k*(W/2+.2),3.3,zN)); }

  /* ---- edificio: base de bloque, rejilla, viga, persiana y remate ---- */
  const E=A.edificio, P=E.poligono, [y1,y2,y3,y4]=E.niveles, H=E.alto;
  prisma(P.map(([x,z])=>[z,x]),0,H,MT.bloque,MT.losa,4);
  const cx=P.reduce((s,p)=>s+p[0],0)/P.length, cz=P.reduce((s,p)=>s+p[1],0)/P.length;
  for(const f of E.fachadas){ const [a,b]=[P[f.de],P[f.a]], L=Math.hypot(b[0]-a[0],b[1]-a[1]), dx=(b[0]-a[0])/L, dz=(b[1]-a[1])/L, ry=Math.atan2(dx,dz);
    let nx=dz, nz=-dx; if(nx*((a[0]+b[0])/2-cx)+nz*((a[1]+b[1])/2-cz)<0){ nx=-nx; nz=-nz; }
    // s: a lo largo; y: centro; l: largo; h: alto; g: grueso; o: cuánto sale del muro
    const pieza=(m,s,y,l,h,g,o,esc)=>pon(m,caja(g,h,l,a[0]+dx*s+nx*o,y,a[1]+dz*s+nz*o,ry),esc);
    pieza(MT.tope,L/2,(y4+H+.1)/2,L+.3,H+.1-y4,.36,.1); pieza(MT.tope,L/2,(y2+y3)/2,L+.2,y3-y2,.28,.08); pieza(MT.tope,L/2,y1-.05,L+.1,.12,.24,.08);
    const n=f.vanos.length, V=L/n; for(let i=0;i<=n;i++) pieza(MT.tope,V*i,H/2,.5,H,.55,.12);
    f.vanos.forEach((t,i)=>{ const s=V*(i+.5), l=V-.55;
      if(t==='bloque'){ pieza(mFondo,s,y4-.25,l,.42,.08,.03); return; }
      pieza(mFondo,s,(y1+y2)/2,l,y2-y1,.08,.02);
      const nh=basico?4:7; for(let k=0;k<nh;k++) pieza(mPersiana,s,y1+(y2-y1)*(k+.5)/nh,l,.05,.05,.11);
      const nv=t==='rejilla'?(basico?6:Math.round(l/.28)):3; for(let k=0;k<=nv;k++) pieza(mPersiana,s-l/2+l*k/nv,(y1+y2)/2,.06,y2-y1,.06,.13);
      if(t==='rejilla') return;
      pieza(mFondo,s,(y3+y4)/2,l,y4-y3,.08,.02);
      const np=basico?8:15, hp=(y4-y3)/np; for(let k=0;k<np;k++) pieza(mPersiana,s,y3+hp*(k+.5),l,hp*.68,.07,.1); }); }
  // reflectores sobre el remate
  for(const [x,z] of E.reflectores){ pon(MT.oscuro,caja(.12,.7,.12,x,H+.35,z)); pon(MT.oscuro,caja(.9,.8,.3,x,H+.95,z)); }
}
