"use client";

import { useState } from "react";
import { Play, Square, Youtube } from "lucide-react";
import type { DemoConfig } from "@/lib/products/demonstrations";
import { demonstrationTopics, demonstrationCaptions } from "@/lib/products/presentation";
import { ProductLogo, demoPreset } from "./ProductVisual";

type Props = {
  product: { name: string; slug: string; logoUrl?: string | null };
  demos: DemoConfig[];
  youtubeEnabled: boolean;
  youtubeUrl: string | null;
  onContact: () => void;
};

export default function ProductDemonstration({ product, demos, youtubeEnabled, youtubeUrl, onContact }: Props) {
  const [selected, setSelected] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [videoNote, setVideoNote] = useState(false);
  const [loading, setLoading] = useState(true);
  const demo = demos[selected] ?? demos[0];
  const preset = demoPreset(demo);
  const caption = preset ? demonstrationCaptions[preset] : undefined;
  const topic = preset ? demonstrationTopics[preset] : undefined;
  const available = Boolean(demo?.gifUrl) && !failed;
  const showImage = available && (playing || demo.posterUrl);
  return <section id="demostracion" className="dxp-section" aria-label={`Demostración de ${product.name}`}>
    <div className="dxp-shell"><div className="dxp-demo-panel">
      <div className="dxp-demo-copy">
        <span className="dxp-eyebrow">Demostración del producto</span>
        <h2>¿Quieres conocer cómo funciona realmente este producto?</h2>
        <p className="dxp-lede">Descubre cómo {product.name} puede ayudarte en el día a día, a través de una demostración breve de su interfaz.</p>
        <div className="dxp-demo-topic" aria-live="polite"><strong>{topic?.[0] || (available ? demo.title : "Demostración personalizada")}</strong><span>{topic?.[1] || (available ? "Reproduce el recorrido para conocer la interfaz." : "Nuestro equipo puede mostrarte cómo funciona el producto y resolver tus dudas.")}</span></div>
        <div className="dxp-actions">
          {youtubeEnabled && (youtubeUrl ? <a className="dxp-btn youtube" href={youtubeUrl} target="_blank" rel="noopener noreferrer"><Youtube size={20} aria-hidden="true"/> Ver en YouTube<span className="sr-only"> (abre en una pestaña nueva)</span></a> : <button type="button" className="dxp-btn youtube" onClick={()=>setVideoNote(true)}><Youtube size={20} aria-hidden="true"/> Ver en YouTube</button>)}
          <button type="button" className="dxp-btn outline" onClick={onContact}>Solicitar una demo</button>
        </div>
        {youtubeEnabled&&!youtubeUrl&&<p className="dxp-video-note" role="status">{videoNote ? `El video oficial de ${product.name} estará disponible próximamente.` : "Video oficial pendiente de publicación."}</p>}
      </div>
      <div className={`dxp-demo-media ${available ? 'recorded' : ''}`}>
        {demos.length > 1 && <div className="dxp-demo-switch" role="group" aria-label="Elegir recorrido">{demos.map((item,i)=><button type="button" key={i} className="dxp-btn" aria-pressed={i===selected} onClick={()=>{setSelected(i);setPlaying(false);setFailed(false);setLoading(true)}}>{item.title}</button>)}</div>}
        {showImage ? <div className="dxp-recorded-screen"><img key={`${selected}-${playing}`} src={playing ? demo.gifUrl! : demo.posterUrl!} alt={caption?.alt || `Vista de ${product.name}: ${demo.title}`} width={1150} height={790} loading={playing ? "eager" : "lazy"} decoding="async" onLoad={()=>setLoading(false)} onError={()=>{setFailed(true);setPlaying(false);setLoading(false)}}/>{loading&&playing&&<div className="dxp-loading" role="status">Cargando recorrido…</div>}</div> :
        <div className="dxp-demo-await"><span className="dxp-play-frame" aria-hidden="true"><Play size={22}/></span><ProductLogo product={product}/><strong>{available ? demo.title : failed ? "No se pudo cargar la demostración" : "Demostración en preparación"}</strong><span>{available ? "Reproduce el recorrido para conocer la interfaz." : "Solicita una demostración personalizada y conoce cómo puede ayudarte el producto."}</span></div>}
        {available&&<div className="dxp-recorded-controls"><button type="button" className="dxp-btn white" aria-pressed={playing} onClick={()=>{setLoading(true);setPlaying(v=>!v)}}>{playing ? <Square size={17} aria-hidden="true"/> : <Play size={17} aria-hidden="true"/>}{playing ? "Detener GIF" : `Reproducir GIF${caption ? ` · ${caption.seconds} s` : ""}`}</button><span>{caption?.caption || demo.title}</span></div>}
      </div>
    </div></div>
  </section>;
}
