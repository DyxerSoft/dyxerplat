'use client';
import { useState } from 'react';
import { Search } from 'lucide-react';
import ProductCards from './ProductCards';

const groups = [
  ['Todos', 'Todos'], ['Business Platform', 'Gestión empresarial'],
  ['Data Platform', 'Datos y analítica'], ['Operations', 'Operaciones']
];
const normalize = (value) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function CatalogBrowser({ products, compact = false }) {
  const [category, setCategory] = useState('Todos');
  const [search, setSearch] = useState('');
  const visible = products.filter(p => (category === 'Todos' || p.platform === category) && normalize(`${p.name} ${p.shortDescription} ${p.tagline}`).includes(normalize(search.trim())));
  return <div className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por categoría">
        {groups.map(([value,label]) => <button key={value} type="button" aria-pressed={category === value} onClick={()=>setCategory(value)} className={`min-h-11 rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:ring-2 focus-visible:ring-ring ${category===value?'border-primary bg-primary text-primary-foreground':'border-border bg-card text-foreground hover:bg-muted'}`}>{label}</button>)}
      </div>
      <label className="relative flex w-full items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 sm:w-auto">
        <Search size={18} className="text-muted-foreground" aria-hidden="true"/><span className="sr-only">Buscar producto</span>
        <input className="min-h-8 w-full bg-transparent text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" placeholder="Buscar producto" value={search} onChange={e=>setSearch(e.target.value)}/>
        {search&&<button type="button" onClick={()=>setSearch('')} className="px-2 text-sm font-semibold">Limpiar</button>}
      </label>
    </div>
    <p className="text-sm text-muted-foreground" role="status">{visible.length} {visible.length===1?'producto':'productos'}</p>
    {visible.length ? <ProductCards products={visible} compact={compact}/> : <div className="rounded-xl border border-border bg-card p-10 text-center"><h3 className="font-bold text-foreground">No encontramos productos</h3><p className="mt-2 text-sm text-muted-foreground">Prueba otro nombre o categoría.</p><button type="button" onClick={()=>{setSearch('');setCategory('Todos')}} className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">Ver todos los productos</button></div>}
  </div>;
}
