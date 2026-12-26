'use client';
import { createContext, useContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import ContactForm from './ContactForm';

const WebsiteContext=createContext(null);
export function usePublicWebsite(){return useContext(WebsiteContext)}

/** @param {{children: React.ReactNode, className?:string, service?:string, subject?:string, onClick?:()=>void, title?:string}} props */
export function ContactButton({children,className='dxp-btn primary',service,subject,onClick,title}){
  const {openContact}=usePublicWebsite();
  return <button type="button" className={className} title={title} onClick={()=>{onClick?.();openContact({service,subject})}}>{children}</button>;
}

export function PublicContactProvider({children,institutional,products}){
  const dialog=useRef(null);
  const sequence=useRef(0);
  const [request,setRequest]=useState(null);
  const [success,setSuccess]=useState(false);
  const pathname=usePathname();
  const openContact=useCallback((options={})=>{setSuccess(false);setRequest({...options,key:++sequence.current})},[]);
  const close=()=>dialog.current?.close();
  useEffect(()=>{
    if(request&&!dialog.current?.open){dialog.current?.showModal()}
  },[request]);
  useEffect(()=>{
    const legacy=()=>{
      if(window.location.pathname!== '/')return;
      const slug=new URLSearchParams(window.location.search).get('producto');
      if(!slug)return;
      const url=new URL(window.location.href);
      url.searchParams.delete('producto');
      window.history.replaceState(window.history.state,'',url.toString());
      openContact({service:slug});
    };
    legacy(); window.addEventListener('hashchange',legacy);
    return ()=>window.removeEventListener('hashchange',legacy);
  },[pathname,openContact]);
  useEffect(()=>{
    if(!request)return;
    const original=document.body.style.overflow;
    document.body.style.overflow='hidden';
    return ()=>{document.body.style.overflow=original};
  },[request]);
  const context=useMemo(()=>({products,institutional,openContact}),[products,institutional,openContact]);
  return <WebsiteContext.Provider value={context}>{children}
    <dialog ref={dialog} className="dx-products dxp-contact-dialog" aria-labelledby="contact-dialog-title" onClose={()=>{setRequest(null);setSuccess(false)}} onClick={event=>{if(event.target===event.currentTarget){const r=event.currentTarget.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)close()}}}>
      {request&&<><div className="dxp-dialog-top"><div><span className="dxp-eyebrow">Hablemos</span><h2 id="contact-dialog-title">{success?'¡Gracias por contactarnos!':'Cuéntanos qué necesitas.'}</h2><p>{success?'Recibimos tu solicitud. Nuestro equipo se pondrá en contacto contigo.':'Déjanos tus datos para identificar la mejor solución para tu organización.'}</p></div><button type="button" className="dxp-dialog-close" aria-label="Cerrar formulario" onClick={close}><X size={22}/></button></div>
      {success?<div role="status"><button type="button" className="dxp-btn primary" onClick={close}>Entendido</button></div>:<ContactForm key={request.key} request={request} products={products} institutional={institutional} onSuccess={()=>setSuccess(true)}/>}</>}
    </dialog>
  </WebsiteContext.Provider>;
}
