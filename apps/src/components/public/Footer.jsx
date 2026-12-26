'use client';

import Link from 'next/link';
import {useTheme} from 'next-themes';
import {ContactButton,usePublicWebsite} from './PublicContactProvider';
import { getMeasurementService,openMeasurementPreferences } from '@/lib/measurement';

export default function Footer(){
  const {products,institutional}=usePublicWebsite();
  const {resolvedTheme,setTheme}=useTheme();
  return <footer className="dxp-public-footer"><div className="dxp-shell"><div className="dxp-foot-grid">
    <div><Link href="/" className="dxp-public-brand"><img src="/brand/corporate.webp" alt="DyxerSoft — Software, Data, Automation, AI" width={700} height={96} loading="lazy"/></Link><p>Plataformas empresariales, soluciones de datos y automatización para decidir mejor.</p></div>
    <div><h4>Productos</h4>{products.map(p=><Link key={p.slug} href={`/products/${p.slug}`}>{p.name}</Link>)}</div>
    <div><h4>Empresa</h4>{institutional.services.enabled&&<Link href="/#servicios">Servicios</Link>}{institutional.solutions.enabled&&<Link href="/#soluciones">Soluciones</Link>}<Link href="/blog">Blog</Link><Link href="/#nosotros">Nosotros</Link><ContactButton className="dxp-footer-contact">Contacto</ContactButton><Link href="/login">Login</Link></div>
    <div><h4>Conversemos</h4><a href="mailto:damurillo@dyxersoft.com">damurillo@dyxersoft.com</a><a href="https://wa.me/59171389792" target="_blank" rel="noopener noreferrer" onClick={()=>getMeasurementService()?.trackWhatsAppClicked()}>+591 71389792 · WhatsApp</a><p>Santa Cruz de la Sierra, Bolivia</p><a href="https://www.linkedin.com/company/dyxersoft" target="_blank" rel="noopener noreferrer">LinkedIn</a><a href="https://www.facebook.com/share/1KwhxcATJr/" target="_blank" rel="noopener noreferrer">Facebook</a></div>
    </div><div className="dxp-foot-bottom"><span>© {new Date().getFullYear()} DyxerSoft. Todos los derechos reservados.</span><div className="dxp-footer-actions"><span>Modo claro / oscuro</span><button className="dxp-ghost" onClick={()=>setTheme(resolvedTheme==='dark'?'light':'dark')}>Cambiar tema</button><button onClick={()=>openMeasurementPreferences(window)}>Preferencias de medición</button></div></div></div></footer>;
}
