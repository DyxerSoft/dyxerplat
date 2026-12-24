'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { publicCatalog } from '@/lib/products/catalog';
import CatalogBrowser from './CatalogBrowser';

export default function ProductEcosystem() {
  const [managedProducts, setManagedProducts] = useState(null);
  useEffect(() => {
    let active = true;
    fetch('/api/v1/products/public').then(response=>response.json()).then(payload=>{
      if(active && payload?.success && Array.isArray(payload.data)) setManagedProducts(payload.data);
    }).catch(()=>{});
    return ()=>{active=false};
  }, []);
  return <section id="productos" className="dx-products dxp-section alt">
    <div className="dxp-shell"><div className="dxp-section-head"><div><span className="dxp-eyebrow">Nuestros productos</span><h2>Un producto para cada desafío.</h2><p>Explora el ecosistema empresarial. Selecciona un producto para descubrir su identidad y lo que puede aportar a tu negocio.</p></div><Link href="/products" className="dxp-btn outline">Ver catálogo completo</Link></div>
      <CatalogBrowser products={publicCatalog(managedProducts)}/>
    </div>
  </section>;
}
