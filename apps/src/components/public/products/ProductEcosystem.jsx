'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { publicCatalog } from '@/lib/products/catalog';
import CatalogBrowser from './CatalogBrowser';

function ProductEcosystem() {
  const [managedProducts, setManagedProducts] = useState(null);
  useEffect(() => {
    fetch('/api/v1/products/public').then((response) => response.json()).then((payload) => {
      if (payload?.success && Array.isArray(payload.data)) setManagedProducts(payload.data);
    }).catch(() => {});
  }, []);
  const products = publicCatalog(managedProducts);
  return (
    <section id="productos" className="scroll-mt-24 bg-card py-24">
      <div className="section-container">
        <div className="mx-auto mb-14 max-w-4xl text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-secondary">Catálogo de productos</p>
          <h2 className="text-3xl font-black leading-tight text-foreground md:text-5xl">Un ecosistema para operar, integrar y entender tu negocio.</h2>
          <p className="mt-5 text-lg leading-8 text-muted-foreground">Productos especializados para ventas, relaciones, finanzas, integración de datos, analítica y operaciones empresariales.</p>
          <Link href="/products" className="mt-7 inline-flex items-center rounded-md bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-sm transition hover:bg-primary/90">
            Ver todos los productos <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </div>
        <CatalogBrowser products={products} compact />
      </div>
    </section>
  );
}

export default ProductEcosystem;
