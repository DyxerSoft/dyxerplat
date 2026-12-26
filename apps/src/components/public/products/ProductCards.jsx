'use client';

import Link from 'next/link';
import { presentationFor } from '@/lib/products/presentation';
import { identityVars, ProductLogo, ProductStatus } from './ProductVisual';

export default function ProductCards({ products, selected, onSelect }) {
  return <div className="dxp-grid">
    {products.map(product => {
      const display = presentationFor(product);
      const body = <><div className="dxp-card-head"><ProductLogo product={product}/><ProductStatus status={product.status}/></div><h3>{display.title}</h3><p>{product.shortDescription}</p><span className="dxp-see">Conocer {product.name}</span></>;
      return onSelect ? <button key={product.slug} type="button" className="dxp-card" style={identityVars(product)} aria-pressed={selected === product.slug} aria-controls="selected-product" onClick={()=>onSelect(product.slug)}>{body}</button> : <Link key={product.slug} className="dxp-card" style={identityVars(product)} href={`/products/${product.slug}`}>{body}</Link>;
    })}
  </div>;
}
