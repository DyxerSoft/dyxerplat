'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Facebook, Linkedin, Mail, MapPin, Phone } from 'lucide-react';
import logoDx from '@/assets/dyxersoft-logo-new.png';
import { publicCatalog } from '@/lib/products/catalog';
import { getMeasurementService, openMeasurementPreferences } from '@/lib/measurement';

const assetSrc = (asset) => (typeof asset === 'string' ? asset : asset.src);
const linkedInUrl = 'https://www.linkedin.com/company/dyxersoft';
const facebookUrl = 'https://www.facebook.com/share/1KwhxcATJr/';

function Footer() {
  const [managed,setManaged]=useState(null);
  useEffect(()=>{let active=true;fetch('/api/v1/products/public').then(r=>r.json()).then(p=>{if(active&&p?.success&&Array.isArray(p.data))setManaged(p.data)}).catch(()=>{});return()=>{active=false}},[]);
  return (
    <footer className="border-t border-border bg-background text-foreground">
      <div className="section-container py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-[1.3fr_1fr_0.8fr_1fr]">
          <div className="space-y-4">
            <div className="flex items-center gap-3"><span className="rounded-lg bg-[#061b3d] p-2"><img src="/brand/corporate.webp" alt="Dyxersoft" width={156} height={48} loading="lazy" className="h-12 w-auto max-w-[156px] object-contain"/></span></div>
            <p className="text-sm leading-relaxed text-muted-foreground">Plataformas empresariales, soluciones de datos y automatización para operar con más control y tomar mejores decisiones.</p>
          </div>
          <div className="space-y-4">
            <h4 className="text-lg font-semibold">Productos</h4>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2">{publicCatalog(managed).map((product) => <Link key={product.slug} href={`/products/${product.slug}`} className="text-sm text-muted-foreground transition-colors hover:text-primary">{product.name}</Link>)}</div>
          </div>
          <div className="space-y-4">
            <h4 className="text-lg font-semibold">Empresa</h4>
            <div className="space-y-2"><Link href="/#servicios" className="block text-sm text-muted-foreground transition-colors hover:text-primary">Servicios</Link><Link href="/blog" className="block text-sm text-muted-foreground transition-colors hover:text-primary">Blog</Link><Link href="/#nosotros" className="block text-sm text-muted-foreground transition-colors hover:text-primary">Nosotros</Link><Link href="/#contacto" className="block text-sm text-muted-foreground transition-colors hover:text-primary">Contacto</Link><Link href="/login" className="block text-sm text-muted-foreground transition-colors hover:text-primary">Login</Link></div>
          </div>
          <div className="space-y-4">
            <h4 className="text-lg font-semibold">Contacto</h4>
            <div className="space-y-3"><a href="mailto:damurillo@dyxersoft.com" className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"><Mail className="h-4 w-4" /><span>damurillo@dyxersoft.com</span></a><a href="https://wa.me/59171389792" target="_blank" rel="noopener noreferrer" onClick={() => getMeasurementService()?.trackWhatsAppClicked()} className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"><Phone className="h-4 w-4" /><span>+591 71389792</span></a><div className="flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="h-4 w-4" /><span>Santa Cruz de la Sierra, Bolivia</span></div></div>
            <div className="flex gap-4"><a href={linkedInUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-border bg-muted/50 p-2 text-muted-foreground transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring" aria-label="LinkedIn"><Linkedin className="h-5 w-5" /></a><a href={facebookUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-border bg-muted/50 p-2 text-muted-foreground transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring" aria-label="Facebook"><Facebook className="h-5 w-5" /></a></div>
          </div>
        </div>
        <div className="mt-12 flex flex-col items-center justify-center gap-3 border-t border-border pt-8 sm:flex-row sm:gap-6"><p className="text-center text-sm text-muted-foreground">&copy; {new Date().getFullYear()} Dyxersoft. Todos los derechos reservados.</p><button type="button" onClick={() => openMeasurementPreferences(window)} className="text-sm text-muted-foreground underline-offset-4 hover:text-primary hover:underline">Preferencias de medición</button></div>
      </div>
    </footer>
  );
}

export default Footer;
