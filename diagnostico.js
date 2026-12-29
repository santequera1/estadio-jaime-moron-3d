/* Diagnóstico de rendimiento: solo se carga con ?diagnostico en la dirección.
   Se queda quieto en la vista aérea y mide los cuadros por segundo quitando una cosa a la vez,
   para saber qué es lo que pesa en cada celular. No cambia nada de forma permanente. */
export async function diagnostico({scene, renderer, composer, camera, controls, goAerial, seatLods, world, luces, sol}){
  const caja=document.createElement('pre');
  caja.style.cssText='position:fixed;left:10px;right:10px;bottom:96px;z-index:50;margin:0;padding:10px 12px;border-radius:12px;background:rgba(0,0,0,.84);color:#fff;font:12px/1.5 ui-monospace,Menlo,monospace;white-space:pre-wrap;pointer-events:none';
  document.body.appendChild(caja);
  const lineas=['Diagnóstico en la vista aérea: no toques la pantalla (1 minuto)'], pinta=()=>{ caja.textContent=lineas.join('\n'); };
  pinta();
  const espera=ms=>new Promise(r=>setTimeout(r,ms));
  // cuadros por segundo en 3 s, después de dejar que se asiente (y que se compile lo que haga falta)
  const fps=async(asentar=1500)=>{ await espera(asentar); let n=0, fin=false; const cuenta=()=>{ if(fin) return; n++; requestAnimationFrame(cuenta); }; requestAnimationFrame(cuenta); await espera(3000); fin=true; return Math.round(n/3); };
  goAerial(); await espera(8000);
  controls.autoRotate=false;   // quieta, para comparar siempre lo mismo
  const P=renderer.getPixelRatio();
  const ocultar=l=>{ l=l.filter(Boolean); l.forEach(o=>o.visible=false); return ()=>l.forEach(o=>o.visible=true); };
  const arboles=world.children.filter(o=>o.isInstancedMesh&&!o.name&&o.material?.vertexColors&&o.material.side===2);
  const barrio=world.children.filter(o=>o.isInstancedMesh&&!o.name&&o.count>300&&!arboles.includes(o));
  const prueba=async(nombre,quitar,asentar)=>{ const volver=quitar?.(); const f=await fps(asentar); volver?.(); lineas.push(`${String(f).padStart(3)} cuadros/s  ${nombre}`); pinta(); };
  await prueba('todo como está');
  await prueba('sin efectos (brillo y suavizado)',()=>{ const r=composer.render; composer.render=()=>renderer.render(scene,camera); return ()=>{ composer.render=r; }; });
  await prueba('con la mitad de píxeles',()=>{ renderer.setPixelRatio(P/2); composer.setPixelRatio(P/2); return ()=>{ renderer.setPixelRatio(P); composer.setPixelRatio(P); }; });
  await prueba('sin árboles',()=>ocultar(arboles));
  await prueba('sin sillas',()=>ocultar(seatLods.map(o=>o.mesh)));
  await prueba('sin barrio',()=>ocultar(barrio));
  await prueba('sin plaza de toros',()=>ocultar([scene.getObjectByName('plaza-toros')]));
  await prueba('sin carros ni buses',()=>ocultar(['carros','transcaribe'].map(n=>scene.getObjectByName(n))));
  // estas dos obligan a rehacer los sombreadores: se espera más antes de medir
  await prueba('sin los reflectores (de día están en 0)',()=>ocultar(luces),5000);
  await prueba('sin el reflejo del cielo',()=>{ const e=scene.environment; scene.environment=null; return ()=>{ scene.environment=e; }; },5000);
  await prueba('sin sombras',()=>{ sol.castShadow=false; return ()=>{ sol.castShadow=true; }; },5000);
  lineas.push('Listo: mándame una captura de esto.'); pinta();
}
