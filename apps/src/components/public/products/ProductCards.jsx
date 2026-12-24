'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, BarChart, Briefcase, Database, Gauge, ShoppingCart, Workflow } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { productIdentity } from '@/lib/products/identity';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const icons = {
  dyxercrm: Briefcase,
  dyxersales: ShoppingCart,
  dyxerfinance: Database,
  dyxerflow: Workflow,
  dyxeranalytics: BarChart,
  pigim: Gauge,
  bespa: ShoppingCart
};

export function statusClass(status) {
  if (status === 'Disponible') return 'border-primary/25 bg-primary/10 text-primary';
  if (status === 'En beta' || status === 'Beta') return 'border-secondary/25 bg-secondary/10 text-secondary';
  if (status === 'Próximamente' || status === 'Proximamente' || status === 'PrÃ³ximamente') return 'border-amber-500/25 bg-amber-500/10 text-amber-700';
  return 'border-border bg-muted text-muted-foreground';
}

export default function ProductCards({ products, compact = false }) {
  const reduceMotion = useReducedMotion();
  return (
    <div className={compact ? 'grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3' : 'grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3'}>
      {products.map((product, index) => {
        const Icon = icons[product.slug] ?? Briefcase;
        const visual = productIdentity(product.slug, product.logoUrl);
        return (
          <motion.article
            key={product.slug}
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.18 }}
            transition={{ duration: 0.4, delay: index * 0.05 }}
            className="enterprise-card group relative flex min-h-[290px] flex-col overflow-hidden rounded-2xl border p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl" style={{ borderTop: `4px solid ${visual.primary}` }}
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div className="flex h-16 w-36 items-center justify-center rounded-xl bg-white p-2">
                {visual.logo ? <img src={visual.logo} alt="" loading="lazy" width={136} height={56} className="h-full w-full object-contain" /> : <Icon className="h-6 w-6" aria-hidden="true" />}
              </div>
              <Badge variant="outline" className={statusClass(product.status)}>{product.status}</Badge>
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">{product.platform}</p>
            <h3 className="mt-2 text-2xl font-black text-foreground">{product.name}</h3>
            <p className="mt-2 text-sm font-semibold text-foreground">{product.tagline}</p>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">{product.shortDescription}</p>
            <div className="mt-auto pt-6">
              <Button asChild className="min-h-11 text-white hover:opacity-90" style={{ backgroundColor: visual.primary }}>
                <Link href={`/products/${product.slug}`}>
                  Conocer producto
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}
