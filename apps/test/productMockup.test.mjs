import { test } from 'node:test';
import assert from 'node:assert/strict';
import { presentationFor, groupLabel, demonstrationTopics } from '../src/lib/products/presentation.ts';
import { publicCatalog, products } from '../src/lib/products/catalog.ts';

test('all nine product displays have mockup benefit titles, descriptive capabilities and flow', () => {
  for (const product of products) {
    const presentation = presentationFor(product);
    assert.ok(presentation.title && presentation.title !== product.name);
    assert.ok(presentation.features.length >= 5);
    assert.ok(presentation.flow.length >= 4);
    assert.ok(presentation.features.every(([name, description]) => name && description));
  }
  assert.equal(presentationFor(products.find(p => p.slug === 'dyxersales')).title, 'Conecta tus ventas digitales');
  assert.equal(groupLabel('Operations'), 'Operaciones');
  assert.equal(demonstrationTopics['dyxersales-inmobiliaria'][0], 'Encontrar una propiedad');
});

test('the selected product uses catalogue-managed media and approved status, with no hard-coded GIF override', () => {
  const [sales] = publicCatalog([{ slug:'dyxersales', name:'DyxerSales', shortDescription:'Descripción administrada', description:'Texto del administrador', status:'Beta', demoPreset:null, demoSecondaryPreset:'dyxersales-inmobiliaria' }]);
  assert.equal(sales.shortDescription,'Descripción administrada');
  assert.equal(sales.demonstration.demos[0].gifUrl,null);
  assert.equal(sales.demonstration.demos[1].gifUrl,'/demos/dyxersales-inmobiliaria-demo.gif');
  assert.equal(presentationFor(sales).cta,'Consultar acceso beta');
  assert.equal(publicCatalog([]).length,0);
});
