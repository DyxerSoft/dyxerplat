'use client';
import { useEffect,useState } from 'react';
import Link from 'next/link';
import { publicCatalog } from '@/lib/products/catalog';
import { ProductVisual, identityVars } from './ProductVisual';

export default function FeaturedProducts(){
  const [managed,setManaged]=useState(null);
  useEffect(()=>{let active=true;fetch('/api/v1/products/public').then(r=>r.json()).then(p=>{if(active&&p?.success&&Array.isArray(p.data))setManaged(p.data)}).catch(()=>{});return()=>{active=false}},[]);
  const products=publicCatalog(managed);
  const product=products.find(p=>p.slug==='pigim') || products[0];
  if(!product)return null;
  return <div className="dxp-home-visual" style={identityVars(product)}>
    <div className="dxp-screen"><div className="dxp-screen-bar"><i/><i/><i/><span>{product.name} · Presentación del producto</span></div><ProductVisual product={product} eager/></div>
    <div className="dxp-home-meta"><span><strong>{product.name}</strong> · {product.shortDescription}</span><Link href={`/products/${product.slug}`}>Conocer producto</Link></div>
  </div>;
}
