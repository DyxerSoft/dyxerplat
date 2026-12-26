'use client';

import Link from 'next/link';
import Image from 'next/image';
import { getMeasurementService } from '@/lib/measurement';
import {ContactButton,usePublicWebsite} from './PublicContactProvider';
import ProductEcosystem from './products/ProductEcosystem';
import FeaturedProducts from './products/FeaturedProducts';
import pigimTourScreenshot from '@/assets/screenshots/pigim-dashboard-desktop.jpg';
import aiDataImage from '@/assets/showcase/ai-data.jpg';
import analyticsBiImage from '@/assets/showcase/analytics-bi.jpg';
import automationWorkflowsImage from '@/assets/showcase/automation-workflows.jpg';
import cloudInfrastructureImage from '@/assets/showcase/cloud-infrastructure.jpg';
import softwareDevelopmentImage from '@/assets/showcase/software-development.jpg';

const advantages = [
  ['Operaciones conectadas','Procesos y equipos en una misma visión.'],
  ['Información confiable','Datos integrados para decidir mejor.'],
  ['Tecnología que evoluciona','Soluciones preparadas para crecer contigo.'],
];
const images={pigim:pigimTourScreenshot,analytics:analyticsBiImage,automation:automationWorkflowsImage,software:softwareDevelopmentImage,ai:aiDataImage,cloud:cloudInfrastructureImage};
const facts=[['Software','Productos digitales y plataformas'],['Datos','Integración y análisis de información'],['A medida','Soluciones para cada operación'],['Cercanía','Acompañamiento de principio a fin']];
const whatsapp='https://wa.me/59171389792';

const siteUrl='https://www.dyxersoft.com/';
const seo=[
  {'@context':'https://schema.org','@type':'Organization',name:'Dyxersoft',url:siteUrl,logo:siteUrl+'dyxersoft-logo.png',email:'dyxersoft@gmail.com',telephone:'+59162069477',address:{'@type':'PostalAddress',addressLocality:'Santa Cruz de la Sierra',addressCountry:'BO'},sameAs:['https://www.linkedin.com/company/dyxersoft','https://www.facebook.com/share/1KwhxcATJr/']},
  {'@context':'https://schema.org','@type':'WebSite',name:'Dyxersoft',url:siteUrl,inLanguage:'es-BO',description:'Software empresarial, datos, automatización e inteligencia artificial.'},
  {'@context':'https://schema.org','@type':'ProfessionalService',name:'Dyxersoft',url:siteUrl,areaServed:'Bolivia',image:siteUrl+'og-dyxersoft.jpg',serviceType:'Software empresarial, datos, automatización e inteligencia artificial'},
];

/** @param {{carouselSlides?: import("@/lib/carousel/content").PublicCarouselSlide[]}} props */
export default function HomePage({carouselSlides=[]}) {
  const {institutional,products}=usePublicWebsite();
  const {solutions,services,process,experiences}=institutional;
  const productHref=slug=>products.some(p=>p.slug===slug)?'/products/'+slug:'/products';
  return <main id="main-content" className="dx-products dxp-home">
    {seo.map((value)=><script key={value['@type']} type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(value)}}/>)}
    <section className="dxp-home-hero" id="inicio">
      <div className={`dxp-shell dxp-hero-grid${carouselSlides.length===0?" dxp-hero-without-carousel":""}`}>
        <div><span className="dxp-eyebrow">Software empresarial · Datos · IA</span><h1>Tecnología que conecta tu negocio.</h1><p>Transformamos procesos en soluciones digitales. Automatiza operaciones, conecta tus datos y toma decisiones con información confiable.</p>
          <div className="dxp-actions"><ContactButton>Hablemos de tu proyecto</ContactButton><a className="dxp-btn secondary" href="#productos">Explorar productos</a></div>
          <div className="dxp-home-note"><span>Soluciones a medida</span><span>Productos especializados</span><span>Soporte continuo</span></div>
        </div><FeaturedProducts slides={carouselSlides}/>
      </div>
    </section>
    <div className="dxp-value-strip" id="beneficios"><div className="dxp-shell dxp-value-grid">{advantages.map(([title,description])=><div key={title}><b>{title}</b><span>{description}</span></div>)}</div></div>
    {solutions.enabled&&<section className="dxp-section" id="soluciones"><div className="dxp-shell" id="capacidades"><div className="dxp-section-head"><div><span className="dxp-eyebrow">{solutions.eyebrow}</span><h2>{solutions.title}</h2><p>{solutions.description}</p></div></div><div className="dxp-solutions">{solutions.items.map(item=><article key={item.id} className="dxp-solution"><span className="dxp-step-icon" aria-hidden="true">{item.icon}</span><h3>{item.title}</h3><p>{item.description}</p><Link className="dxp-text-link" href={productHref(item.productSlug)}>Conocer solución</Link></article>)}</div></div></section>}
    <ProductEcosystem/>
    {services.enabled&&<section className="dxp-section" id="servicios"><div className="dxp-shell dxp-services-grid"><div><span className="dxp-eyebrow">{services.eyebrow}</span><h2>{services.title}</h2><p className="dxp-lede">{services.description}</p><div className="dxp-service-list">{services.items.map(item=><ContactButton service={'service:'+item.id} className="dxp-service-link" title={item.description} key={item.id}>{item.title}</ContactButton>)}</div><div className="dxp-actions dxp-space-top"><ContactButton>Cotizar un proyecto</ContactButton></div></div><div className="dxp-service-image"><Image src={images[services.image]} alt={services.eyebrow} sizes="(max-width: 800px) 100vw, 50vw"/></div></div></section>}
    {process.enabled&&<section className="dxp-section alt" id="proceso"><div className="dxp-shell"><span className="dxp-eyebrow">{process.eyebrow}</span><h2>{process.title}</h2><p className="dxp-lede">{process.description}</p><div className="dxp-work-grid">{process.items.map((item,i)=><div className="dxp-step" key={item.id}><b>Etapa {i+1}</b><h3>{item.title}</h3><p>{item.description}</p></div>)}</div></div></section>}
    {experiences.enabled&&<section className="dxp-section" id="experiencias"><div className="dxp-shell" id="proyectos"><div className="dxp-section-head"><div><span className="dxp-eyebrow">{experiences.eyebrow}</span><h2>{experiences.title}</h2><p>{experiences.description}</p></div></div><div className="dxp-projects">{experiences.items.map(item=><article className="dxp-project" key={item.id}><Image src={images[item.image]} alt={item.title} sizes="(max-width: 520px) 100vw, (max-width: 800px) 50vw, 33vw"/><div><h3>{item.title}</h3><p>{item.description}</p>{item.target==='product'?<Link className="dxp-text-link" href={productHref(item.productSlug)}>Explorar solución</Link>:services.enabled?<Link className="dxp-text-link" href="/#servicios">Explorar solución</Link>:<ContactButton className="dxp-text-link">Explorar solución</ContactButton>}</div></article>)}</div>{experiences.sectors.length>0&&<><h3 className="dxp-industry-heading">Sectores a los que podemos ayudar</h3><div className="dxp-industries">{experiences.sectors.map((item,i)=><span className="dxp-tag" key={i}>{item}</span>)}</div></>}</div></section>}
    <section className="dxp-section alt" id="nosotros"><div className="dxp-shell dxp-about-grid"><div><span className="dxp-eyebrow">Sobre DyxerSoft</span><h2>Tecnología hecha en Bolivia, pensada para crecer contigo.</h2><p className="dxp-lede">Somos un equipo multidisciplinario de Santa Cruz de la Sierra. Diseñamos productos SaaS, soluciones a medida, analítica e IA para resolver problemas reales y sostener las soluciones en producción.</p><div className="dxp-actions dxp-space-top"><ContactButton>Conversemos</ContactButton></div></div><div className="dxp-facts">{facts.map(([title,description])=><div className="dxp-fact" key={title}><b>{title}</b><span>{description}</span></div>)}</div></div></section>
    <section className="dxp-cta" id="contacto"><div className="dxp-shell dxp-cta-grid"><div><h2>El próximo paso empieza con una conversación.</h2><p>Cuéntanos qué quieres mejorar, automatizar o conectar. Te ayudaremos a identificar el producto o servicio adecuado.</p></div><div className="dxp-actions"><ContactButton>Solicitar asesoría</ContactButton><a href={whatsapp} target="_blank" rel="noopener noreferrer" className="dxp-btn secondary" onClick={()=>getMeasurementService()?.trackWhatsAppClicked()}>WhatsApp</a></div></div></section>
  </main>;
}
