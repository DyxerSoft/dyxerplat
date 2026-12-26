'use client';
import Link from 'next/link';
import {usePublicWebsite} from '../PublicContactProvider';
import { ProductVisual, identityVars } from './ProductVisual';

export default function FeaturedProducts(){
  const {products}=usePublicWebsite();
  const product=products.find(p=>p.slug==='pigim') || products[0];
  if(!product)return null;
  return <div className="dxp-home-visual" style={identityVars(product)}>
    <div className="dxp-screen"><div className="dxp-screen-bar"><i/><i/><i/><span>{product.name} · Tour de producto</span></div><ProductVisual product={product} eager/></div>
    <div className="dxp-home-meta"><span><strong>{product.name}</strong> · {product.slug==='pigim'?'Gestión de incidencias y operaciones':product.shortDescription}</span><Link href={`/products/${product.slug}`}>Conocer producto</Link></div>
  </div>;
}
