const {spawn}=require('node:child_process');
(async()=>{
 const servidor=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5188','--strictPort'],{env:{...process.env,VITE_REGISTROS_HABILITADOS:'true',VITE_SUPABASE_URL:'http://127.0.0.1:54321',VITE_SUPABASE_PUBLISHABLE_KEY:'local-test-only'},stdio:'ignore'});
 try{
  let listo=false;
  for(let i=0;i<100;i++){if(servidor.exitCode!==null)throw Error('Servidor local terminó');try{const r=await fetch('http://127.0.0.1:5188/evento-anual-amor-2026/');if(r.ok){listo=true;break}}catch{} await new Promise(r=>setTimeout(r,100));}
  if(!listo)throw Error('Servidor local no respondió');
  const test=spawn(process.execPath,['tests/alta-admin-radevs.e2e.cjs'],{stdio:'inherit'});
  const codigo=await new Promise((resolve,reject)=>{test.on('error',reject);test.on('exit',resolve)});
  if(codigo!==0)throw Error('Falló prueba de navegador');
 }finally{servidor.kill();}
})().catch(e=>{console.error(e);process.exitCode=1});
