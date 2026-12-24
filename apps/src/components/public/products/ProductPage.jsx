'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getMeasurementService } from '@/lib/measurement';
import { productIdentity } from '@/lib/products/identity';
import { groupLabel,presentationFor } from '@/lib/products/presentation';
import ProductDemonstration from './ProductDemonstration';
import ProductCards from './ProductCards';
import { identityVars, ProductLogo, ProductStatus, ProductVisual } from './ProductVisual';

/** @param {{ product: any, demonstration: any, relatedProducts?: any[], configuredPlans?: Array<{ id?: string, name: string, price: number, currency: string, benefits: string[], additionalInfo: string | null, cardColor?: string, pdfMediaId?: string | null }> }} props */
export default function ProductPage({ product, demonstration, relatedProducts = [], configuredPlans = [] }) {
  const router=useRouter();
  const visual=productIdentity(product.slug,product.logoUrl);
  const display=presentationFor(product);
  const requestInformation=(planName)=>{
    getMeasurementService()?.trackDemoClicked(product.slug);
    try { sessionStorage.setItem('dyxersoft_contact_servicio',product.slug); if(typeof planName==='string') sessionStorage.setItem('dyxersoft_contact_asunto',`Consulta sobre el plan ${planName} de ${product.name}`); } catch {}
    router.push(`/?producto=${encodeURIComponent(product.slug)}#contacto`);
  };
  const extraFlow=(product.workflow || []).filter(step=>!display.flow.some(item=>item.toLowerCase()===step.toLowerCase()));
  const additional = (product.capabilities || []).filter(capability => !display.features.some(([title])=>title.toLowerCase()===capability.toLowerCase()));
  return <main className="dx-products dxp-product" style={identityVars(product)}>
    <section className="dxp-product-hero">
      <div className="dxp-shell">
        <nav className="dxp-product-nav" aria-label="Navegación del producto">
          <Link href="/products">‹ Todos los productos</Link>
          <div className="dxp-actions"><a href="#capacidades">Características</a><a href="#demostracion">Demostración</a>{configuredPlans.length>0&&<a href="#planes">Planes</a>}<button type="button" className="dxp-btn secondary compact" onClick={requestInformation}>{display.cta}</button></div>
        </nav>
        <div className="dxp-hero-grid">
          <div><ProductLogo product={product} eager/><div className="dxp-hero-label"><span className="dxp-eyebrow">{groupLabel(product.platform)}</span><ProductStatus status={product.status}/></div>
            <h1>{`${display.title}.`}</h1><p>{product.description}</p>
            <div className="dxp-actions"><button type="button" className="dxp-btn white" onClick={requestInformation}>{display.cta}</button>{product.slug==='pigim'&&product.appUrl?<a className="dxp-btn secondary" href={product.appUrl} target="_blank" rel="noopener noreferrer">Explorar demo público</a>:<a className="dxp-btn secondary" href="#demostracion">Ver demostración</a>}{configuredPlans.length>0&&<a className="dxp-btn secondary" href="#planes">Ver planes</a>}</div>
            <p className="dxp-small">{product.status==='Disponible'?'Conoce el alcance disponible mediante una conversación con el equipo.':/beta/i.test(product.status)?'Producto en beta. Consulta condiciones y disponibilidad.':'Producto en evolución. Consulta las capacidades y disponibilidad con nuestro equipo.'}</p>
          </div>
          <ProductVisual product={product} demonstration={demonstration} eager caption/>
        </div>
      </div>
    </section>
    <section id="capacidades" className="dxp-section alt"><div className="dxp-shell"><span className="dxp-eyebrow">{product.status==='Disponible'||/beta/i.test(product.status)?'Capacidades':'Capacidades planificadas'}</span><h2>Qué puedes hacer con {product.name}.</h2><p className="dxp-lede">{product.shortDescription}</p>
      <div className="dxp-cap-grid">{display.features.map(([title,description])=><article key={title} className="dxp-cap"><h3>{title}</h3>{description&&<p>{description}</p>}</article>)}</div>
      {additional.length>0&&<details className="dxp-more"><summary>Ver todas las capacidades</summary><ul>{additional.map(capability=><li key={capability}>{capability}</li>)}</ul></details>}
    </div></section>
    {display.flow.length>0&&<section className="dxp-section"><div className="dxp-shell"><h2>Así se organiza el flujo.</h2><div className="dxp-process-grid">{display.flow.map((step,index)=><div key={step} className="dxp-step"><b>Paso {index+1}</b><h3>{step}</h3></div>)}</div>{extraFlow.length>0&&<details className="dxp-more"><summary>Ver flujo completo</summary><ol>{product.workflow.map(step=><li key={step}>{step}</li>)}</ol></details>}</div></section>}
    <ProductDemonstration key={product.slug} product={product} {...demonstration} onContact={requestInformation}/>
      {configuredPlans.length > 0 && <section id="planes" className="dxp-section">
        <div className="dxp-shell"><div className="dxp-section-head"><p className="dxp-eyebrow" style={{ color: visual.primary }}>Precios referenciales</p><h2 >Planes para cada etapa.</h2></div>
          <div className="mt-10 grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">{configuredPlans.map((plan) => {
            const color = plan.cardColor || visual.primary;
            return <article key={plan.id || plan.name} className="relative flex flex-col overflow-hidden rounded-2xl border bg-card p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl" style={{ borderColor: `${color}55` }}>
              <div className="absolute inset-x-0 top-0 h-1.5" style={{ backgroundColor: color }}/><p className="text-xs font-bold uppercase tracking-[0.16em]" style={{ color }}>{plan.name}</p>
              <p className="mt-3 text-3xl font-black text-foreground">{plan.currency} {Number(plan.price).toLocaleString('es-BO')}<span className="text-sm font-medium text-muted-foreground"> / mes</span></p>
              <ul className="my-6 flex-1 space-y-3">{plan.benefits.map((benefit) => <li key={benefit} className="flex gap-2 text-sm leading-5 text-foreground"><Check className="h-4 w-4 shrink-0" style={{ color }}/>{benefit}</li>)}</ul>
              {plan.additionalInfo && <p className="mb-5 text-sm leading-6 text-muted-foreground">{plan.additionalInfo}</p>}
              {plan.pdfMediaId && <a href={`/api/v1/media/${plan.pdfMediaId}?download=1`} className="mb-3 inline-flex w-full items-center justify-center rounded-lg border px-4 py-2.5 text-sm font-bold transition hover:bg-muted" style={{ borderColor: color, color }} download>Descargar PDF</a>}
              <Button onClick={()=>requestInformation(plan.name)} className="w-full font-bold text-white hover:opacity-90" style={{ backgroundColor: color }}>Elegir plan</Button>
            </article>;
          })}</div>
        </div>
      </section>}


    {relatedProducts.length>0&&<section className="dxp-section alt"><div className="dxp-shell"><div className="dxp-section-head"><div><h2>Explora productos relacionados.</h2><p>Descubre soluciones complementarias para tu negocio.</p></div><Link href="/products" className="dxp-btn outline">Ver catálogo</Link></div><ProductCards products={relatedProducts}/></div></section>}
    <section id="contacto" className="dxp-product-cta"><div className="dxp-shell dxp-cta-grid"><div><h2>Conoce {product.name} de cerca.</h2><p>Habla con nuestro equipo para identificar cómo puede ayudarte.</p></div><button type="button" className="dxp-btn white" onClick={requestInformation}>{display.cta}</button></div></section>
  </main>;
}
