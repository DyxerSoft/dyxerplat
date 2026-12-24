'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { ArrowRight, ChevronDown, Menu, Moon, Sun } from 'lucide-react';
import logoDx from '@/assets/dyxersoft-logo-new.png';
import { productPlatforms, publicCatalog } from '@/lib/products/catalog';
import { groupLabel } from '@/lib/products/presentation';
import { productIdentity } from '@/lib/products/identity';

const assetSrc = (asset) => (typeof asset === 'string' ? asset : asset.src);

function Header() {
  const [managedProducts,setManagedProducts] = useState(null);
  useEffect(()=>{let active=true;fetch("/api/v1/products/public").then(r=>r.json()).then(p=>{if(active&&p?.success&&Array.isArray(p.data))setManagedProducts(p.data)}).catch(()=>{});return()=>{active=false}},[]);
  const groups=productPlatforms.map(group=>({...group,products:publicCatalog(managedProducts).filter(p=>p.platform===group.name)})).filter(group=>group.products.length);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isProductsOpen, setIsProductsOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const isDark = theme !== 'light';

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(()=>{
    if(!isProductsOpen)return;
    const close=(event)=>{if(!event.target.closest('#products-navigation'))setIsProductsOpen(false)};
    const escape=(event)=>{if(event.key==='Escape')setIsProductsOpen(false)};
    document.addEventListener('pointerdown',close);document.addEventListener('keydown',escape);
    return()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',escape)};
  },[isProductsOpen]);

  const navLinks = [
    { name: 'Inicio', href: '/' },
    { name: 'Servicios', href: '/#servicios' },
    { name: 'Soluciones', href: '/#capacidades' },
    { name: 'Blog', href: '/blog' },
    { name: 'Nosotros', href: '/#nosotros' },
    { name: 'Contacto', href: '/#contacto' },
    { name: 'Login', href: '/login' }
  ];

  const toggleTheme = () => setTheme(isDark ? 'light' : 'dark');

  return (
    <header className={`sticky top-0 z-50 w-full border-b border-[#203c58] bg-[#061223] text-white transition-shadow duration-300 ${isScrolled ? "shadow-lg" : ""}`}>
      <div className="section-container">
        <div className="flex h-16 items-center justify-between md:h-20">
          <Link href="/" className="flex items-center gap-3 rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background" aria-label="Volver al inicio de Dyxersoft">
            <span className="flex h-12 items-center"><img src="/brand/corporate.webp" width={208} height={40} alt="Dyxersoft" className="h-auto max-h-10 w-[155px] object-contain sm:w-[178px] xl:w-[208px]" /></span>
          </Link>

          <nav className="hidden items-center gap-3 xl:flex" aria-label="Navegación principal">
            <div id="products-navigation" className="relative flex items-center gap-1">
              <Link
                href="/products"
                className="flex h-8 items-center rounded-md px-1 text-sm font-medium text-[#c8d5e6] transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-ring"
              >
                Productos
              </Link>
              <button
                type="button"
                onClick={() => setIsProductsOpen((value) => !value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') setIsProductsOpen(false);
                }}
                aria-expanded={isProductsOpen}
                aria-controls="products-navigation-menu"
                aria-label="Abrir menú desplegable de productos"
                className="flex h-8 w-8 items-center justify-center rounded-md text-[#c8d5e6] transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ChevronDown className={`h-4 w-4 transition-transform ${isProductsOpen ? 'rotate-180' : ''}`} />
              </button>
              {isProductsOpen && <div id="products-navigation-menu" className="absolute left-0 top-full mt-2 w-[620px] rounded-xl border border-border bg-card p-5 shadow-2xl">
                <Link href="/products" onClick={() => setIsProductsOpen(false)} className="mb-5 block rounded-lg bg-muted p-3 text-sm font-bold text-foreground hover:text-primary">Todos los productos <span className="ml-2 text-secondary">→</span></Link>
                <div className="grid grid-cols-3 gap-5">
                  {groups.map((platform) => <div key={platform.name}><p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-secondary">{groupLabel(platform.name)}</p>{platform.products.map((product) => <Link key={product.slug} href={`/products/${product.slug}`} onClick={() => setIsProductsOpen(false)} className="flex items-center gap-2 py-1 text-sm text-muted-foreground transition hover:text-primary"><span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full" style={{backgroundColor:productIdentity(product.slug).primary}}/>{product.name}</Link>)}</div>)}
                </div>
              </div>}
            </div>
            {navLinks.map((link) => <Link key={link.name} href={link.href} className="flex h-8 items-center rounded-md px-1 text-sm font-medium text-[#c8d5e6] transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-ring">{link.name}</Link>)}
          </nav>

          <div className="hidden items-center gap-3 xl:flex">
            <Button type="button" variant="outline" size="icon" onClick={toggleTheme} className="border-[#314a64] bg-transparent text-white hover:bg-white/10 hover:text-white" aria-label={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}>{isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</Button>
            <Button asChild className="bg-[#156be9] text-white shadow-sm transition-all duration-200 hover:bg-[#1260d0] active:scale-[0.98]"><Link href="/#contacto">Hablemos <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
          </div>

          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild className="xl:hidden"><Button variant="ghost" size="icon" aria-label="Abrir menú"><Menu className="h-6 w-6" /></Button></SheetTrigger>
            <SheetContent side="right" className="w-[300px] overflow-y-auto border-border bg-background text-foreground sm:w-[400px]">
              <nav className="mt-8 flex flex-col space-y-4" aria-label="Navegación móvil">
                <Link href="/products" onClick={() => setIsOpen(false)} className="py-2 text-lg font-bold text-foreground transition-colors hover:text-primary">Productos</Link>
                <div className="ml-3 space-y-2 border-l border-border pl-4">{groups.flatMap((platform) => platform.products).map((product) => <Link key={product.slug} href={`/products/${product.slug}`} onClick={() => setIsOpen(false)} className="block py-1 text-sm text-muted-foreground hover:text-primary">{product.name}</Link>)}</div>
                {navLinks.map((link) => <Link key={link.name} href={link.href} onClick={() => setIsOpen(false)} className="py-2 text-lg font-medium text-foreground transition-colors hover:text-primary">{link.name}</Link>)}
                <Button type="button" variant="outline" onClick={toggleTheme} className="mt-2 justify-start border-border bg-card text-foreground hover:bg-muted">{isDark ? <Sun className="mr-2 h-4 w-4" /> : <Moon className="mr-2 h-4 w-4" />}{isDark ? 'Tema claro' : 'Tema oscuro'}</Button>
                <Button asChild className="mt-4 bg-primary text-primary-foreground transition-all duration-200 hover:bg-primary/90 active:scale-[0.98]"><Link href="/#contacto" onClick={() => setIsOpen(false)}>Hablar con Dyxersoft</Link></Button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

export default Header;
