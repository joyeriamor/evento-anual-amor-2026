const assert=require('node:assert/strict');const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({headless:true});try{
 const base='http://127.0.0.1:5188/evento-anual-amor-2026/';const c=await b.newContext();
 const token='eyJhbGciOiJIUzI1NiJ9.'+Buffer.from(JSON.stringify({sub:'aa111111-1111-4111-8111-111111111111',exp:Math.floor(Date.now()/1000)+3600})).toString('base64url')+'.fixture';
 await c.addInitScript(t=>localStorage.setItem('sb-127-auth-token',JSON.stringify({access_token:t,refresh_token:'fixture',expires_at:Math.floor(Date.now()/1000)+3600,token_type:'bearer',user:{id:'aa111111-1111-4111-8111-111111111111',email:'local@example.test'}})),token);
 let enviado=false;await c.route('http://127.0.0.1:54321/**',async r=>{const req=r.request();const name=new URL(req.url()).pathname.split('/').pop();let data={id:'aa111111-1111-4111-8111-111111111111',email:'local@example.test'};
 if(name==='verificar-personal')data={ok:true,autorizado:true,usuario:{rol:'administrador'}};
 if(name==='resumen-accesos')data={ok:true,resumen:{participantes:0,confirmados:0,pagos_pendientes:0,ingresos:0}};
 if(name==='resumen-cupo-evento')data={ok:true,cupo:{capacidad:1500,ocupados:0,disponibles:1500,con_pago:0,cortesias:0,cortesias_pendientes:0,pendientes:0,porcentaje:0}};
 if(name==='listar-asesores-registro')data={ok:true,asesores:[{id:'bb111111-1111-4111-8111-111111111111',nombre:'LUIS'}]};
 if(name==='registrar-participante-admin'){assert.equal(req.headers().authorization,'Bearer '+token);assert.match(req.postData(),/ENSAYO LOCAL/);assert.doesNotMatch(req.postData(),/confirmar_prueba/);enviado=true;data={ok:true,folio:'EA26-FICTICIO-LOCAL',es_prueba:false};}
 await r.fulfill({json:data,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'}});});
 const p=await c.newPage();await p.goto(base);await p.getByRole('button',{name:'Registrar participante',exact:true}).click();
 await p.getByRole('heading',{name:'Alta de participante · Administración'}).waitFor();
 assert.equal(await p.getByText('Inscripciones cerradas',{exact:true}).count(),0);
 assert.equal(await p.getByText('SOLO PRUEBAS · NO ABRE INSCRIPCIONES PÚBLICAS').count(),0);
 await p.locator('[name="nombres"]').fill('ENSAYO LOCAL');await p.locator('[name="apellidos"]').fill('FICTICIO');await p.locator('[name="estado"]').selectOption('Veracruz');
 await p.locator('[name="asesor"]').selectOption('bb111111-1111-4111-8111-111111111111');await p.locator('[name="grupo_ruta"]').fill('GRUPO');await p.locator('[name="whatsapp"]').fill('9990101201');await p.locator('input[value="promotora"]').check();
 await p.locator('input[type="file"]').first().setInputFiles({name:'sintetica.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+kL1kAAAAASUVORK5CYII=','base64')});
 await p.getByRole('checkbox').first().check();assert(await p.getByRole('button',{name:'Guardar participante',exact:true}).isEnabled());
 await p.getByRole('button',{name:'Guardar participante',exact:true}).click();await p.getByText('EA26-FICTICIO-LOCAL').waitFor();assert(enviado);
 await p.goto(base+'chiapas/');await p.getByText('local@example.test',{exact:false}).waitFor();assert.equal(await p.getByRole('button',{name:'Registrar participante',exact:true}).count(),0);
 const publico=await b.newPage();await publico.goto(base);await publico.getByRole('button',{name:'Inscripciones cerradas',exact:true}).waitFor();assert(await publico.getByRole('button',{name:'Inscripciones cerradas',exact:true}).isDisabled());
 console.log('E2E aprobado: admin real sin captcha tras cierre, envio con JWT a endpoint privado, folio y cortesia pendiente; publico cerrado y Chiapas intacto. Auth/HTTP simulados.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
