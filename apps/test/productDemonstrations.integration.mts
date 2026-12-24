// Run only against a freshly migrated, disposable localhost database (name ends in qa).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { prisma } from '../src/server/prisma';
assert.ok(process.env.DATABASE_URL && new URL(process.env.DATABASE_URL).hostname==='127.0.0.1' && new URL(process.env.DATABASE_URL).pathname.endsWith('qa'),'Use only a disposable local database ending in qa');
assert.ok(process.env.SUPER_ADMIN_EMAIL && process.env.SUPER_ADMIN_PASSWORD && process.env.JWT_SECRET,'Seed the disposable QA admin and set JWT_SECRET');
const { POST: login } = await import('../src/app/api/v1/auth/login/route');
const { POST: create } = await import('../src/app/api/v1/products/route');
const { PUT: update, DELETE: remove } = await import('../src/app/api/v1/products/[productId]/route');
const { GET: listPublic } = await import('../src/app/api/v1/products/public/route');
const { GET: getPublic } = await import('../src/app/api/v1/products/public/[slug]/route');
const { GET: getMedia } = await import('../src/app/api/v1/media/[mediaId]/route');

const base='http://localhost/api/v1';
const request=(method:string,path:string,body?:unknown,token?:string)=>new Request(base+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})}, ...(body?{body:JSON.stringify(body)}:{})});
const bytes=readFileSync(new URL('../public/demos/pigim-demo.gif',import.meta.url));
const body={name:'Prueba QA',slug:'prueba-qa-'+Date.now(),shortDescription:'Resumen para QA',description:'Descripción para QA',plans:[],youtubeEnabled:true,youtubeUrl:'https://youtu.be/demo',demoTitle:'Principal',demoGifUpload:{fileName:'qa.gif',mimeType:'image/gif' as const,dataBase64:bytes.toString('base64')},demoSecondaryTitle:'Secundario',demoSecondaryPreset:'dyxersales-inmobiliaria'};
let productId:string|undefined;let token:string|undefined;
try{
 const unauth=await create(request('POST','/products',body));assert.equal(unauth.status,401);
 const session=await login(request('POST','/auth/login',{email:process.env.SUPER_ADMIN_EMAIL,password:process.env.SUPER_ADMIN_PASSWORD}));assert.equal(session.status,200);
 token=(await session.json()).data.token;
 const sales=(await (await getPublic(request('GET','/products/public/dyxersales'),{params:Promise.resolve({slug:'dyxersales'})})).json()).data;
 assert.equal(sales.demoPreset,'dyxersales');assert.equal(sales.demoSecondaryPreset,'dyxersales-inmobiliaria');assert.equal(sales.youtubeEnabled,true);
 const invalid=await create(request('POST','/products',{...body,demoGifUpload:{fileName:'fake.gif',mimeType:'image/gif',dataBase64:'bm90LWEtZ2lmLWZpbGU='}},token));assert.equal(invalid.status,422);
 const invalidUrl=await create(request('POST','/products',{...body,youtubeUrl:'https://example.com/video'},token));assert.equal(invalidUrl.status,422);
 const created=await create(request('POST','/products',body,token));assert.equal(created.status,201);const saved=(await created.json()).data;productId=saved.id;assert.ok(saved.demoGifMediaId);assert.equal(saved.youtubeEnabled,true);
 const media=await getMedia(request('GET','/media/'+saved.demoGifMediaId),{params:Promise.resolve({mediaId:saved.demoGifMediaId})});assert.equal(media.status,200);assert.equal(media.headers.get('content-type'),'image/gif');assert.deepEqual(Buffer.from(await media.arrayBuffer()),bytes);
 const ctx={params:Promise.resolve({productId:saved.id})};
 const updated=await update(request('PUT','/products/'+saved.id,{...body,youtubeEnabled:false,youtubeUrl:null,demoGifUpload:null,demoGifMediaId:null,demoPreset:null,demoSecondaryPreset:null,demoSecondaryTitle:null},token),ctx);assert.equal(updated.status,200);
 const persisted=(await (await getPublic(request('GET','/products/public/'+body.slug),{params:Promise.resolve({slug:body.slug})})).json()).data;
 assert.equal(persisted.youtubeEnabled,false);assert.equal(persisted.demoGifMediaId,null);assert.equal(persisted.demoSecondaryPreset,null);
 const hidden=await update(request('PUT','/products/'+saved.id,{...body,demoGifUpload:null,isActive:false},token),ctx);assert.equal(hidden.status,200);
 const list=(await (await listPublic()).json()).data;assert.ok(!list.some((p:{id:string})=>p.id===saved.id));
 const detail=await getPublic(request('GET','/products/public/'+body.slug),{params:Promise.resolve({slug:body.slug})});assert.equal(detail.status,404);
 const deleted=await remove(request('DELETE','/products/'+saved.id,undefined,token),ctx);assert.equal(deleted.status,200);productId=undefined;
 console.log('API QA PASSED: auth, seeds, invalid GIF/URL, upload, media, update, toggle, visibility, delete.');
} finally {
 if(productId)await prisma.catalogProduct.delete({where:{id:productId}}).catch(()=>{});
 await prisma.$disconnect();
}
