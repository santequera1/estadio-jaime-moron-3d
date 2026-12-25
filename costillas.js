// Fachada de la occidental: muro en pliegues, costillas de concreto que suben hasta la viga café y entradas con marquesina.
// Según fotos-jaime-moron/vista-aerea2.jpg y una captura de Street View. Medidas en plano/medidas.json ("occidental_fachada").
// Va por fuera del muro de la grada (radio R): no toca graderías, sillas ni techo.
import * as THREE from 'three';

export function crearCostillas({MED, MT, pon, std, sweep, F, a0, a1, R, yD, pt, quad, deTriangulos, basico=false}){
  const D=MED.occidental_fachada, N=D.pliegues, [v1,v2]=D.viga, codo=D.codo, G=Math.PI/180;
  const mPanel=std({color:'#aca28e'}), mCost=std({color:'#bdb39d'}), mViga=std({color:'#8c7e67'}), mFondo=std({color:'#625b4f',side:THREE.DoubleSide}), mPuerta=std({color:'#e39a16',roughness:.6});
  // punto a un ángulo, un radio (medido desde R) y una altura; t corre el punto de lado, en metros
  const P=(a,r,y,t=0)=>{ const [z,x]=pt(a,R+r); return [x-Math.sin(a*G)*t,y,z+Math.cos(a*G)*t]; };
  // triángulos orientados hacia dir: si quedan al revés, la sombra sale rayada
  const hacia=(t,dir)=>{ for(let i=0;i<t.length;i+=9){ const [ax,ay,az,bx,by,bz,cx,cy,cz]=t.slice(i,i+9), ux=bx-ax,uy=by-ay,uz=bz-az,vx=cx-ax,vy=cy-ay,vz=cz-az;
    if((uy*vz-uz*vy)*dir[0]+(uz*vx-ux*vz)*dir[1]+(ux*vy-uy*vx)*dir[2]<0) for(let k=0;k<3;k++){ const q=t[i+3+k]; t[i+3+k]=t[i+6+k]; t[i+6+k]=q; } } return t; };
  const afuera=(a,r=1,y=0,t=0)=>{ const o=P(a,0,0), p=P(a,r,y,t); return [p[0]-o[0],p[1]-o[1],p[2]-o[2]]; };
  const ang=i=>a0+(a1-a0)*i/N, u=Array.from({length:61},(_,i)=>a0+(a1-a0)*i/60);
  const puerta=new Set(D.puertas.flatMap(p=>p.vanos)), paneles=[], hojas=[];

  /* ---- costillas: placa radial que se inclina hacia afuera, dobla en el codo y llega a la viga ---- */
  const perfil=[[.05,yD],[1.6,yD],[2.4,codo],[3.05,v1],[2.2,v1],[.05,codo+.35]], tri=THREE.ShapeUtils.triangulateShape(perfil.map(q=>new THREE.Vector2(...q)),[]), g=.17, pos=[];
  for(let i=0;i<=N;i++){ const a=ang(i);
    for(const [p,q,r] of tri) for(const s of [1,-1]) pos.push(...hacia([p,q,r].flatMap(k=>P(a,...perfil[k],s*g)),afuera(a,0,0,s)));
    perfil.forEach((p,k)=>{ const q=perfil[(k+1)%perfil.length]; pos.push(...hacia(quad(P(a,...p,g),P(a,...p,-g),P(a,...q,-g),P(a,...q,g)),afuera(a,q[1]-p[1],p[0]-q[0]))); }); }
  pon(mCost,deTriangulos(pos),5);

  /* ---- muro en pliegues; en las entradas, un vano recto con puertas ---- */
  for(let i=0;i<N;i++){ const a=ang(i), b=ang(i+1), m=(a+b)/2, yi=codo-.55;
    if(!puerta.has(i)){ const ri=.2+.8*(yi-yD)/(codo-yD);   // el fondo se inclina igual que el borde: así cada paño queda plano
      for(const c of [a,b]) paneles.push(...hacia(quad(P(c,1.5,yD),P(m,.2,yD),P(m,ri,yi),P(c,2.3,codo)),afuera(m))); continue; }
    paneles.push(...hacia(quad(P(a,.9,yD+2.5),P(b,.9,yD+2.5),P(b,.9,codo),P(a,.9,codo)),afuera(m)));
    for(let k=0;k<4;k++){ const p=a+(b-a)*(.08+k*.21), q=p+(b-a)*.19; if(k===2) continue; hojas.push(...hacia(quad(P(p,.95,yD),P(q,.95,yD),P(q,.95,yD+2.4),P(p,.95,yD+2.4)),afuera(m))); } }
  pon(mPanel,deTriangulos(paneles),5); pon(mPuerta,deTriangulos(hojas));
  pon(mFondo,sweep(F,u,[[R+.04,yD],[R+.04,codo+.3]]));

  /* ---- parte de abajo de la gradería, escalonada, y viga de borde ---- */
  const n=basico?1:6, esc=[]; for(let k=0;k<n;k++){ const r0=.04+2.2*k/n, r1=.04+2.2*(k+1)/n, y0=codo+.38+(v1-codo-.35)*k/n, y=codo+.38+(v1-codo-.35)*(k+1)/n; if(basico) esc.push([R+r0,y0],[R+r1,y]); else esc.push([R+r0,y0],[R+r0,y],[R+r1,y]); }
  pon(mFondo,sweep(F,u,esc));
  pon(mViga,sweep(F,u,[[R,v2],[R+3.25,v2],[R+3.25,v1],[R+2.1,v1]]),6);
  for(const [a,s] of [[a0,-1],[a1,1]]) pon(mViga,deTriangulos(hacia(quad(P(a,0,v1),P(a,3.25,v1),P(a,3.25,v2),P(a,0,v2)),afuera(a,0,0,s))));

  /* ---- marquesinas ---- */
  for(const p of D.puertas){ if(!p.marquesina) continue; const a=ang(Math.min(...p.vanos))-.35, b=ang(Math.max(...p.vanos)+1)+.35, y=yD+2.75, h=.28, c=[]; const q=[[a,.9],[b,.9],[b,4.6],[a,4.6]];
    const me=(a+b)/2, lados=[[-1,0],[0,1],[1,0],[0,-1]]; c.push(...hacia(quad(...q.map(([w,r])=>P(w,r,y))),[0,-1,0]),...hacia(quad(...q.map(([w,r])=>P(w,r,y+h))),[0,1,0])); q.forEach((s,k)=>{ const t=q[(k+1)%4]; c.push(...hacia(quad(P(s[0],s[1],y),P(t[0],t[1],y),P(t[0],t[1],y+h),P(s[0],s[1],y+h)),afuera(me,lados[k][0],0,lados[k][1]))); });
    pon(mCost,deTriangulos(c),5); }
}
