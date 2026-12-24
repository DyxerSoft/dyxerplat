"use client";

import { useState } from "react";
import { ArrowRight, Play, Square, Youtube, MonitorPlay } from "lucide-react";
import type { DemoConfig } from "@/lib/products/demonstrations";

type Props = {
  name: string;
  demos: DemoConfig[];
  youtubeEnabled: boolean;
  youtubeUrl: string | null;
  color: string;
  onContact: () => void;
};

export default function ProductDemonstration({ name, demos, youtubeEnabled, youtubeUrl, color, onContact }: Props) {
  const [selected, setSelected] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [videoNote,setVideoNote] = useState(false);
  const [loading,setLoading] = useState(true);
  const demo = demos[selected] ?? demos[0];
  const available = Boolean(demo?.gifUrl) && !failed;
  return (
    <section id="demostracion" aria-label={`Demostración de ${name}`} className="scroll-mt-24 overflow-hidden rounded-3xl border border-white/20 bg-white text-slate-950 shadow-2xl">
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="text-lg font-bold">Conoce {name} en acción</h2>
        {demos.length > 1 && <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Elegir recorrido">
          {demos.map((item, i) => <button key={i} type="button" aria-pressed={i === selected} onClick={() => { setSelected(i); setPlaying(false); setFailed(false); setLoading(true); }} className="rounded-lg border px-3 py-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={i === selected ? { backgroundColor: color, borderColor: color, color: "white" } : { borderColor: "#cbd5e1", color: "#334155" }}>{item.title}</button>)}
        </div>}
      </div>
      <div className="relative aspect-[1.48] overflow-hidden bg-slate-100">
        {available && (playing || demo.posterUrl) ? (
          <img key={`${selected}-${playing}`} src={playing ? demo.gifUrl! : demo.posterUrl!} alt={`Vista de ${name}: ${demo.title}`} width={1000} height={690} decoding="async" onLoad={()=>setLoading(false)} onError={() => { setFailed(true); setPlaying(false); setLoading(false); }} className="absolute inset-0 h-full w-full object-contain" />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-5 text-center" role="status">
            <MonitorPlay className="h-12 w-12" style={{ color }} aria-hidden="true" />
            <strong>{available ? demo.title : "Demostración en preparación"}</strong>
            <p className="max-w-xs text-sm text-slate-600">{available ? "Reproduce el recorrido para conocer la interfaz." : "Solicita una demo personalizada y conoce cómo puede ayudarte este producto."}</p>
          </div>
        )}
        {available && (playing || demo.posterUrl) && loading && <div className="absolute inset-0 grid place-items-center bg-slate-100/90 p-4 text-sm font-semibold text-slate-700" role="status">Cargando recorrido…</div>}
      </div>
      <div className="space-y-3 p-5">
        {available ? <button type="button" onClick={() => { setLoading(true); setPlaying(v => !v); }} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={{ backgroundColor: color }}>{playing ? <Square size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}{playing ? "Detener recorrido" : "Reproducir recorrido"}</button> : <button type="button" onClick={onContact} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold text-white" style={{ backgroundColor: color }}>Solicitar demostración <ArrowRight size={17} /></button>}
        <div className="border-t border-slate-200 pt-3">
          <p className="text-sm font-semibold">¿Quieres conocer cómo funciona realmente este producto?</p>
          {youtubeEnabled && (youtubeUrl ? <a href={youtubeUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg bg-red-700 px-4 py-2 text-sm font-bold text-white hover:bg-red-800"><Youtube size={20} /> Ver en YouTube <span className="sr-only">(abre en una pestaña nueva)</span></a> : <div><button type="button" onClick={()=>setVideoNote(true)} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg bg-red-700 px-4 py-2 text-sm font-bold text-white hover:bg-red-800"><Youtube size={20} /> Ver en YouTube</button><p className="mt-1 text-xs text-slate-600" role="status">{videoNote ? `El video oficial de ${name} estará disponible próximamente.` : "Video próximamente."}</p></div>)}
          <button type="button" onClick={onContact} className="mt-3 block text-sm font-semibold underline underline-offset-4" style={{ color }}>Habla con nuestro equipo</button>
        </div>
      </div>
    </section>
  );
}
