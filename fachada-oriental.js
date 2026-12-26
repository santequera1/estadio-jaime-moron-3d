// Espalda de la oriental alta, mirando a la plaza de toros: una franja de locales bajos de techo plano gris, techos azules en los extremos
// y dos entradas con marquesina, como las de la occidental (la del medio con escalinata).
// Según una foto aérea oblicua y una cenital; no hay fotos de frente. Medidas en plano/medidas.json ("oriental_alta.espalda").
export function crearFachadaOriental({MED, MT, pon, caja, std, baranda}){
  const O=MED.oriental_alta, E=O.espalda, xa=O.x_atras, f=E.fondo, xf=xa+f, [z0,z1]=E.z, H=O.altura_atras, alto=Math.max(...E.altos);
  const azul=std({color:'#3d6fa6',roughness:.5,metalness:.25});

  /* ---- pilastras en la espalda de la gradería ---- */
  const nc=Math.round((O.z[1]-O.z[0])/E.columnas);
  for(let i=0;i<=nc;i++){ const z=O.z[0]+.45+(O.z[1]-O.z[0]-.9)*i/nc; pon(MT.concreto,caja(.4,H,.8,xa+.2,H/2,z),5); }

  /* ---- locales entre las entradas: módulos de alturas distintas, los de los extremos con techo azul ---- */
  const vanos=E.entradas.map(e=>[e.z-e.ancho/2,e.z+e.ancho/2]).sort((a,b)=>a[0]-b[0]), tramos=[];
  { let z=z0; for(const [a,b] of vanos){ tramos.push([z,a]); z=b; } tramos.push([z,z1]); }
  let k=0;
  for(const [a,b] of tramos){ const n=Math.max(1,Math.round((b-a)/E.modulo)), w=(b-a)/n;
    for(let i=0;i<n;i++,k++){ const zc=a+w*(i+.5), h=E.altos[k%E.altos.length], extremo=Math.min(zc-z0,z1-zc)<E.azules;
      pon(MT.claro,caja(f,h,w,xa+f/2,h/2,zc),5);
      pon(MT.oscuro,caja(.04,.35,w,xf+.02,.175,zc));                                           // zócalo
      pon(MT.metal,caja(.06,2.5,Math.min(3.2,w-1.6),xf+.03,1.25,zc-(w>5?.6:0)));                 // cortina metálica
      if(w>5) pon(MT.negro,caja(.05,2.1,.9,xf+.03,1.05,zc+w/2-1.1));                              // puerta
      if(extremo) pon(azul,caja(f+.7,.12,w+.3,xa+f/2+.2,h+.18,zc,0,0,-.07));                    // lámina azul con caída hacia la plaza
      else { pon(MT.losa,caja(f+.45,.24,w+.04,xa+(f+.45)/2,h+.12,zc),4); pon(MT.blanco,caja(.08,.3,w+.04,xf+.45,h+.1,zc)); } } }

  /* ---- entradas: portal que sobresale, puertas anaranjadas, marquesina blanca y, si hace falta, escalinata ---- */
  for(const e of E.entradas){ const y0=e.escalones*.17, W=e.ancho-1.2, za=e.z-e.ancho/2, zb=e.z+e.ancho/2, top=alto+.6, dintel=y0+2.7;
    for(const s of [za+.3,zb-.3]) pon(MT.claro,caja(f+.3,top,.6,xa+(f+.3)/2,top/2,s),5);
    pon(MT.claro,caja(f+.3,top-dintel,e.ancho,xa+(f+.3)/2,(top+dintel)/2,e.z),5); pon(MT.tope,caja(f+.5,.3,e.ancho+.2,xa+(f+.5)/2,top+.15,e.z),5);
    pon(MT.negro,caja(.1,dintel-y0,W,xf-.65,(dintel+y0)/2,e.z));
    for(let q=0;q<4;q++){ if(q===2) continue; pon(MT.amarillo,caja(.06,2.4,W*.19,xf-.56,y0+1.2,e.z-W/2+W*(.08+q*.21+.095))); }   // una hoja abierta, como en la occidental
    // marquesina en voladizo
    pon(MT.blanco,caja(e.marquesina+.5,.28,e.ancho+.7,xf+.3+(e.marquesina-.5)/2,dintel+.19,e.z),5);
    if(!e.escalones) continue;
    pon(MT.concreto,caja(1.9,y0,W,xf-.15,y0/2,e.z),5);                                           // descanso frente a las puertas
    for(let j=1;j<e.escalones;j++){ const t=y0-j*.17; pon(MT.concreto,caja(.32,t,e.ancho,xf+.8+(j-.5)*.32,t/2,e.z),5); }
    const xb=xf+.8+(e.escalones-1)*.32;
    for(const s of [za+.35,zb-.35]) baranda([[xf+.6,y0,s],[xb,.17,s]],.95); }
}
