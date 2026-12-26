'use client';
import { useEffect,useRef,useState } from 'react';
import { getMeasurementService,readMeasurementAttribution } from '@/lib/measurement';
import { submitPublicLead } from '@/lib/publicLeadSubmission';

const LEADS_ENDPOINT=`${process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1'}/leads/public`;
export default function ContactForm({request,products,institutional,onSuccess}){
  const [pending,setPending]=useState(false);
  const [error,setError]=useState('');
  const inFlight=useRef(false);
  const mounted=useRef(true);
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false}},[]);
  const services=institutional.services.enabled?institutional.services.items:[];
  const options=[['general','Asesoría general'],...products.map(p=>[p.slug,p.name]),...services.map(s=>['service:'+s.id,s.title]),['otro','Otro']];
  const preferred=options.find(([value])=>value===request.service||value==='service:'+request.service)?.[0]||'general';
  async function submit(event){
    event.preventDefault();if(inFlight.current)return;
    const data=new FormData(event.currentTarget);
    const field=name=>String(data.get(name)||'').trim();
    if(field('fullName').length<2||!field('companyName')||!field('phone')){setError('Completa el nombre, la empresa y el teléfono.');return}
    inFlight.current=true;setPending(true);setError('');
    try{
      const attribution=readMeasurementAttribution(window);
      await submitPublicLead({endpoint:LEADS_ENDPOINT,body:{fullName:field('fullName'),companyName:field('companyName'),position:field('position')||null,email:field('email'),phone:field('phone'),serviceInterest:options.find(([value])=>value===field('interest'))?.[1]||'Asesoría general',subject:field('subject'),message:field('message'),...(attribution?{attribution}:{})},onConfirmed:()=>getMeasurementService()?.trackLeadCreated()});
      if(mounted.current)onSuccess();
    }catch(err){if(mounted.current)setError(err?.message||'No se pudo enviar la solicitud. Intenta nuevamente.')}
    finally{inFlight.current=false;if(mounted.current)setPending(false)}
  }
  return <form className="dxp-contact-form" onSubmit={submit}>
    <div className="dxp-form-grid">
      <label>Nombre completo *<input name="fullName" autoComplete="name" placeholder="Tu nombre" required minLength={2} maxLength={160}/></label>
      <label>Empresa *<input name="companyName" autoComplete="organization" placeholder="Tu organización" required maxLength={200}/></label>
      <label>Correo electrónico *<input name="email" type="email" autoComplete="email" placeholder="tu@empresa.com" required maxLength={254}/></label>
      <label>Teléfono / WhatsApp *<input name="phone" type="tel" autoComplete="tel" placeholder="+591" required maxLength={40}/></label>
    </div>
    <label>Producto o servicio de interés<select name="interest" defaultValue={preferred}>{options.map(([value,label])=><option value={value} key={value}>{label}</option>)}</select></label>
    <details className="dxp-contact-extra" open={Boolean(request.subject)||undefined}><summary>Agregar más detalles (opcional)</summary><div className="dxp-form-grid"><label>Cargo<input name="position" autoComplete="organization-title" placeholder="Tu cargo" maxLength={160}/></label><label>Asunto<input name="subject" defaultValue={request.subject||''} placeholder="Motivo de tu consulta" maxLength={200}/></label></div></details>
    <label>¿Qué te gustaría mejorar? (opcional)<textarea name="message" rows={3} maxLength={5000} placeholder="Cuéntanos un poco sobre tu proyecto..."/></label>
    {error&&<p className="dxp-form-error" role="alert">{error}</p>}
    <p className="dxp-contact-note">Utilizaremos tus datos para responder a tu solicitud.</p>
    <button type="submit" className="dxp-btn primary dxp-full" disabled={pending}>{pending?'Enviando solicitud…':'Solicitar asesoría'}</button>
  </form>;
}
