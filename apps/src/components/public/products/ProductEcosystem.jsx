'use client';
import Link from 'next/link';
import {usePublicWebsite} from '../PublicContactProvider';
import CatalogBrowser from './CatalogBrowser';

export default function ProductEcosystem() {
  const {products}=usePublicWebsite();
  return <section id="productos" className="dx-products dxp-section alt">
    <div className="dxp-shell"><div className="dxp-section-head"><div><span className="dxp-eyebrow">Nuestros productos</span><h2>Un producto para cada desafío.</h2><p>Explora el ecosistema empresarial. Selecciona un producto para descubrir su identidad y lo que puede aportar a tu negocio.</p></div><Link href="/products" className="dxp-btn outline">Ver catálogo completo</Link></div>
      <CatalogBrowser products={products}/>
    </div>
  </section>;
}
