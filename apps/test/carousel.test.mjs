import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  carouselDefaults, carouselContentSchema, carouselImageUrl, MAX_CAROUSEL_IMAGE_BYTES, MAX_CAROUSEL_SLIDES,
  publicCarousel, saveCarouselSchema
} from '../src/lib/carousel/content.ts';
import { decodeCarouselImage } from '../src/server/modules/carousel/carousel-image.ts';

test('carousel defaults retain real PIGIM, e-commerce and real-estate pictures with product links', () => {
  const config = carouselContentSchema.parse(carouselDefaults);
  const slides = publicCarousel(config);
  assert.equal(slides.length, 3);
  assert.equal(slides[0].productSlug, 'pigim');
  assert.equal(slides[2].productSlug, 'dyxersales');
  for(const slide of slides) assert.ok(readFileSync(new URL('../public'+slide.imageUrl, import.meta.url)).length > 0);
});

test('public carousel preserves order, omits hidden images and supports images without a product', () => {
  const config = structuredClone(carouselDefaults);
  config.slides.reverse();
  config.slides[1].enabled = false;
  config.slides[0].productSlug = null;
  const slides = publicCarousel(config);
  assert.deepEqual(slides.map(s=>s.id), ['dyxersales-inmobiliaria','pigim']);
  assert.equal(slides[0].productSlug,null);
  assert.deepEqual(publicCarousel({slides:[]}), []);
  assert.equal(carouselImageUrl({type:'media',mediaId:'7fcb65c2-3fa0-42b4-a36d-3feaa63b8e0c'}),'/api/v1/media/7fcb65c2-3fa0-42b4-a36d-3feaa63b8e0c');
});

test('draft validation allows optional destination, requires an image and prohibits duplicate IDs', () => {
  const slides = structuredClone(carouselDefaults.slides);
  slides[0].productSlug = null;
  assert.ok(saveCarouselSchema.safeParse({body:{revision:0,slides}}).success);
  assert.equal(saveCarouselSchema.safeParse({body:{revision:0,slides:[{...slides[0],image:null}]}}).success,false);
  assert.equal(saveCarouselSchema.safeParse({body:{revision:1,slides:[slides[0],slides[0]]}}).success,false);
  assert.equal(saveCarouselSchema.safeParse({body:{revision:1,slides:[{...slides[0],productSlug:'https://example.org'}]}}).success,false);
  assert.equal(saveCarouselSchema.safeParse({body:{revision:1,slides:Array.from({length:MAX_CAROUSEL_SLIDES+1},(_,i)=>({...slides[0],id:'slide-'+i}))}}).success,false);
});

test('uploads validate binary format and size, not just extension or claimed content type', () => {
  const actual = readFileSync(new URL('../public/demos/pigim-poster.webp',import.meta.url));
  const upload = {fileName:'preview.webp',mimeType:'image/webp',dataBase64:actual.toString('base64')};
  assert.deepEqual(decodeCarouselImage(upload),actual);
  assert.throws(()=>decodeCarouselImage({...upload,mimeType:'image/jpeg'}),/imagen JPG, PNG o WebP válida/);
  assert.throws(()=>decodeCarouselImage({...upload,dataBase64:Buffer.from('<svg onload="alert(1)"/>').toString('base64')}),/imagen JPG, PNG o WebP válida/);
  assert.throws(()=>decodeCarouselImage({...upload,dataBase64:Buffer.alloc(MAX_CAROUSEL_IMAGE_BYTES+1).toString('base64')}),/supera 1,5 MB/);
});

test('carousel access recognizes existing institutional rights without granting unrelated roles', async () => {
  const { getCarouselAccess } = await import('../src/lib/carousel/access.ts');
  assert.deepEqual(getCarouselAccess([]),{canRead:false,canManage:false});
  assert.deepEqual(getCarouselAccess(['products:manage']),{canRead:false,canManage:false});
  assert.deepEqual(getCarouselAccess(['carousel:read']),{canRead:true,canManage:false});
  assert.deepEqual(getCarouselAccess(['carousel:manage']),{canRead:true,canManage:true});
  assert.deepEqual(getCarouselAccess(['institutional:read']),{canRead:true,canManage:false});
  assert.deepEqual(getCarouselAccess(['institutional:manage']),{canRead:true,canManage:true});
});
