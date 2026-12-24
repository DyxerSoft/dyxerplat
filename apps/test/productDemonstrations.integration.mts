import assert from 'node:assert/strict';
import { createCatalogProduct, updateCatalogProduct, getPublicProduct, listCatalogProducts, deleteCatalogProduct } from '../src/server/modules/products/products.service';
import { createProductSchema } from '../src/server/modules/products/products.schemas';
import { prisma } from '../src/server/prisma';
import { readFileSync } from 'node:fs';
assert.ok(process.env.DATABASE_URL && new URL(process.env.DATABASE_URL).hostname==='127.0.0.1' && new URL(process.env.DATABASE_URL).pathname.endsWith('qa'),'Use only a disposable local database ending in qa');
const dataBase64=readFileSync(new URL('../public/demos/pigim-demo.gif',import.meta.url)).toString('base64');
const body={name:'Prueba QA',slug:'prueba-qa-'+Date.now(),shortDescription:'Resumen para QA',description:'Descripción para QA',plans:[],youtubeEnabled:true,youtubeUrl:'https://youtu.be/demo',demoTitle:'Principal',demoGifUpload:{fileName:'qa.gif',mimeType:'image/gif' as const,dataBase64},demoSecondaryTitle:'Secundario',demoSecondaryPreset:'dyxersales-inmobiliaria'};
try{
 const sales=await getPublicProduct('dyxersales');assert.equal(sales.demoPreset,'dyxersales');assert.equal(sales.demoSecondaryPreset,'dyxersales-inmobiliaria');
 const saved=await createCatalogProduct(createProductSchema.parse({body}).body);assert.ok(saved.demoGifMediaId);assert.equal(saved.youtubeEnabled,true);
 const media=await prisma.mediaFile.findUnique({where:{id:saved.demoGifMediaId}});assert.equal(media?.mimeType,'image/gif');
 const updated=await updateCatalogProduct(saved.id,createProductSchema.parse({body:{...body,youtubeEnabled:false,youtubeUrl:null,demoGifUpload:null,demoGifMediaId:null,demoPreset:null,demoSecondaryPreset:null,demoSecondaryTitle:null}}).body);
 assert.equal(updated.youtubeEnabled,false);assert.equal(updated.demoGifMediaId,null);assert.equal(updated.demoSecondaryPreset,null);
 const persisted=await getPublicProduct(body.slug);assert.equal(persisted.youtubeEnabled,false);
 await updateCatalogProduct(saved.id,createProductSchema.parse({body:{...body,demoGifUpload:null,isActive:false}}).body);
 assert.ok(!(await listCatalogProducts(true)).some(p=>p.id===saved.id));
 await deleteCatalogProduct(saved.id);
 console.log('CRUD QA PASSED: migration, media upload, toggles, clear, visibility and removal.');
} finally {await prisma.$disconnect();}
