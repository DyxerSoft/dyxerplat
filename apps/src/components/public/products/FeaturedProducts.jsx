'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, MonitorPlay } from 'lucide-react';
import { publicCatalog } from '@/lib/products/catalog';
import { productIdentity } from '@/lib/products/identity';
import { DEMO_PRESETS } from '@/lib/products/demonstrations';

export default function FeaturedProducts(){
  const [managed,setManaged]=useState(null);
  const [selected,setSelected]=useState('pigim');
  useEffect(()=>{let active=true;fetch('/api/v1/products/public').then(r=>r.json()).then(p=>{if(active&&p?.success&&Array.isArray(p.data))setManaged(p.data)}).catch(()=>{});return()=>{active=false}},[]);
  const products=publicCatalog(managed);
  const product=products.find(p=>p.slug===selected)||products[0];
  if(!product)return null;
  const record=managed?.find(p=>p.slug===product.slug);
  const visual=productIdentity(product.slug,product.logoUrl);
  const category={"Business Platform":"Gestión empresarial","Data Platform":"Datos y analítica",Operations:"Operaciones"}[product.platform]||product.platform;
  const preset=record?.demoGifMediaId?null:DEMO_PRESETS.find(key=>key===record?.demoPreset);
  return <section aria-label="Explora nuestros productos" className="min-w-0 overflow-hidden rounded-3xl border border-border bg-card shadow-xl">
    <div className="grid grid-cols-3 gap-2 p-3 sm:grid-cols-5" role="group" aria-label="Seleccionar producto">
      {products.map(p=>{const v=productIdentity(p.slug,p.logoUrl);return <button key={p.slug} type="button" aria-pressed={p.slug===product.slug} aria-label={p.name} onClick={()=>setSelected(p.slug)} className="flex h-12 min-w-0 items-center justify-center rounded-xl border bg-white p-2" style={{borderColor:p.slug===product.slug?v.primary:'#cbd5e1',borderWidth:p.slug===product.slug?2:1}}>{v.logo?<img src={v.logo} alt={p.name} width={86} height={38} className="max-h-9 w-full object-contain"/>:<span className="text-xs font-bold text-slate-800">{p.name}</span>}</button>})}
    </div>
    <div className="p-5 text-white md:p-7" style={{background:`linear-gradient(135deg,${visual.hero},${visual.primary})`}}>
      <div className="flex items-center justify-between gap-3"><span className="text-xs font-bold uppercase tracking-widest" style={{color:visual.secondary}}>{category}</span><span className="rounded-full border border-white/30 px-2 py-1 text-xs">{product.status}</span></div>
      <h2 className="mt-3 text-2xl font-black">{product.name}</h2>
      <div className="mt-4 flex aspect-[1.65] items-center justify-center overflow-hidden rounded-xl bg-white/10">
        {preset?<img src={`/demos/${preset}-poster.webp`} alt={`Vista de ${product.name}`} width={1150} height={790} className="h-full w-full rounded-xl object-contain" decoding="async"/>:<div className="p-6 text-center"><MonitorPlay size={42} className="mx-auto mb-3" style={{color:visual.secondary}}/><p className="text-sm">Conoce las capacidades y solicita una demostración.</p></div>}
      </div>
      <p className="mt-4 text-sm leading-6 text-white/90">{product.shortDescription}</p>
      <Link href={`/products/${product.slug}`} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-bold text-slate-950">Conocer {product.name} <ArrowRight size={17}/></Link>
    </div>
  </section>;
}
