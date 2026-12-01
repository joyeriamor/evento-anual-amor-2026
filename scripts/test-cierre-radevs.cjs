const {spawn}=require('node:child_process');
(async()=>{
 const modulo=await import('../src/lib/cierreInscripciones.ts');
 const assert=require('node:assert/strict');const t=modulo.CIERRE_RADEV_S;
 assert.equal(t,Date.parse('2026-12-01T05:59:00Z'));
 assert.equal(modulo.inscripcionesCerradas('minatitlan',t-1),false);
 assert.equal(modulo.inscripcionesCerradas('minatitlan',t),true);
 assert.equal(modulo.inscripcionesCerradas('minatitlan',t+1),true);
 assert.equal(modulo.inscripcionesCerradas('chiapas',t+86400000),false);
 console.log('5 comprobaciones de fecha y aislamiento aprobadas.');
 const servidor=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5187','--strictPort'],{env:{...process.env,VITE_REGISTROS_HABILITADOS:'true',VITE_SUPABASE_URL:'http://127.0.0.1:54321',VITE_SUPABASE_PUBLISHABLE_KEY:'local-test-only'},stdio:'ignore'});
 try{
  let listo=false;
  for(let i=0;i<100;i++){if(servidor.exitCode!==null)throw Error('Servidor local terminó');try{const r=await fetch('http://127.0.0.1:5187/evento-anual-amor-2026/');if(r.ok){listo=true;break}}catch{} await new Promise(r=>setTimeout(r,100));}
  if(!listo)throw Error('Servidor local no respondió');
  const test=spawn(process.execPath,['tests/cierre-radevs.e2e.cjs'],{stdio:'inherit'});
  const codigo=await new Promise((resolve,reject)=>{test.on('error',reject);test.on('exit',resolve)});
  if(codigo!==0)throw Error('Falló prueba de navegador');
 }finally{servidor.kill();}
})().catch(e=>{console.error(e);process.exitCode=1});
