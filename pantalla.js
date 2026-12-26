// La pantalla de la tarima (tarima.js): reproduce un video del equipo de quien visita o de un enlace.
// - Archivos y enlaces directos (.mp4, .webm): el video se pinta dentro de la escena.
// - YouTube, Vimeo, Google Drive y las transmisiones de Kick y Twitch no dejan pintar su video en la escena: su reproductor se pone encima, deformado para calzar con la pantalla.
// El archivo elegido no se sube a ningún lado: se abre solo en ese navegador. Los videos fijos de la página se anotan en videos/lista.json.
import * as THREE from 'three';

// de un enlace a lo que hay que mostrar; null si no se reconoce
export function leerEnlace(txt){
  let u; txt=txt.trim(); try{ u=new URL(/^[a-z][a-z\d+.-]*:/i.test(txt)?txt:'https://'+txt); }catch(e){ return null; }
  if(!/^https?:$/.test(u.protocol)) return null;
  const h=u.hostname.replace(/^(www|m|music)\./,''), p=u.pathname.split('/').filter(Boolean);
  if(h==='youtu.be'||h==='youtube.com'||h==='youtube-nocookie.com'){
    const id=h==='youtu.be'?p[0]:u.searchParams.get('v')||(['shorts','embed','live','v'].includes(p[0])?p[1]:null), lista=u.searchParams.get('list'), t=u.searchParams.get('t')||u.searchParams.get('start')||'';
    const ok=id&&/^[\w-]{11}$/.test(id), m=/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(t), ini=m?(+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0):0;
    if(!ok&&!(lista&&/^[\w-]+$/.test(lista))) return null;
    const q=new URLSearchParams({autoplay:1,playsinline:1,rel:0,enablejsapi:1}); if(ini) q.set('start',ini); if(lista&&/^[\w-]+$/.test(lista)) q.set('list',lista);
    return {tipo:'marco',sitio:'youtube',src:`https://www.youtube-nocookie.com/embed/${ok?id:'videoseries'}?${q}`};
  }
  if(h==='vimeo.com'||h==='player.vimeo.com'){ const id=p.find(x=>/^\d+$/.test(x)); if(!id) return null; const clave=u.searchParams.get('h')||(p[p.indexOf(id)+1]||''); return {tipo:'marco',sitio:'vimeo',src:`https://player.vimeo.com/video/${id}?autoplay=1&playsinline=1${/^[\da-f]+$/i.test(clave)?'&h='+clave:''}`}; }
  if(h==='drive.google.com'){ const id=p[0]==='file'?p[2]:u.searchParams.get('id'); return id&&/^[\w-]+$/.test(id)?{tipo:'marco',sitio:'drive',src:`https://drive.google.com/file/d/${id}/preview`}:null; }
  // transmisiones en vivo: Kick solo deja insertar el canal (no sus videos guardados); Twitch pide el dominio de la página en "parent"
  if(h==='kick.com'||h==='player.kick.com'){ const c=p[0]; return c&&p.length===1&&!u.searchParams.has('clip')&&/^[\w-]+$/.test(c)&&!['categories','category','browse','following','search','video','videos','clips','dashboard'].includes(c.toLowerCase())?{tipo:'marco',sitio:'kick',src:`https://player.kick.com/${c}?autoplay=true`}:null; }
  if(h==='twitch.tv'||h==='player.twitch.tv'){ const q=new URLSearchParams({parent:location.hostname,autoplay:'true'}), c=h==='player.twitch.tv'?u.searchParams.get('channel'):p[0];
    if(p[0]==='videos'&&/^\d+$/.test(p[1]||'')) q.set('video','v'+p[1]); else if(c&&/^\w+$/.test(c)&&c!=='directory') q.set('channel',c); else return null;
    return {tipo:'marco',sitio:'twitch',src:`https://player.twitch.tv/?${q}`}; }
  if(/\.(mp4|m4v|webm|ogv|mov)$/i.test(u.pathname)) return {tipo:'video',src:u.href};
  return null;
}

export function crearPantalla({malla, camera, capa, cambio, aviso}){
  const {width:w,height:h}=malla.geometry.parameters, mat=malla.material, reposo=texReposo();
  mat.map=reposo; mat.color.set('#ffffff'); malla.updateWorldMatrix(true,false);
  const O=malla.localToWorld(new THREE.Vector3(-w/2,h/2,0)), ux=malla.localToWorld(new THREE.Vector3(w/2,h/2,0)).sub(O), uy=malla.localToWorld(new THREE.Vector3(-w/2,-h/2,0)).sub(O), centro=malla.getWorldPosition(new THREE.Vector3()), frente=new THREE.Vector3(0,0,1).transformDirection(malla.matrixWorld);
  let video=null, marco=null, tex=null, url=null, actual=null, turno=0, activa=false;
  const estado=()=>({hay:!!actual, tipo:actual?.tipo, titulo:actual?.titulo||'', pausado:video?video.paused:false, mudo:video?video.muted:false, propio:!!video&&!marco});

  function quitar(avisar=true){ turno++;
    if(video){ video.pause(); video.removeAttribute('src'); video.load(); } if(marco) marco.remove(); if(tex) tex.dispose(); if(url) URL.revokeObjectURL(url);
    video=marco=tex=url=actual=null; mat.map=reposo; malla.scale.set(1,1,1); mat.needsUpdate=true; if(avisar) cambio(estado()); }
  function nuevoVideo(src,cors){ const v=document.createElement('video'); if(cors) v.crossOrigin='anonymous'; v.playsInline=true; v.setAttribute('playsinline',''); v.preload='auto'; v.loop=false; v.src=src; for(const e of ['play','pause','ended','volumechange']) v.addEventListener(e,()=>v===video&&cambio(estado())); return v; }
  // si el navegador no deja sonar solo, arranca sin sonido y se avisa
  async function arranca(v){ try{ await v.play(); }catch(e){ if(e.name==='NotAllowedError'&&v===video){ v.muted=true; try{ await v.play(); aviso('Arrancó sin sonido: actívalo en el panel'); }catch(_){} } } }
  function ponVideo(src,titulo,cors){ quitar(false); const t=turno, v=video=nuevoVideo(src,cors); actual={tipo:'video',titulo};
    v.addEventListener('loadeddata',()=>{ if(t!==turno) return; if(!v.videoWidth){ quitar(); aviso('Este navegador solo puede leer el sonido de ese video'); return; }
      tex=new THREE.VideoTexture(v); tex.colorSpace=THREE.SRGBColorSpace; mat.map=tex; const k=v.videoWidth/v.videoHeight/(w/h); malla.scale.set(Math.min(1,k),Math.min(1,1/k),1); mat.needsUpdate=true; },{once:true});
    v.addEventListener('error',()=>{ if(t!==turno) return;
      if(cors) ponSuelto(src,titulo);   // el sitio no permite pintarlo en la escena: se muestra encima
      else { quitar(); aviso('No se pudo abrir ese video. Prueba con un .mp4 (H.264)'); } },{once:true});
    arranca(v); cambio(estado()); }
  function ponSuelto(src,titulo){ quitar(false); const t=turno; video=nuevoVideo(src,false); video.controls=true; marco=video; actual={tipo:'suelto',titulo}; video.addEventListener('error',()=>{ if(t===turno){ quitar(); aviso('No se pudo abrir ese enlace'); } },{once:true}); viste(); arranca(video); cambio(estado()); }
  function viste(){ marco.className='en-pantalla'; const [a,b]=innerWidth<700?[640,360]:[1280,720]; marco.style.width=a+'px'; marco.style.height=b+'px'; marco.dataset.w=a; marco.dataset.h=b; marco.style.visibility='hidden'; capa.appendChild(marco); }
  function ponMarco(e,titulo){ quitar(false); marco=document.createElement('iframe'); marco.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'; marco.allowFullscreen=true; marco.referrerPolicy='strict-origin-when-cross-origin'; marco.title='Video en la pantalla de la plaza'; marco.src=e.src; actual={...e,titulo}; viste(); cambio(estado()); }

  function archivo(f){ if(!f) return; const u=URL.createObjectURL(f); ponVideo(u,f.name,false); url=u; }
  function enlace(txt,titulo){ const e=leerEnlace(txt); if(!e) return false; e.tipo==='marco'?ponMarco(e,titulo||{youtube:'YouTube',vimeo:'Vimeo',drive:'Google Drive',kick:'Kick en vivo',twitch:'Twitch'}[e.sitio]):ponVideo(e.src,titulo||decodeURIComponent(e.src.split('/').pop().split('?')[0]),true); return true; }
  const orden=(yt,vm)=>{ if(actual?.sitio==='youtube') marco.contentWindow?.postMessage(JSON.stringify({event:'command',func:yt,args:[]}),'https://www.youtube-nocookie.com'); else if(actual?.sitio==='vimeo') marco.contentWindow?.postMessage(JSON.stringify({method:vm}),'https://player.vimeo.com'); };
  function pausar(){ if(video) video.pause(); else if(['drive','kick','twitch'].includes(actual?.sitio)) quitar(); else if(marco) orden('pauseVideo','pause'); }
  function alternar(){ if(video) video.paused?arranca(video):video.pause(); }
  function mudo(){ if(video) video.muted=!video.muted; }
  // dentro=true: hay alguien en la plaza. Al salir se pausa
  function dentro(si){ if(activa&&!si) pausar(); activa=si; }

  /* cada cuadro: el reproductor sigue a la pantalla con la misma perspectiva de la cámara */
  const M=new THREE.Matrix4(), V=new THREE.Matrix4(), hacia=new THREE.Vector3(), q=new THREE.Vector4();
  function sigue(cerca){ if(!marco) return;
    let ver=cerca&&hacia.copy(camera.position).sub(centro).dot(frente)>.5;
    if(ver){ const a=+marco.dataset.w, b=+marco.dataset.h, W=innerWidth, H=innerHeight; camera.updateMatrixWorld();
      M.set(ux.x/a,uy.x/b,0,O.x, ux.y/a,uy.y/b,0,O.y, ux.z/a,uy.z/b,0,O.z, 0,0,0,1).premultiply(camera.matrixWorldInverse).premultiply(camera.projectionMatrix);
      for(const [x,y] of [[0,0],[a,0],[0,b],[a,b]]) if(q.set(x,y,0,1).applyMatrix4(M).w<.1) ver=false;
      if(ver){ V.set(W/2,0,0,W/2, 0,-H/2,0,H/2, 0,0,0,0, 0,0,0,1); M.premultiply(V); M.elements[10]=1; const k=1/M.elements[15]; marco.style.transform=`matrix3d(${M.elements.map(x=>+(x*k).toPrecision(9)).join()})`; } }
    marco.style.visibility=ver?'visible':'hidden'; }
  return { archivo, enlace, quitar, pausar, alternar, mudo, dentro, sigue, estado, centro, frente, ancho:w, alto:h };
}
// lo que se ve sin video
function texReposo(){ const c=document.createElement('canvas'); c.width=1280; c.height=720; const g=c.getContext('2d'), d=g.createLinearGradient(0,0,1280,720); d.addColorStop(0,'#3b0f1c'); d.addColorStop(.55,'#7d2226'); d.addColorStop(1,'#c4622f'); g.fillStyle=d; g.fillRect(0,0,1280,720);
  g.fillStyle='rgba(0,0,0,.22)'; for(let k=0;k<9;k++){ const x=k*142+71; g.beginPath(); g.moveTo(x-52,720); g.lineTo(x-52,590); g.arc(x,590,52,Math.PI,0); g.lineTo(x+52,720); g.fill(); }
  g.textAlign='center'; g.fillStyle='#fff'; g.font='900 118px Archivo, Arial, sans-serif'; g.fillText('PLAZA DE TOROS',640,300,1160); g.font='700 50px Archivo, Arial, sans-serif'; g.fillStyle='#ffd98a'; g.fillText('Cartagena de Indias',640,376);
  g.fillStyle='rgba(255,255,255,.85)'; g.font='600 34px Archivo, Arial, sans-serif'; g.fillText('Toca la pantalla para poner un video',640,480); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; }
