'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { usePublicWebsite } from '../PublicContactProvider';
import { CAROUSEL_INTERVAL_MS } from '@/lib/carousel/constants';

export default function FeaturedProducts({slides}){
  const {products}=usePublicWebsite();
  const [index,setIndex]=useState(0);
  const [paused,setPaused]=useState(false);
  const [hovered,setHovered]=useState(false);
  const [focused,setFocused]=useState(false);
  const [hidden,setHidden]=useState(false);
  const [failed,setFailed]=useState(null);
  const count=slides.length;
  const selected=count?index%count:0;
  const slide=slides[selected];
  const product=slide?.productSlug?products.find(item=>item.slug===slide.productSlug):null;
  const rotating=count>1&&!paused&&!hovered&&!focused&&!hidden;

  useEffect(()=>{
    const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
    const motion=()=>setPaused(preference.matches);
    const visibility=()=>setHidden(document.hidden);
    motion();visibility();
    preference.addEventListener('change',motion);
    document.addEventListener('visibilitychange',visibility);
    return()=>{preference.removeEventListener('change',motion);document.removeEventListener('visibilitychange',visibility)};
  },[]);

  useEffect(()=>{
    if(!rotating)return;
    const timer=window.setTimeout(()=>setIndex(value=>(value+1)%count),CAROUSEL_INTERVAL_MS);
    return()=>window.clearTimeout(timer);
  },[rotating,selected,count]);

  if(!slide)return null;

  const move=offset=>setIndex(value=>(value+offset+count)%count);
  const label=product?product.name+' · Tour de producto':'DyxerSoft';
  const description=product?.slug==='pigim'?'Gestión de incidencias y operaciones':product?.shortDescription;

  return <section
    className="dxp-home-visual dxp-home-carousel"
    aria-label="Imágenes destacadas"
    aria-roledescription="carrusel"
    onPointerEnter={event=>{if(event.pointerType==='mouse')setHovered(true)}}
    onPointerLeave={()=>setHovered(false)}
    onFocusCapture={()=>setFocused(true)}
    onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))setFocused(false)}}
    onKeyDown={event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();move(event.key==='ArrowLeft'?-1:1)}}}
  >
    <div aria-live={rotating?'off':'polite'} aria-atomic="true">
      <div className="dxp-screen" role="group" aria-roledescription="diapositiva" aria-label={`${selected+1} de ${count}`}>
        <div className="dxp-screen-bar"><i aria-hidden="true"/><i aria-hidden="true"/><i aria-hidden="true"/><span>{label}</span></div>
        <div className="dxp-carousel-image">
          {failed===slide.imageUrl?<div className="dxp-carousel-image-error" role="status">No se pudo cargar esta imagen.</div>:<img
            key={slide.id+slide.imageUrl}
            src={slide.imageUrl}
            alt={product?`Vista de ${product.name}`:'Imagen destacada de DyxerSoft'}
            width={1150}
            height={790}
            loading="eager"
            fetchPriority={selected===0?'high':'auto'}
            decoding="async"
            onError={()=>setFailed(slide.imageUrl)}
          />}
        </div>
      </div>
      <div className="dxp-home-meta dxp-carousel-meta">
        {product&&<><span className="dxp-carousel-description"><strong>{product.name}</strong>{description?' · '+description:''}</span><Link href={`/products/${product.slug}`}>Conocer producto</Link></>}
      </div>
    </div>
    {count>1&&<div className="dxp-carousel-controls" role="group" aria-label="Controles del carrusel">
      <button type="button" className="dxp-carousel-control" aria-label="Diapositiva anterior" onClick={()=>move(-1)}><ChevronLeft size={20} aria-hidden="true"/></button>
      <div className="dxp-carousel-dots">
        {slides.map((item,i)=><button type="button" key={item.id} className="dxp-carousel-dot" aria-label={`Ir a diapositiva ${i+1}`} aria-current={i===selected?'true':undefined} onClick={()=>setIndex(i)}><span aria-hidden="true"/></button>)}
      </div>
      <button type="button" className="dxp-carousel-control" aria-label="Diapositiva siguiente" onClick={()=>move(1)}><ChevronRight size={20} aria-hidden="true"/></button>
      <button type="button" className="dxp-carousel-control dxp-carousel-play" aria-label={paused?'Reanudar carrusel':'Pausar carrusel'} onClick={()=>setPaused(value=>!value)}>{paused?<Play size={16} aria-hidden="true"/>:<Pause size={16} aria-hidden="true"/>}</button>
    </div>}
  </section>;
}
