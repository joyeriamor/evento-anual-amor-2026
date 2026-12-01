const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
 const browser = await chromium.launch({headless:true});
 try {
  const context = await browser.newContext();
  await context.route('**/*', r => new URL(r.request().url()).hostname === '127.0.0.1' && new URL(r.request().url()).port === '5187' ? r.continue() : r.fulfill({status:200,contentType:'application/json',body:'[]'}));
  const page = await context.newPage();
  const url='http://127.0.0.1:5187/evento-anual-amor-2026/';
  await page.clock.install({time:new Date('2026-11-30T23:58:00-06:00')});
  await page.clock.pauseAt(new Date('2026-11-30T23:58:59-06:00'));
  await page.goto(url); await page.getByRole('button',{name:'Registrarme al evento',exact:true}).waitFor();
  assert(await page.getByRole('button',{name:'Registrarme al evento',exact:true}).isEnabled());
  await page.getByRole('button',{name:'Registrarme al evento',exact:true}).click();
  await page.locator('input[name="nombres"]').fill('Ensayo local');
  await page.clock.runFor(1100);
  assert(await page.getByRole('button',{name:'Inscripciones cerradas',exact:true}).isDisabled());
  assert(await page.getByRole('status').filter({hasText:'Las inscripciones para RADEV'}).count());
  assert.equal(await page.locator('input[name="nombres"]').inputValue(),'Ensayo local');
  await page.reload();
  await page.getByRole('button',{name:'Inscripciones cerradas',exact:true}).waitFor();
  assert(await page.getByRole('button',{name:'Inscripciones cerradas',exact:true}).isDisabled());
  assert(await page.getByRole('button',{name:'Administración',exact:true}).isEnabled());
  await page.goto(url+'chiapas/');
  await page.getByRole('button',{name:/Registrarme/}).waitFor();
  assert(await page.getByRole('button',{name:/Registrarme/}).isEnabled());
  assert.equal(await page.getByText('Inscripciones cerradas',{exact:true}).count(),0);
  console.log('7 comprobaciones de navegador aprobadas: antes, cruce de hora, formulario abierto, datos conservados, recarga, administración y Chiapas. Sin altas reales.');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
