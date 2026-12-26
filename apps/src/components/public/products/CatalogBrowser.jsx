'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { getMeasurementService } from '@/lib/measurement';
import { groupLabel, presentationFor } from '@/lib/products/presentation';
import ProductCards from './ProductCards';
import {ContactButton} from '../PublicContactProvider';
import { identityVars, ProductLogo, ProductVisual } from './ProductVisual';

const groups = ['Todos', 'Business Platform', 'Data Platform', 'Operations'];
const normalize = (value) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function CatalogBrowser({ products }) {
  const [category,setCategory] = useState('Todos');
  const [search,setSearch] = useState('');
  const [selected,setSelected] = useState('pigim');
  const featureRef=useRef(null);
  const visible = products.filter(p => (category === 'Todos' || p.platform === category) && normalize(`${p.name} ${p.shortDescription} ${p.tagline} ${presentationFor(p).title}`).includes(normalize(search.trim())));
  const product = visible.find(p=>p.slug===selected) || visible[0];
  const display = product && presentationFor(product);
  return <>
    <div className="dxp-filters">
      <div className="dxp-tabs" role="group" aria-label="Filtrar productos">
        {groups.map(value=><button type="button" className="dxp-filter" aria-pressed={category===value} key={value} onClick={()=>{setCategory(value);const next=products.filter(p => value === 'Todos' || p.platform===value);if(!next.some(p=>p.slug===selected)&&next.length)setSelected(next[0].slug)}}>{groupLabel(value)}</button>)}
      </div>
      <label className="dxp-search"><Search size={18} aria-hidden="true"/><input type="search" aria-label="Buscar producto" placeholder="Buscar producto" value={search} onChange={e=>setSearch(e.target.value)}/></label>
    </div>
    <span className="sr-only" role="status">{visible.length} {visible.length===1?'producto':'productos'}</span>
    {product ? <>
      <ProductCards products={visible} selected={product.slug} onSelect={slug=>{setSelected(slug);requestAnimationFrame(()=>featureRef.current?.scrollIntoView({block:"center",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}))}}/>
      <section ref={featureRef} id="selected-product" aria-label={`Producto seleccionado: ${product.name}`} className="dxp-feature" style={identityVars(product)}>
        <div><span className="dxp-eyebrow">{groupLabel(product.platform)}</span><ProductLogo product={product}/><h3>{display.title}</h3><p>{product.description}</p><div className="dxp-actions"><Link className="dxp-btn white" href={`/products/${product.slug}`}>Explorar {product.name}</Link><ContactButton className="dxp-btn secondary" service={product.slug} onClick={()=>getMeasurementService()?.trackDemoClicked(product.slug)}>{display.cta}</ContactButton></div></div>
        <ProductVisual product={product}/>
      </section>
    </> : <div className="dxp-empty"><h3>No encontramos productos</h3><p>Prueba otro nombre o categoría.</p><button type="button" className="dxp-btn primary" onClick={()=>{setSearch('');setCategory('Todos')}}>Ver todos los productos</button></div>}
  </>;
}
