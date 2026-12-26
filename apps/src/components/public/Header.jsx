'use client';
import { useEffect,useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { ChevronDown, Menu, Moon, Sun, X } from 'lucide-react';
import { productPlatforms } from '@/lib/products/catalog';
import { groupLabel } from '@/lib/products/presentation';
import { productIdentity } from '@/lib/products/identity';

import {ContactButton,usePublicWebsite} from './PublicContactProvider';

export default function Header(){
  const {products,institutional}=usePublicWebsite();
  const [open,setOpen]=useState(false);
  const [productsOpen,setProductsOpen]=useState(false);
  const [themeReady,setThemeReady]=useState(false);
  const {resolvedTheme,setTheme}=useTheme();
  const pathname=usePathname();
  const isDark=themeReady&&resolvedTheme==='dark';
  useEffect(()=>{setThemeReady(true)},[]);
  useEffect(()=>{setOpen(false);setProductsOpen(false)},[pathname]);
  useEffect(()=>{
    const close=e=>{if(!e.target.closest('.dxp-nav-dropdown'))setProductsOpen(false);if(!e.target.closest('.dxp-public-header'))setOpen(false)};
    const escape=e=>{if(e.key==='Escape'){setOpen(false);setProductsOpen(false)}};
    document.addEventListener('pointerdown',close);document.addEventListener('keydown',escape);
    return()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',escape)};
  },[]);
  const close=()=>{setOpen(false);setProductsOpen(false)};

  const groups=productPlatforms.map(g=>({...g,products:products.filter(p=>p.platform===g.name)})).filter(g=>g.products.length);
  return <header className="dxp-public-header">
    <a className="dxp-skip" href="#main-content" onClick={e=>{const main=document.querySelector('main');if(main){e.preventDefault();main.tabIndex=-1;main.focus();main.scrollIntoView({block:'start'})}}}>Saltar al contenido</a>
    <div className="dxp-shell dxp-public-nav">
      <Link href="/" className="dxp-public-brand" aria-label="DyxerSoft — inicio" onClick={close}><img src="/brand/corporate.webp" alt="DyxerSoft — Software, Data, Automation, AI" width={700} height={96}/></Link>
      <button type="button" className="dxp-ghost dxp-mobile-menu" aria-label={open?'Cerrar menú':'Abrir menú'} aria-expanded={open} aria-controls="dxp-main-nav" onClick={()=>setOpen(v=>!v)}>{open?<X size={20}/>:<Menu size={20}/>}</button>
      <nav id="dxp-main-nav" className={`dxp-public-links ${open?'open':''}`} aria-label="Navegación principal">
        <Link href="/" onClick={close}>Inicio</Link>
        <div className="dxp-nav-dropdown"><button type="button" className="dxp-nav-toggle" onClick={()=>setProductsOpen(v=>!v)} aria-expanded={productsOpen} aria-controls="products-navigation-menu">Productos <ChevronDown size={15} aria-hidden="true"/></button>
          {productsOpen&&<div id="products-navigation-menu" className="dxp-nav-menu"><div className="dxp-nav-menu-grid">{groups.map(group=><div key={group.name}><h4>{groupLabel(group.name)}</h4>{group.products.map(p=><Link key={p.slug} href={`/products/${p.slug}`} onClick={close}><i aria-hidden="true" style={{'--pc':productIdentity(p.slug).primary}}/>{p.name}</Link>)}</div>)}</div><div className="dxp-nav-menu-foot"><Link href="/products" onClick={close}>Ver catálogo completo</Link></div></div>}
        </div>
        {institutional.solutions.enabled&&<Link href="/#soluciones" onClick={close}>Soluciones</Link>}{institutional.services.enabled&&<Link href="/#servicios" onClick={close}>Servicios</Link>}<Link href="/blog" onClick={close}>Blog</Link><Link href="/#nosotros" onClick={close}>Nosotros</Link>
        <Link className="dxp-mobile-only" href="/login" onClick={close}>Login</Link>
      </nav>
      <div className="dxp-nav-actions"><button className="dxp-ghost dxp-theme" aria-label={isDark?'Cambiar a tema claro':'Cambiar a tema oscuro'} onClick={()=>setTheme(isDark?'light':'dark')}>{isDark?<Sun size={18}/>:<Moon size={18}/>}</button><Link href="/login" className="dxp-login" onClick={close}>Login</Link><ContactButton className="dxp-btn primary compact" onClick={close}>Hablemos</ContactButton></div>
    </div>
  </header>;
}
