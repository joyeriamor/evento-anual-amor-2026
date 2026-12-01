const fs=require('node:fs');const vm=require('node:vm');const assert=require('node:assert/strict');const ts=require('typescript');
const R='43e67bda-d19d-4c0e-a639-e85f2d62f294';
function entorno(o={}){
 let handler;const writes=[];let rpcCliente;
 const db=(url,key,opts)=>({auth:{getUser:async token=>({data:{user:token==='jwt-valido'?{id:'11111111-1111-4111-8111-111111111111'}:null},error:null})},
 from:table=>{const q={select:()=>q,eq:()=>q,maybeSingle:async()=>({data:table==='usuarios'?{rol:o.rol||'administrador',activo:o.activo!==false}:table==='usuarios_eventos'?(o.asignado===false?null:{usuario_id:'actor'}):{nombre:'ASESOR',activo:true},error:null})};return q;},
 storage:{from:bucket=>({upload:async path=>{writes.push(['upload',bucket,path]);return{error:null}},remove:async paths=>{writes.push(['remove',bucket,paths]);return{error:null}}})},
 rpc:async(nombre,args)=>{rpcCliente=opts;writes.push(['rpc',nombre,args]);return o.error?{data:null,error:{message:'Fallo controlado'}}:{data:o.duplicado?{ok:false,codigo:'DUPLICADO',mensaje:'Duplicado'}:{ok:true,folio:'EA26-FICTICIO'},error:null}}});
 let guard=fs.readFileSync('supabase/functions/_shared/evento.ts','utf8').replace(/^import .*$/mg,'').replace(/export /g,'');
 let source=fs.readFileSync('supabase/functions/registrar-participante-admin/index.ts','utf8').replace(/^import .*$/mg,'');
 const code=ts.transpile(guard+'\n'+source,{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.None});
 vm.runInNewContext(code,{createClient:db,Deno:{env:{get:n=>n==='SUPABASE_URL'?'https://example.invalid':n==='SUPABASE_SERVICE_ROLE_KEY'?'solo-servidor-ficticio':n==='MAX_REGISTROS_EVENTO'?'1500':undefined},serve:h=>handler=h},Request,Response,Headers,File,FormData,Uint8Array,TextDecoder,crypto,console:{error:()=>{}}});
 return{handler,writes,get rpcCliente(){return rpcCliente}};
}
function peticion({token='jwt-valido',pago=false,datos=true}={}){
 const f=new FormData();if(datos){for(const [k,v] of Object.entries({nombres:'ENSAYO LOCAL',apellidos:'FICTICIO',estado:'Veracruz',whatsapp:'9990101201',asesor_id:'22222222-2222-4222-8222-222222222222',tipo_participante:pago?'vendedora':'promotora',grupo_ruta:'GRUPO',privacidad_aceptada:'true'}))f.set(k,v);
 f.set('foto',new File([Uint8Array.from([137,80,78,71,13,10,26,10,0])],'foto.png',{type:'image/png'}));if(pago){f.set('cuenta_destino','bbva-laura');f.set('comprobante',new File([Uint8Array.from([137,80,78,71,13,10,26,10,0])],'pago.png',{type:'image/png'}));}}
 return new Request('https://example.invalid',{method:'POST',headers:token?{Authorization:'Bearer '+token}:{},body:f});
}
(async()=>{
 let count=0;
 for(const [opts,req,status] of [[{}, {token:''},401],[{}, {token:'falso'},401],[{rol:'validador'}, {},403],[{activo:false},{},403],[{asignado:false},{},403],[{}, {datos:false},400]]){const e=entorno(opts);assert.equal((await e.handler(peticion(req))).status,status);assert.equal(e.writes.length,0);count++;}
 for(const pago of [false,true]){const e=entorno();const r=await e.handler(peticion({pago}));assert.equal(r.status,200);assert.equal((await r.json()).es_prueba,false);const llamada=e.writes.find(w=>w[0]==='rpc');assert.equal(llamada[1],'crear_registro_admin_radevs');assert.equal(llamada[2].p_evento_id,R);assert.equal(e.rpcCliente.global.headers.Authorization,'Bearer jwt-valido');assert.equal(e.writes.filter(w=>w[0]==='upload').length,pago?2:1);assert(e.writes.filter(w=>w[0]==='upload').every(w=>w[2].startsWith(R+'/')&&!w[2].includes('/pruebas/')));count++;}
 for(const opts of [{duplicado:true},{error:true}]){const e=entorno(opts);const r=await e.handler(peticion({pago:true}));assert.equal(r.status,opts.duplicado?409:500);assert.equal(e.writes.filter(w=>w[0]==='remove').length,2);count++;}
 console.log(count+' casos de endpoint aprobados. Auth/RPC/Storage simulados; sin registros reales.');
})().catch(e=>{console.error(e);process.exitCode=1});
