import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isYouTubeUrl, publicDemonstrations, MAX_GIF_SIZE } from '../src/lib/products/demonstrations.ts';
import { createProductSchema } from '../src/server/modules/products/products.schemas.ts';
import { productIdentity } from '../src/lib/products/identity.ts';
import { publicCatalog } from '../src/lib/products/catalog.ts';
import { existsSync, readFileSync } from 'node:fs';

const base = { name:'Producto QA',slug:'producto-qa',shortDescription:'Resumen válido',description:'Descripción válida',plans:[] };
test('YouTube is optional and unchecked hides the red button', () => {
  assert.equal(publicDemonstrations({ youtubeEnabled:false,youtubeUrl:'https://youtu.be/test' },'pigim').youtubeEnabled,false);
  assert.deepEqual(publicDemonstrations({ youtubeEnabled:true },'pigim').youtubeUrl,null);
  assert.equal(publicDemonstrations({ youtubeEnabled:true,youtubeUrl:'https://youtu.be/test' },'pigim').youtubeUrl,'https://youtu.be/test');
});
test('YouTube accepts only exact HTTPS YouTube hosts', () => {
  for(const url of ['javascript:alert(1)','http://youtube.com/watch?v=123','https://youtube.com.bad.example/watch','https://youtube.com@malicious.example/watch','https://youtube.com/','https://user@youtube.com/watch']) assert.equal(isYouTubeUrl(url),false,url);
  assert.equal(isYouTubeUrl('https://www.youtube.com/watch?v=abc'),true);
  assert.equal(isYouTubeUrl('https://youtu.be/abc'),true);
  assert.equal(createProductSchema.safeParse({body:{...base,youtubeUrl:'https://example.com/x'}}).success,false);
});
test('GIF is optional; clearing preset resolves to no URL', () => {
  assert.equal(publicDemonstrations({demoPreset:null,demoGifMediaId:null},'pigim').demos[0].gifUrl,null);
  assert.equal(publicDemonstrations(null,'pigim').demos[0].gifUrl,null);
  const configured=publicDemonstrations({demoPreset:'pigim'},'pigim').demos[0];
  assert.equal(configured.gifUrl,'/demos/pigim-demo.gif');
  assert.equal(configured.posterUrl,'/demos/pigim-poster.webp');
});
test('DyxerSales has both independent views and clearing one does not clear the other',()=>{
  const demo=publicDemonstrations({demoTitle:'Comercio electrónico',demoPreset:'dyxersales',demoSecondaryTitle:'Inmobiliaria',demoSecondaryPreset:'dyxersales-inmobiliaria'},'dyxersales');
  assert.deepEqual(demo.demos.map(d=>d.title),['Comercio electrónico','Inmobiliaria']);
  assert.equal(demo.demos[1].gifUrl,'/demos/dyxersales-inmobiliaria-demo.gif');
  const empty=publicDemonstrations({demoPreset:null,demoSecondaryPreset:'dyxersales-inmobiliaria'},'dyxersales');
  assert.equal(empty.demos[0].gifUrl,null);
  assert.ok(empty.demos[1].gifUrl);
});
test('uploaded GIF takes precedence over initial preset, loads only the media URL',()=>{
  const demo=publicDemonstrations({demoGifMediaId:'123',demoPreset:'pigim'},'pigim').demos[0];
  assert.equal(demo.gifUrl,'/api/v1/media/123');assert.equal(demo.posterUrl,null);
});
test('schema supports clear, omission, and GIF-only attachments',()=>{
  assert.equal(createProductSchema.safeParse({body:base}).success,true);
  assert.equal(createProductSchema.safeParse({body:{...base,demoPreset:null,demoGifMediaId:null}}).success,true);
  assert.equal(createProductSchema.safeParse({body:{...base,demoGifUpload:{fileName:'wrong.png',mimeType:'image/png',dataBase64:'12345678'}}}).success,false);
  assert.equal(createProductSchema.safeParse({body:{...base,demoPreset:'../../private'}}).success,false);
  assert.equal(createProductSchema.safeParse({body:{...base,demoGifUpload:{fileName:'large.gif',mimeType:'image/gif',dataBase64:'A'.repeat(Math.ceil(MAX_GIF_SIZE/3)*4+33)}}}).success,false);
});
test('packaged initial GIFs, posters and official brand assets exist',()=>{
  for(const key of ['dyxercrm','dyxersales','dyxersales-inmobiliaria','dyxerflow','dyxeranalytics','pigim','bespaerp']){
    const path=new URL(`../public/demos/${key}-demo.gif`,import.meta.url);
    assert.ok(existsSync(path));const bytes=readFileSync(path);assert.ok(bytes.length<MAX_GIF_SIZE);assert.ok(['GIF87a','GIF89a'].includes(bytes.subarray(0,6).toString()));
    assert.ok(existsSync(new URL(`../public/demos/${key}-poster.webp`,import.meta.url)));
  }
  for(const slug of ['dyxercrm','dyxersales','dyxerfinance','dyxerflow','dyxeranalytics','pigim','bespa','dyxersignature','bespaerp']) assert.ok(existsSync(new URL(`../public${productIdentity(slug).logo}`,import.meta.url)));
});
test('public catalog honors managed availability and custom logos', ()=>{
  assert.equal(publicCatalog([]).length,0);
  assert.deepEqual(publicCatalog([{slug:'pigim',name:'PIGIM',status:'Disponible',shortDescription:'Prueba',description:'Prueba',logoMediaId:'123'}]).map(p=>p.slug),['pigim']);
  assert.equal(productIdentity('pigim','/api/v1/media/123').logo,'/api/v1/media/123');
});
