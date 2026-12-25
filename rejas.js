// Las dos rejas del estadio, según capturas de Street View (agosto de 2025):
//  - baja: muro gris, columnas y paneles amarillos, del acceso norte a toda la occidental;
//  - curva: tubos ondulados verdes y amarillos en el andén, del acceso norte y de la avenida hasta pasar la plaza de toros.
// El recorrido está en plano/medidas.json ("rejas"), en puntos [x,z]. De cerca se dibuja tubo por tubo; de lejos, una cinta con textura.
import * as THREE from 'three';

const PATRON=[0,1,0,0,1,0,0,1,0,0,0,1];   // 0 verde, 1 amarillo
const VERDE='#3b9130', AMAR='#dcd021', ORO='#e0a31c';

export function crearRejas({world, MED, MT, pon, caja, std, enAv, basico=false, liviano=false}){
  const R=MED.rejas; if(!R) return null;
  const mMuro=std({color:'#8b8375'}), mVerde=std({color:'#2f7f2c',roughness:.55}), mOro=std({color:ORO,roughness:.6}), mTubo=std({color:'#ffffff',roughness:.45}), telas=[];
  const cerca=liviano?35:95, TROZO=40;

  /* ---- recorridos: puntos fijos o una paralela a la avenida ---- */
  const puntos=t=>{ if(!t.avenida) return t; const p=[], n=Math.max(1,Math.round((t.a-t.de)/10)); for(let i=0;i<=n;i++){ const [x,z]=enAv(t.de+(t.a-t.de)*i/n,t.avenida); p.push([x,z]); } return p; };
  const camino=p=>{ const L=[0]; for(let i=1;i<p.length;i++) L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
    return { largo:L[L.length-1], cortes:L, en:s=>{ let i=1; while(i<p.length-1&&L[i]<s) i++; const l=L[i]-L[i-1], t=(s-L[i-1])/l, dx=(p[i][0]-p[i-1][0])/l, dz=(p[i][1]-p[i-1][1])/l; return {x:p[i-1][0]+(p[i][0]-p[i-1][0])*t, z:p[i-1][1]+(p[i][1]-p[i-1][1])*t, dx, dz}; } }; };
  const barra=(m,a,b,w,h,y)=>pon(m,caja(w,h,Math.hypot(b.x-a.x,b.z-a.z)+w*.5,(a.x+b.x)/2,y,(a.z+b.z)/2,Math.atan2(b.x-a.x,b.z-a.z)),4);
  const porTramos=(c,f)=>{ for(let i=1;i<c.cortes.length;i++) f(c.en(c.cortes[i-1]+1e-4),c.en(c.cortes[i]-1e-4)); };

  /* ---- textura de las cintas ---- */
  const franja=(colores,lleno)=>{ const n=colores.length, W=n*32, c=document.createElement('canvas'); c.width=W; c.height=8; const g=c.getContext('2d'), d=g.createImageData(W,8);
    colores.forEach((h,k)=>{ const q=parseInt(h.slice(1),16); for(let i=0;i<32;i++) for(let y=0;y<8;y++){ const o=(y*W+k*32+i)*4, u=Math.abs(i-15.5)/16, s=1-.35*Math.min(1,u/lleno); d.data[o]=(q>>16)*s; d.data[o+1]=(q>>8&255)*s; d.data[o+2]=(q&255)*s; d.data[o+3]=u<lleno?255:0; } });
    g.putImageData(d,0,0); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=THREE.RepeatWrapping; t.anisotropy=8;
    const m=std({map:t,transparent:true,depthWrite:false,side:THREE.DoubleSide,roughness:.6}); if(!basico) m.color.setScalar(1.35); telas.push(m); return m; };   // de lejos el piso se cuela entre los tubos: más vivos para que no se vean cafés
  const lon=PATRON.length;
  const mCinta=franja(PATRON.map(k=>k?AMAR:VERDE),basico?.4:.56), mPanel=franja(Array(8).fill(ORO),.3);

  /* ---- barrotes: cerca, uno por uno; lejos, cinta ---- */
  const barrotes=(c,{paso,geo,perfil,mCerca,mLejos,porTex,color})=>{
    const n=Math.max(1,Math.ceil(c.largo/TROZO));
    for(let k=0;k<n;k++){ const s0=c.largo*k/n, s1=c.largo*(k+1)/n, o=c.en((s0+s1)/2), lod=new THREE.LOD(); lod.position.set(o.x,0,o.z);
      // cinta
      const S=[s0,...c.cortes.filter(s=>s>s0+.01&&s<s1-.01),s1], pos=[], uv=[], idx=[], P=perfil.length;
      S.forEach((s,i)=>{ const q=c.en(s); perfil.forEach(([d,y])=>{ pos.push(q.x-q.dz*d-o.x,y,q.z+q.dx*d-o.z); uv.push(s/paso/porTex,.5); }); if(i) for(let j=0;j<P-1;j++){ const a=(i-1)*P+j, b=i*P+j; idx.push(a,b,b+1,a,b+1,a+1); } });
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals();
      const cinta=new THREE.Mesh(g,mLejos); cinta.receiveShadow=true;
      if(!basico){ const i0=Math.ceil(s0/paso-.5), i1=Math.ceil(s1/paso-.5), im=new THREE.InstancedMesh(geo,mCerca,Math.max(1,i1-i0)), M=new THREE.Matrix4(), col=new THREE.Color();
        for(let i=i0;i<i1;i++){ const q=c.en((i+.5)*paso); M.makeRotationY(Math.atan2(-q.dz,q.dx)).setPosition(q.x-o.x,0,q.z-o.z); im.setMatrixAt(i-i0,M); if(color) im.setColorAt(i-i0,col.set(color(i))); }
        im.receiveShadow=true; lod.addLevel(im,0); lod.addLevel(cinta,cerca,.05); }
      else lod.addLevel(cinta,0);
      grupo.add(lod); } };
  const grupo=new THREE.Group(); grupo.name='rejas'; world.add(grupo);

  /* ---- reja curva ---- */
  { const H=R.curva.alto, b=.22, onda=y=>.17*Math.sin((y-b)/(H-b)*TAU2), N=liviano?6:10;
    const perfil=Array.from({length:9},(_,i)=>{ const y=b+(H-b)*i/8; return [onda(y),y]; });
    const cur=new THREE.CatmullRomCurve3(Array.from({length:N+1},(_,i)=>{ const y=b+(H-b)*i/N; return new THREE.Vector3(0,y,onda(y)); })), tubo=new THREE.TubeGeometry(cur,N,.032,liviano?3:5,false);
    for(const t of R.curva.tramos){ const c=camino(puntos(t));
      porTramos(c,(p,q)=>{ barra(MT.concreto,p,q,.34,b,b/2); barra(mVerde,p,q,.05,.07,H*.93); barra(mVerde,p,q,.05,.06,b+.12); });
      barrotes(c,{paso:R.curva.paso,geo:tubo,perfil,mCerca:mTubo,mLejos:mCinta,porTex:lon,color:i=>PATRON[((i%lon)+lon)%lon]?AMAR:VERDE}); } }

  /* ---- reja baja ---- */
  { const {muro:hm,alto:H,columnas:sep}=R.baja, y0=hm+.1, y1=H-.12, geo=new THREE.BoxGeometry(.035,y1-y0,.035).translate(0,(y0+y1)/2,0);
    for(const t of R.baja.tramos){ const c=camino(puntos(t));
      porTramos(c,(p,q)=>{ barra(mMuro,p,q,.18,hm,hm/2); barra(mOro,p,q,.05,.05,y0); barra(mOro,p,q,.05,.05,y1); });
      const n=Math.max(1,Math.round(c.largo/sep)); for(let i=0;i<=n;i++){ const q=c.en(Math.min(c.largo-.01,Math.max(.01,c.largo*i/n))); pon(mMuro,caja(.32,H,.32,q.x,H/2,q.z,Math.atan2(q.dx,q.dz)),4); }
      barrotes(c,{paso:R.baja.paso,geo,perfil:[[0,y0],[0,y1]],mCerca:mOro,mLejos:mPanel,porTex:8}); } }

  /* ---- portones de dos hojas ---- */
  for(const p of R.portones){ const de=p.avenida?enAv(p.de,p.avenida):p.de, a=p.avenida?enAv(p.a,p.avenida):p.a, c=camino([[de[0],de[1]],[a[0],a[1]]]), m=p.tipo==='curva'?mVerde:mOro, H=p.tipo==='curva'?R.curva.alto:R.baja.alto-.1, L=c.largo;
    for(const s of [.06,L/2-.05,L/2+.05,L-.06]){ const q=c.en(s); pon(m,caja(.09,H-.1,.09,q.x,H/2+.05,q.z)); }
    for(const y of [.18,H*.5,H-.05]) barra(m,c.en(.06),c.en(L-.06),.05,.07,y);
    const k=Math.round(L/(basico?.4:.17)); for(let i=1;i<k;i++){ const q=c.en(L*i/k); pon(m,caja(.03,H-.25,.03,q.x,H/2+.05,q.z)); } }

  /* ---- bolardos del acceso norte y bordillos amarillos de la calle ---- */
  for(const [x,z] of R.bolardos) pon(MT.oscuro,new THREE.CylinderGeometry(.13,.14,.95,basico?6:10).translate(x,.47,z));
  for(const p of R.bordillos) porTramos(camino(p),(a,b)=>barra(mOro,a,b,.3,.18,.09));

  return { grupo, telas };
}
const TAU2=Math.PI*2;
